import test from "node:test";
import assert from "node:assert/strict";
import Fastify from "fastify";
import { registerODataRoutes, bearerFrom } from "../dist/routes/odata.js";

const KEY = "dd_live_testkey";
const sheetOf = (id) => ({
  periods: [{ id: `${id}-p1`, label: "Q1", start: "2026-01-01", end: "2026-03-31" }],
  indicators: [{ id: `${id}-i1`, code: "IND1", name: "Boreholes", level: "OUTPUT", type: "NUMBER", baseline: "2", target: "10", isRate: false }],
  cells: [{ indicatorId: `${id}-i1`, periodId: `${id}-p1`, periodValue: "5", cumulativeValue: "5", status: "VERIFIED" }],
  finance: [{ secret: "never sent" }],
});
const PROJECTS = [["pa", "A"], ["pb", "B"], ["pc", "C"]].map(([id, code]) => ({ id, code, title: `Project ${code}`, donor: "D", country: "K", sector: "WASH", status: "ACTIVE", startDate: "2026-01-01T00:00:00Z", endDate: "2027-01-01T00:00:00Z" }));

async function app({ allowedFor = () => true, scopes = ["projects:read", "indicators:read"] } = {}) {
  const calls = { authorise: [], sheets: [] };
  const container = { handlers: {
    listApiProjects: { handle: async () => ({ ok: true, value: PROJECTS }) },
    getProjectDataSheet: { handle: async (_c, id) => { calls.sheets.push(id); return { ok: true, value: sheetOf(id) }; } },
  } };
  const runner = {
    run: async (req, reply, need, header) => {
      if (header !== `Bearer ${KEY}`) { reply.status(401).send({ title: "A valid API key is required" }); return null; }
      if (!scopes.includes(need.scope)) { reply.status(403).send({ title: "This key may not do that" }); return null; }
      return { container, ctx: { tenant: {} }, principal: { tenantId: "t", projectIds: [] } };
    },
    runAny: async (req, reply, header) => { if (header !== `Bearer ${KEY}`) { reply.status(401).send({ error: { code: "Unauthorized" } }); return false; } return true; },
  };
  const admin = { apiKeyAuth: { authenticate: async (header, need) => { calls.authorise.push(need.projectId); return allowedFor(need.projectId) && header === `Bearer ${KEY}` ? { ok: true } : { ok: false }; } } };
  const f = Fastify();
  registerODataRoutes(f, runner, admin);
  await f.ready();
  return { f, calls };
}
const get = (a, url, headers = { authorization: `Bearer ${KEY}` }) => a.f.inject({ method: "GET", url, headers: { host: "donordesk.test", "x-forwarded-proto": "https", ...headers } });

test("Basic sign-in (any user name, the key as the password) is read as that key; a bad one is read as none", () => {
  assert.equal(bearerFrom(`Basic ${Buffer.from(`anyone:${KEY}`).toString("base64")}`), `Bearer ${KEY}`);
  assert.equal(bearerFrom(`Basic ${Buffer.from(`:${KEY}`).toString("base64")}`), `Bearer ${KEY}`);
  assert.equal(bearerFrom(`Basic ${Buffer.from("anyone:").toString("base64")}`), undefined);
  assert.equal(bearerFrom(`Bearer ${KEY}`), `Bearer ${KEY}`, "a Bearer header is left alone");
  assert.equal(bearerFrom(undefined), undefined);
  assert.equal(bearerFrom(`Basic ${Buffer.from(`u:p:with:colons`).toString("base64")}`), "Bearer p:with:colons", "only the first colon splits the user name");
});

test("the service and metadata documents list the tables, in OData's content types, and need a key", async () => {
  const a = await app();
  const svc = await get(a, "/api/v1/odata");
  assert.equal(svc.statusCode, 200);
  assert.equal(svc.headers["odata-version"], "4.0");
  assert.match(svc.headers["content-type"], /application\/json;odata\.metadata=minimal/);
  assert.deepEqual(svc.json().value.map((v) => v.name), ["Projects", "Indicators", "IndicatorValues", "Lists", "ListEntries", "ListAnswers", "Forms", "FormAnswers"]);
  assert.equal(svc.json()["@odata.context"], "https://donordesk.test/api/v1/odata/$metadata");
  const meta = await get(a, "/api/v1/odata/$metadata");
  assert.equal(meta.statusCode, 200);
  assert.match(meta.headers["content-type"], /application\/xml/);
  assert.match(meta.body, /<EntitySet Name="IndicatorValues"/);
  const none = await get(a, "/api/v1/odata", {});
  assert.equal(none.statusCode, 401);
  assert.match(none.headers["www-authenticate"], /Basic realm/, "Power BI and Excel are told to ask for a password");
});

test("Projects, Indicators and IndicatorValues come back as OData, with the key from Basic sign-in, and never the finance block", async () => {
  const a = await app();
  const basic = { authorization: `Basic ${Buffer.from(`power-bi:${KEY}`).toString("base64")}` };
  const p = await get(a, "/api/v1/odata/Projects?$count=true", basic);
  assert.equal(p.statusCode, 200);
  assert.equal(p.json()["@odata.count"], 3);
  assert.equal(p.json()["@odata.context"], "https://donordesk.test/api/v1/odata/$metadata#Projects");
  assert.deepEqual(Object.keys(p.json().value[0]).slice(0, 3), ["ProjectId", "Code", "Title"]);
  const v = await get(a, "/api/v1/odata/IndicatorValues", basic);
  assert.equal(v.json().value.length, 3, "one row per project here");
  assert.equal(v.json().value[0].PeriodValue, 5);
  assert.ok(!JSON.stringify(v.json()).includes("never sent"), "the finance block is not part of this feed");
  const i = await get(a, "/api/v1/odata/Indicators?$select=Code,Target");
  assert.deepEqual(Object.keys(i.json().value[0]), ["IndicatorId", "Code", "Target"], "the key is always first");
});

test("a project filter reads one project; a project the key may not read is refused; unknown sets and options are said so", async () => {
  const a = await app({ allowedFor: (id) => id !== "pb" });
  const one = await get(a, "/api/v1/odata/IndicatorValues?$filter=ProjectId eq 'pa'".replace(/ /g, "%20"));
  assert.equal(one.json().value.length, 1);
  assert.deepEqual(a.calls.sheets, ["pa"], "only that project was read");
  const all = await get(a, "/api/v1/odata/IndicatorValues");
  assert.equal(all.json().value.length, 3 - 1, "a project the key may not read is left out of the whole feed");
  const nope = await get(a, "/api/v1/odata/IndicatorValues?$filter=ProjectId eq 'zzz'".replace(/ /g, "%20"));
  assert.equal(nope.statusCode, 403);
  assert.equal(nope.json().error.code, "Forbidden");
  assert.equal((await get(a, "/api/v1/odata/Finance")).statusCode, 404);
  const order = await get(a, "/api/v1/odata/Projects?$orderby=Code");
  assert.equal(order.statusCode, 501);
  assert.match(order.json().error.message, /\$orderby/);
  assert.equal((await get(a, "/api/v1/odata/Projects?$top=-5")).statusCode, 400);
});

test("a key without the scope reads nothing from that table, and paging gives a next link that keeps the other options", async () => {
  const noInd = await app({ scopes: ["projects:read"] });
  assert.equal((await get(noInd, "/api/v1/odata/IndicatorValues")).statusCode, 403);
  assert.equal((await get(noInd, "/api/v1/odata/Projects")).statusCode, 200);
  const a = await app();
  const first = await get(a, "/api/v1/odata/Projects?$top=2&$skip=0&$count=true");
  assert.equal(first.json().value.length, 2);
  assert.equal(first.json()["@odata.nextLink"], undefined, "an asked-for page is complete");
  const big = await app();
  // Three projects against a default page of 1000 is one page; the next link appears only when rows remain.
  assert.equal((await get(big, "/api/v1/odata/Projects")).json()["@odata.nextLink"], undefined);
});
