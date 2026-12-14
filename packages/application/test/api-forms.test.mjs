import test from "node:test";
import assert from "node:assert/strict";
import { TenantId } from "@donordesk/domain";
import { ApiFormsHandler, MCP_TOOLS } from "../dist/index.js";

const tenantId = TenantId.create("tenant-a");
const ctx = { tenant: { tenantId, userId: "api-key:k1", role: "VIEWER", external: true }, requestId: "r" };
const ok = (value) => ({ ok: true, value });
const forms = [
  { id: "f1", projectId: "p1", name: "Visit", status: "PUBLISHED" },
  { id: "f2", projectId: "p2", name: "Other project", status: "PUBLISHED" },
  { id: "f3", projectId: "p1", name: "Draft", status: "DRAFT" },
  { id: "f4", projectId: "p1", name: "Limited", status: "PUBLISHED" },
];
const repo = { listByProject: async (p) => ok(forms.filter((f) => f.projectId === p)), findById: async (id) => ok(forms.find((f) => f.id === id) ?? null) };
const calls = [];
const sources = {
  blockData: async (_c, sourceId, _f, options) => {
    calls.push({ sourceId, options });
    if (sourceId === "dataset:form-f4") return undefined; // a form with rules is not served to a guest
    return { source: { fields: [{ id: "kids", label: "Children", type: "COUNT" }] }, rows: [{ values: { kids: 1 } }, { values: { kids: 2 } }, { values: { kids: 3 } }], totalRows: 3 };
  },
};
const handler = new ApiFormsHandler(repo, sources);

test("forms API: only published forms of the key's projects, only forms that can be served to a guest", async () => {
  const r = await handler.list(ctx, ["p1"]);
  assert.deepEqual(r.value.map((f) => f.id), ["f1"], "the draft and the limited form are not offered");
  assert.deepEqual(r.value[0].columns, [{ id: "kids", label: "Children", kind: "COUNT" }]);
  assert.ok(calls.every((c) => c.options.guest === true), "always read as an outside guest");
  assert.deepEqual((await handler.list(ctx, [])).value, []);
});

test("forms API: records are paged; a form of another project, a draft or a limited form all answer 'not found'", async () => {
  const page = await handler.records(ctx, "f1", [], { limit: 2, offset: 1 });
  assert.deepEqual(page.value.rows, [{ kids: 2 }, { kids: 3 }]);
  assert.equal(page.value.total, 3);
  assert.equal((await handler.records(ctx, "f2", ["p1"], { limit: 10, offset: 0 })).ok, false, "outside the key's projects");
  assert.equal((await handler.records(ctx, "f1", ["p1"], { limit: 10, offset: 0 })).ok, true);
  assert.equal((await handler.records(ctx, "f3", [], { limit: 10, offset: 0 })).ok, false, "a draft");
  assert.equal((await handler.records(ctx, "f4", [], { limit: 10, offset: 0 })).ok, false, "a form that limits who sees what");
  assert.equal((await handler.records(ctx, "nope", [], { limit: 10, offset: 0 })).ok, false);
});

test("forms API: the assistant tools exist, need the forms scope and name no project", () => {
  const tools = MCP_TOOLS.filter((t) => t.name === "list_forms" || t.name === "get_form_records" || t.name === "check_form_design");
  assert.equal(tools.length, 3);
  assert.ok(tools.every((t) => t.scope === "forms:read" && t.needsProject === false));
});

import { ImportFromApiHandler } from "../dist/index.js";

const pm = { tenant: { tenantId, userId: "pm", role: "PROJECT_MANAGER" }, requestId: "r" };
const field = { tenant: { tenantId, userId: "fo", role: "FIELD_OFFICER" }, requestId: "r" };
const importForm = { id: "f1", tenantId, projectId: "p1", status: "PUBLISHED", definition: { fields: [{ key: "district", label: "District", type: "TEXT", required: true }, { key: "kids", label: "Children seen", type: "NUMBER" }] } };
const formsRepo = { findById: async () => ok(importForm) };

test("import from another system: the answer becomes the form's record sheet and goes through the ordinary import; credentials are used once and never stored", async () => {
  const seen = [];
  const fetcher = { getJson: async (url, headers) => { seen.push({ url, headers }); return ok({ data: { items: [{ District: "Mardan", children_seen: 12 }, { District: "Swat" }] } }); } };
  const imported = [];
  const importer = { handle: async (_c, formId, input) => { imported.push({ formId, ...input }); return ok({ total: 2, valid: 2, invalid: 0, unknownColumns: [], missingColumns: [], rows: [], saved: input.apply ? 2 : 0 }); } };
  const handler = new ImportFromApiHandler(formsRepo, fetcher, importer);
  const r = await handler.handle(pm, "f1", { url: "https://other.example/api", auth: { kind: "BEARER", token: "s3cret" }, path: "data.items", apply: false });
  assert.ok(r.ok);
  assert.equal(seen[0].headers.authorization, "Bearer s3cret");
  assert.equal(imported[0].text.split("\n")[0], "District,Children seen");
  assert.equal(imported[0].apply, false, "a check changes nothing");
  assert.deepEqual(r.value.matched.map((m) => [m.question, m.column]), [["District", "District"], ["Children seen", "children_seen"]]);
  assert.ok(!JSON.stringify(r.value).includes("s3cret"), "the key is never sent back");
  const basic = await handler.handle(pm, "f1", { url: "https://other.example/api", auth: { kind: "BASIC", user: "u", password: "p" }, path: "data.items", apply: true });
  assert.equal(seen[1].headers.authorization, `Basic ${Buffer.from("u:p").toString("base64")}`);
  assert.equal(basic.value.saved, 2);
});

test("import from another system: project editors only; a refusal from the other system, a missing list and no matching column are plain sentences", async () => {
  const importer = { handle: async () => ok({ total: 0, valid: 0, invalid: 0, unknownColumns: [], missingColumns: [], rows: [], saved: 0 }) };
  const refuse = new ImportFromApiHandler(formsRepo, { getJson: async () => ({ ok: false, error: { message: "The other system could not be read: the key was refused." } }) }, importer);
  assert.equal((await refuse.handle(field, "f1", { url: "https://x.example", auth: { kind: "NONE" }, apply: false })).ok, false);
  const denied = await refuse.handle(pm, "f1", { url: "https://x.example", auth: { kind: "NONE" }, apply: false });
  assert.match(denied.error.message, /key was refused/);
  const noList = new ImportFromApiHandler(formsRepo, { getJson: async () => ok({ hello: 1 }) }, importer);
  assert.match((await noList.handle(pm, "f1", { url: "https://x.example", auth: { kind: "NONE" }, apply: false })).error.message, /did not answer with a list/);
  const noMatch = new ImportFromApiHandler(formsRepo, { getJson: async () => ok([{ foo: 1, bar: 2 }]) }, importer);
  assert.match((await noMatch.handle(pm, "f1", { url: "https://x.example", auth: { kind: "NONE" }, apply: false })).error.message, /No column of the other system matches[\s\S]*foo, bar/);
});
