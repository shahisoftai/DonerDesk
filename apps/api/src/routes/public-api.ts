import type { FastifyInstance, FastifyRequest } from "fastify";
import { z } from "zod";
import { createContainer, type Container } from "@donordesk/infrastructure";
import { RateWindow, validateFormDefinition, type ApiScope, type FormDefinition } from "@donordesk/domain";
import { handleMcpPayload, type McpHost } from "@donordesk/application";
import { registerODataRoutes, type PublicRunner } from "./odata.js";

/**
 * The public, read-only API (Phase 33.7): `/api/v1/*`, called with `Authorization: Bearer dd_live_…`. It has its own
 * authentication (an API key, resolved on the admin connection because the caller does not yet know its organisation)
 * and sits in its own encapsulated scope, so it never passes through the session middleware and a session never opens
 * it. A key may read only the scopes it was given and only its own projects. Every answer is a fixed, small shape.
 * Refusals say only "not allowed" — never which of the possible reasons applied.
 */
// A key may make this many requests a minute (the proxy in front also limits bursts). In memory: the API is one process, and a restart
// only gives a key a fresh minute.
const perMinute = Math.max(10, Number(process.env.API_KEY_REQUESTS_PER_MINUTE ?? 120) || 120);
const limiter = new RateWindow(perMinute, 60_000);

export async function registerPublicApiRoutes(app: FastifyInstance, admin: Container) {
  await app.register(async (api) => {
    const run = async (req: FastifyRequest, reply: { status(n: number): { send(b: unknown): unknown } }, need: { scope: ApiScope; projectId?: string }, header: string | undefined = req.headers.authorization) => {
      const auth = await admin.apiKeyAuth.authenticate(header, need);
      if (!auth.ok) {
        req.log.info({ reason: auth.reason }, "api key refused");
        reply.status(auth.status).send({ type: "https://donordesk/problems/" + (auth.status === 401 ? "unauthorized" : "forbidden"), title: auth.status === 401 ? "A valid API key is required" : "This key may not do that", status: auth.status });
        return null;
      }
      const decision = limiter.hit(auth.principal.keyId, Date.now());
      if (!decision.ok) {
        (reply as unknown as { header(k: string, v: string): unknown }).header("retry-after", String(decision.retryAfterSeconds));
        reply.status(429).send({ type: "https://donordesk/problems/rate-limited", title: "Too many requests; slow down", status: 429 });
        return null;
      }
      const container = createContainer({ tenantId: auth.principal.tenantId.toString() });
      // A key is a read-only guest: never an administrator, never a member, so nothing else it could reach would answer.
      const ctx = { tenant: { tenantId: auth.principal.tenantId, userId: `api-key:${auth.principal.keyId}`, role: "VIEWER" as const, external: true }, requestId: req.id };
      return { container, ctx, principal: auth.principal };
    };

    // OData (Phase 70): the same keys, scopes and limits. A valid key of any scope may open the service and metadata documents (they hold no data).
    const runAny = async (req: FastifyRequest, reply: { status(n: number): { send(b: unknown): unknown } }, header: string | undefined): Promise<boolean> => {
      const who = await admin.apiKeyAuth.identify(header);
      if (!who.ok) { reply.status(401).send({ error: { code: "Unauthorized", message: "A valid API key is required. In Power BI or Excel choose Basic sign-in: any user name, and the key as the password." } }); return false; }
      const decision = limiter.hit(who.principal.keyId, Date.now());
      if (!decision.ok) { (reply as unknown as { header(k: string, v: string): unknown }).header("retry-after", String(decision.retryAfterSeconds)); reply.status(429).send({ error: { code: "TooManyRequests", message: "Too many requests; slow down." } }); return false; }
      return true;
    };
    registerODataRoutes(api, { run: run as never, runAny: runAny as never } as PublicRunner, admin);

    api.get("/api/v1/projects", async (req, reply) => {
      const a = await run(req, reply as never, { scope: "projects:read" });
      if (!a) return;
      const r = await a.container.handlers.listApiProjects.handle(a.principal.tenantId, a.principal.projectIds);
      if (!r.ok) throw r.error;
      return { projects: r.value };
    });

    api.get("/api/v1/projects/:projectId/indicators", async (req, reply) => {
      const projectId = (req.params as { projectId: string }).projectId;
      const a = await run(req, reply as never, { scope: "indicators:read", projectId });
      if (!a) return;
      const r = await a.container.handlers.getProjectDataSheet.handle(a.ctx as never, projectId);
      if (!r.ok) throw r.error;
      // Indicator values by period; the finance block is not part of this scope.
      const { finance: _finance, financeEnabled: _enabled, ...sheet } = r.value as unknown as Record<string, unknown>;
      return sheet;
    });

    api.get("/api/v1/projects/:projectId/place-results", async (req, reply) => {
      const projectId = (req.params as { projectId: string }).projectId;
      const a = await run(req, reply as never, { scope: "places:read", projectId });
      if (!a) return;
      const q = z.object({ level: z.coerce.number().int().min(0).max(4).default(1), periodId: z.string().min(1).optional(), format: z.enum(["json", "geojson", "csv"]).default("json"), indicatorId: z.string().min(1).optional() }).parse(req.query);
      // Phase 49.5: one indicator as GeoJSON or CSV for GIS tools (pins from the places list; a gap is empty, never 0).
      if (q.format !== "json") {
        if (!q.indicatorId) return reply.status(400).send({ type: "https://donordesk/problems/validation", title: "Name the indicator (indicatorId) for a GeoJSON or CSV answer", status: 400 });
        const f = await a.container.handlers.exportPlaceResults.handle(a.ctx as never, projectId, { level: q.level as never, indicatorId: q.indicatorId, format: q.format, ...(q.periodId ? { periodId: q.periodId } : {}) });
        if (!f.ok) throw f.error;
        return (reply as unknown as { header(k: string, v: string): { send(b: string): unknown } }).header("content-type", f.value.contentType).send(f.value.body);
      }
      const r = await a.container.handlers.getProjectPlaceResults.handle(a.ctx as never, projectId, q.level as never, q.periodId ? { periodId: q.periodId } : {});
      if (!r.ok) throw r.error;
      return r.value;
    });

    // Phase 49.5: the organisation's places (names, levels, codes and pins; no figures) as GeoJSON, or CSV with ?format=csv.
    api.get("/api/v1/places", async (req, reply) => {
      const a = await run(req, reply as never, { scope: "places:read" });
      if (!a) return;
      const { format } = z.object({ format: z.enum(["geojson", "csv"]).default("geojson") }).parse(req.query);
      const f = await a.container.handlers.exportPlaces.handle(a.ctx as never, format);
      if (!f.ok) throw f.error;
      return (reply as unknown as { header(k: string, v: string): { send(b: string): unknown } }).header("content-type", f.value.contentType).send(f.value.body);
    });

    // Phase 72.11: the organisation's lists and their entries. A key limited to named projects does not read them; the entries a key sees follow the list's access rules for a guest.
    api.get("/api/v1/lists", async (req, reply) => {
      const a = await run(req, reply as never, { scope: "lists:read" });
      if (!a) return;
      if (a.principal.projectIds.length > 0) return reply.status(403).send({ type: "https://donordesk/problems/forbidden", title: "This key may not do that", status: 403 });
      const r = await a.container.handlers.listLists.handle(a.ctx as never);
      if (!r.ok) throw r.error;
      return { lists: r.value.map((l) => ({ id: l.id, name: l.name, noun: l.noun, questions: l.definition.fields.map((f) => ({ key: f.key, label: f.label, type: f.type })) })) };
    });
    api.get("/api/v1/lists/:listId/entries", async (req, reply) => {
      const a = await run(req, reply as never, { scope: "lists:read" });
      if (!a) return;
      if (a.principal.projectIds.length > 0) return reply.status(403).send({ type: "https://donordesk/problems/forbidden", title: "This key may not do that", status: 403 });
      const q = z.object({ search: z.string().max(100).optional(), limit: z.coerce.number().int().min(1).max(200).default(50), offset: z.coerce.number().int().min(0).default(0) }).parse(req.query);
      const r = await a.container.handlers.listEntries.handle(a.ctx as never, (req.params as { listId: string }).listId, q);
      if (!r.ok) throw r.error;
      return { total: r.value.total, entries: r.value.entries.map((e) => ({ id: e.id, label: e.label, answers: e.values, version: e.version, updatedAt: e.updatedAt })) };
    });

    // Phase 74.4: a form's accepted records: the columns a share link may draw (figures, choices, dates), read as an outside guest. A key limited to named projects reads only those projects' forms.
    api.get("/api/v1/forms", async (req, reply) => {
      const a = await run(req, reply as never, { scope: "forms:read" });
      if (!a) return;
      const projects = await a.container.handlers.listApiProjects.handle(a.principal.tenantId, a.principal.projectIds);
      if (!projects.ok) throw projects.error;
      const r = await a.container.handlers.apiForms!.list(a.ctx as never, projects.value.map((p) => p.id));
      if (!r.ok) throw r.error;
      return { forms: r.value };
    });
    api.get("/api/v1/forms/:formId/records", async (req, reply) => {
      const a = await run(req, reply as never, { scope: "forms:read" });
      if (!a) return;
      const q = z.object({ limit: z.coerce.number().int().min(1).max(500).default(100), offset: z.coerce.number().int().min(0).default(0) }).parse(req.query);
      const r = await a.container.handlers.apiForms!.records(a.ctx as never, (req.params as { formId: string }).formId, a.principal.projectIds, q);
      if (!r.ok) return reply.status(404).send({ type: "https://donordesk/problems/not-found", title: "Not found", status: 404 });
      return r.value;
    });

    // The same read-only API as tools for an AI assistant (Model Context Protocol, JSON-RPC over POST). Same keys, scopes and project limits.
    api.get("/api/v1/mcp", async (_req, reply) => reply.status(405).header("allow", "POST").send({ title: "Send MCP messages with POST", status: 405 }));
    api.post("/api/v1/mcp", async (req, reply) => {
      const who = await admin.apiKeyAuth.identify(req.headers.authorization);
      if (!who.ok) return reply.status(401).send({ type: "https://donordesk/problems/unauthorized", title: "A valid API key is required", status: 401 });
      const decision = limiter.hit(who.principal.keyId, Date.now());
      if (!decision.ok) return reply.header("retry-after", String(decision.retryAfterSeconds)).status(429).send({ type: "https://donordesk/problems/rate-limited", title: "Too many requests; slow down", status: 429 });
      const container = createContainer({ tenantId: who.principal.tenantId.toString() });
      const ctx = { tenant: { tenantId: who.principal.tenantId, userId: `api-key:${who.principal.keyId}`, role: "VIEWER" as const, external: true }, requestId: req.id };
      const host: McpHost = {
        scopes: who.principal.scopes as ApiScope[],
        call: async (tool, args) => {
          const projectId = tool.needsProject ? String(args.projectId) : undefined;
          // Every call is checked again against the key: its scope and, for a project tool, that project.
          const auth = await admin.apiKeyAuth.authenticate(req.headers.authorization, { scope: tool.scope, ...(projectId ? { projectId } : {}) });
          if (!auth.ok) return { ok: false, message: "This key may not do that." };
          if (tool.name === "list_lists" || tool.name === "search_entries") {
            // Lists belong to the whole organisation: a key limited to named projects does not read them.
            if (auth.principal.projectIds.length > 0) return { ok: false, message: "This key may not do that." };
            if (tool.name === "list_lists") { const r = await container.handlers.listLists.handle(ctx as never); return r.ok ? { ok: true, data: { lists: r.value.map((l) => ({ id: l.id, name: l.name, noun: l.noun, questions: l.definition.fields.map((f) => ({ key: f.key, label: f.label, type: f.type })) })) } } : { ok: false, message: "That could not be answered right now." }; }
            if (typeof args.listId !== "string") return { ok: false, message: "Give a listId (see list_lists)." };
            const r = await container.handlers.listEntries.handle(ctx as never, args.listId, { ...(typeof args.search === "string" ? { search: args.search } : {}), limit: Math.min(Number(args.limit) || 50, 100) });
            return r.ok ? { ok: true, data: { total: r.value.total, entries: r.value.entries.map((e) => ({ id: e.id, label: e.label, answers: e.values })) } } : { ok: false, message: "That list was not found." };
          }
          if (tool.name === "check_form_design") {
            // Reads nothing and writes nothing: a pure check of a draft form. The person saves the form themselves.
            const form = args.form as FormDefinition | undefined;
            if (!form || typeof form !== "object" || !Array.isArray(form.fields) || form.fields.length > 600) return { ok: false, message: "Give the form as { fields: [...] } with at most 600 questions." };
            const problems = validateFormDefinition(form).map((p) => (p.field ? `${p.field}: ${p.message}` : p.message));
            return { ok: true, data: { valid: problems.length === 0, problems: problems.slice(0, 50), note: "Nothing was saved. A person saves the form in DonorDesk." } };
          }
          if (tool.name === "list_forms" || tool.name === "get_form_records") {
            const handler = container.handlers.apiForms;
            if (!handler) return { ok: false, message: "That could not be answered right now." };
            if (tool.name === "list_forms") {
              const projects = await container.handlers.listApiProjects.handle(auth.principal.tenantId, auth.principal.projectIds);
              const r = projects.ok ? await handler.list(ctx as never, projects.value.map((p) => p.id)) : projects;
              return r.ok ? { ok: true, data: { forms: r.value } } : { ok: false, message: "That could not be answered right now." };
            }
            if (typeof args.formId !== "string") return { ok: false, message: "Give a formId (see list_forms)." };
            const r = await handler.records(ctx as never, args.formId, auth.principal.projectIds, { limit: Math.min(Number(args.limit) || 50, 200), offset: Math.max(Number(args.offset) || 0, 0) });
            return r.ok ? { ok: true, data: r.value } : { ok: false, message: "That form was not found." };
          }
          if (tool.name === "list_projects") {
            const r = await container.handlers.listApiProjects.handle(auth.principal.tenantId, auth.principal.projectIds);
            return r.ok ? { ok: true, data: { projects: r.value } } : { ok: false, message: "That could not be answered right now." };
          }
          if (tool.name === "get_indicator_values") {
            const r = await container.handlers.getProjectDataSheet.handle(ctx as never, projectId!);
            if (!r.ok) return { ok: false, message: "That project was not found." };
            const sheet = r.value as unknown as { indicators: Array<Record<string, unknown>>; periods: Array<Record<string, unknown>>; cells: Array<Record<string, unknown>> };
            const code = new Map(sheet.indicators.map((i) => [i.id, i.code]));
            const label = new Map(sheet.periods.map((p) => [p.id, p.label]));
            return {
              ok: true,
              data: {
                indicators: sheet.indicators.map((i) => ({ code: i.code, name: i.name, unit: i.unit, baseline: i.baseline, target: i.target })),
                periods: sheet.periods.map((p) => ({ label: p.label, start: p.start, end: p.end })),
                values: sheet.cells.filter((c) => c.periodValue !== "" || c.cumulativeValue !== "").map((c) => ({ indicator: code.get(c.indicatorId), period: label.get(c.periodId), periodValue: c.periodValue, cumulativeValue: c.cumulativeValue, status: c.status })),
              },
            };
          }
          const level = Number.isInteger(args.level) && (args.level as number) >= 0 && (args.level as number) <= 4 ? (args.level as number) : 1;
          // Phase 49.5: `format: "geojson"` with an `indicatorId` answers a FeatureCollection a GIS tool can open.
          if (args.format === "geojson" && typeof args.indicatorId === "string") {
            const f = await container.handlers.exportPlaceResults.handle(ctx as never, projectId!, { level: level as never, indicatorId: args.indicatorId, format: "geojson" });
            return f.ok ? { ok: true, data: JSON.parse(f.value.body) } : { ok: false, message: "That indicator has no results by place." };
          }
          const r = await container.handlers.getProjectPlaceResults.handle(ctx as never, projectId!, level as never);
          return r.ok ? { ok: true, data: r.value } : { ok: false, message: "That project was not found." };
        },
      };
      const answer = await handleMcpPayload(req.body, host);
      return answer === null ? reply.status(202).send() : reply.send(answer);
    });
  });
}
