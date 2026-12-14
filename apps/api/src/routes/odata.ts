import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import {
  ODATA_SETS, isODataSet, metadataXml, odataFormRows, odataFormAnswerRows, odataIndicatorRows, odataIndicatorValueRows, odataPage, odataProjectRow, parseODataQuery, serviceDocument,
  type ApiScope, type ODataSetName,
} from "@donordesk/domain";
import type { Container } from "@donordesk/infrastructure";

/**
 * OData v4 for the public API (Phase 70): `/api/v1/odata`, read only, for Power BI, Excel and other tools that read an OData feed. It uses the same
 * API keys, scopes, project limits and per-key rate limit as the rest of `/api/v1`, and answers errors in OData's own shape. Power BI and Excel can
 * only send a user name and password, so HTTP Basic is accepted too: the user name is ignored and the password is the API key.
 */
export interface PublicRunner {
  run(req: FastifyRequest, reply: FastifyReply, need: { scope: ApiScope; projectId?: string }, header?: string): Promise<{ container: Container; ctx: unknown; principal: { tenantId: never; projectIds: readonly string[] } } | null>;
  /** A valid key of any scope: for the service and metadata documents, which hold no data. */
  runAny(req: FastifyRequest, reply: FastifyReply, header?: string): Promise<boolean>;
}

const JSON_TYPE = "application/json;odata.metadata=minimal;odata.streaming=true;IEEE754Compatible=false;charset=utf-8";
const MAX_PROJECTS = 100;
/** Most records of one form a single OData read takes (a form with more is read in pages through the forms API). */
const MAX_FORM_ROWS = 5000;

/** `Basic base64(user:key)` becomes `Bearer key`; a Bearer header passes through. */
export function bearerFrom(header: string | undefined): string | undefined {
  if (!header) return header;
  const m = /^Basic\s+(.+)$/i.exec(header.trim());
  if (!m) return header;
  const decoded = Buffer.from(m[1]!, "base64").toString("utf8");
  const key = decoded.slice(decoded.indexOf(":") + 1);
  return key ? `Bearer ${key}` : undefined;
}

export function registerODataRoutes(api: FastifyInstance, runner: PublicRunner, admin: Container) {
  const baseOf = (req: FastifyRequest) => `${(req.headers["x-forwarded-proto"] as string | undefined)?.split(",")[0] ?? "https"}://${(req.headers["x-forwarded-host"] as string | undefined) ?? req.headers.host ?? "localhost"}/api/v1/odata`;
  const flat = (q: unknown): Record<string, string | undefined> => Object.fromEntries(Object.entries((q ?? {}) as Record<string, unknown>).map(([k, v]) => [k, Array.isArray(v) ? String(v[0]) : v === undefined ? undefined : String(v)]));
  const fail = (reply: FastifyReply, status: number, code: string, message: string) => reply.status(status).header("odata-version", "4.0").header("content-type", JSON_TYPE).send({ error: { code, message } });
  // The challenge has to be on the reply before the refusal is sent, so it is set first and taken off again once the key has been accepted.
  const withChallenge = <T>(reply: FastifyReply, ok: T | null | false): T | null | false => { if (ok) reply.removeHeader("www-authenticate"); return ok; };
  const arm = (reply: FastifyReply) => { reply.header("www-authenticate", 'Basic realm="DonorDesk API key (password = the key)"'); };

  api.get("/api/v1/odata", async (req, reply) => {
    arm(reply);
    if (!withChallenge(reply, await runner.runAny(req, reply, bearerFrom(req.headers.authorization)))) return reply;
    return reply.header("odata-version", "4.0").header("cache-control", "private, no-store").header("content-type", JSON_TYPE).send(serviceDocument(baseOf(req)));
  });
  api.get("/api/v1/odata/$metadata", async (req, reply) => {
    arm(reply);
    if (!withChallenge(reply, await runner.runAny(req, reply, bearerFrom(req.headers.authorization)))) return reply;
    return reply.header("odata-version", "4.0").header("cache-control", "private, no-store").header("content-type", "application/xml;charset=utf-8").send(metadataXml());
  });

  api.get("/api/v1/odata/:set", async (req, reply) => {
    const name = (req.params as { set: string }).set;
    const header = bearerFrom(req.headers.authorization);
    if (!isODataSet(name)) return fail(reply, 404, "NotFound", `There is no entity set "${name}". Open ${baseOf(req)} to see the tables.`);
    const def = ODATA_SETS[name as ODataSetName];
    const parsed = parseODataQuery(flat(req.query), def);
    if (!parsed.ok) return fail(reply, parsed.status, parsed.code, parsed.message);
    arm(reply);
    const a = withChallenge(reply, await runner.run(req, reply, { scope: def.scope }, header));
    if (!a) return reply;

    let rows: Array<Record<string, unknown>> = [];
    if (name === "Lists" || name === "ListEntries" || name === "ListAnswers") {
      // Lists belong to the whole organisation: a key limited to named projects does not read them. What a key sees follows each list's access rules for a partner.
      if (a.principal.projectIds.length > 0) return fail(reply, 403, "Forbidden", "This key may not read lists.");
      const fed = await a.container.handlers.listsFeed.handle(a.ctx as never, name);
      if (!fed.ok) throw fed.error;
      rows = fed.value;
    } else if (name === "Forms" || name === "FormAnswers") {
      // Forms belong to projects: a key limited to named projects reads only those projects' forms. The same columns a share link may draw.
      const projects = await a.container.handlers.listApiProjects.handle(a.principal.tenantId, a.principal.projectIds);
      if (!projects.ok) throw projects.error;
      const handler = a.container.handlers.apiForms;
      const forms = handler ? await handler.list(a.ctx as never, projects.value.map((p) => p.id)) : { ok: true as const, value: [] };
      if (!forms.ok) throw forms.error;
      if (name === "Forms") rows = odataFormRows(forms.value);
      else {
        for (const f of forms.value.slice(0, MAX_PROJECTS)) {
          const read = await handler!.records(a.ctx as never, f.id, a.principal.projectIds, { limit: MAX_FORM_ROWS, offset: 0 });
          if (read.ok) rows.push(...odataFormAnswerRows(f, read.value.rows));
        }
      }
    } else {
    const listed = await a.container.handlers.listApiProjects.handle(a.principal.tenantId, a.principal.projectIds);
    if (!listed.ok) throw listed.error;
    if (name === "Projects") rows = listed.value.map(odataProjectRow);
    else {
      const wanted = parsed.query.projectId;
      const projects = (wanted ? listed.value.filter((p) => p.id === wanted) : listed.value).slice(0, MAX_PROJECTS);
      if (wanted && projects.length === 0) return fail(reply, 403, "Forbidden", "This key may not read that project.");
      for (const p of projects) {
        // Each project is checked against the key again: the list above is only a convenience.
        const ok = await admin.apiKeyAuth.authenticate(header, { scope: def.scope, projectId: p.id });
        if (!ok.ok) continue;
        const sheet = await a.container.handlers.getProjectDataSheet.handle(a.ctx as never, p.id);
        if (!sheet.ok) continue;
        rows.push(...(name === "Indicators" ? odataIndicatorRows(p.id, sheet.value) : odataIndicatorValueRows(p.id, sheet.value)));
      }
    }
    }
    const page = odataPage(rows, parsed.query);
    const base = baseOf(req);
    const next = (() => {
      if (page.nextSkip === null) return null;
      const params = new URLSearchParams(Object.entries(flat(req.query)).filter(([k, v]) => k !== "$skip" && v !== undefined) as Array<[string, string]>);
      params.set("$skip", String(page.nextSkip));
      return `${base}/${name}?${params.toString()}`;
    })();
    return reply.header("odata-version", "4.0").header("cache-control", "private, no-store").header("content-type", JSON_TYPE).send({
      "@odata.context": `${base}/$metadata#${name}`, ...(page.count !== undefined ? { "@odata.count": page.count } : {}), value: page.value, ...(next ? { "@odata.nextLink": next } : {}),
    });
  });
}
