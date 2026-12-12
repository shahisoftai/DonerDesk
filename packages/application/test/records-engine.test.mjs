import test from "node:test";
import assert from "node:assert/strict";
import { RecordWritePath, CreateListHandler, UpdateListHandler, SaveEntryHandler, GetEntryHandler, SearchChoicesHandler, RetireEntryHandler, GetEntryHistoryHandler, ListEntriesHandler } from "../dist/index.js";
import { inMemoryRecords } from "./support/in-memory-records.mjs";
import { recordStoreContract } from "./support/record-store-contract.mjs";

recordStoreContract(test, async () => ({ ...inMemoryRecords(), tenantId: "t1" }));

let n = 0;
function setup(role = "ADMIN") {
  const s = inMemoryRecords();
  const audits = [];
  const deps = { lists: s.listReader, listWriter: s.listWriter, entries: s.entryReader, writer: s.writer, history: s.historyReader, rules: s.rules, locks: s.locks, audit: { record: async (a) => { audits.push(a); } }, clock: { now: () => new Date("2026-12-11T10:00:00Z") }, ids: { generate: () => `id_${String(++n).padStart(8, "0")}` } };
  const ctx = { tenant: { tenantId: "t1", userId: "u1", role }, requestId: "r" };
  const path = new RecordWritePath(deps);
  return { deps, ctx, audits, path, save: new SaveEntryHandler(deps, path), create: new CreateListHandler(deps) };
}

async function twoLists(env) {
  const fac = (await env.create.handle(env.ctx, { name: "Facilities", noun: "facility", definition: { fields: [{ key: "name", label: "Name", type: "TEXT", required: true }, { key: "district", label: "District", type: "TEXT" }] }, noRepeats: [{ id: "r1", fields: ["name"] }], displayFields: ["name"] })).value;
  const vis = (await env.create.handle(env.ctx, { name: "Visits", noun: "visit", definition: { fields: [{ key: "district", label: "District", type: "TEXT" }, { key: "facility", label: "Facility", type: "REFERENCE", list: fac.id, required: true, narrowBy: { field: "district", by: "district" } }, { key: "on", label: "Visited on", type: "DATE", required: true }] }, noRepeats: [{ id: "m", fields: ["facility"], per: { dateField: "on", period: "MONTH" } }] })).value;
  return { fac, vis };
}

test("only a designer may make a list; a field officer may add entries", async () => {
  const env = setup("FIELD_OFFICER");
  assert.equal((await env.create.handle(env.ctx, { name: "X", definition: { fields: [{ key: "a", label: "A", type: "TEXT" }] } })).ok, false);
  const admin = setup();
  const { fac } = await twoLists(admin);
  const officer = { ...admin.ctx, tenant: { ...admin.ctx.tenant, role: "FIELD_OFFICER" } };
  assert.equal((await admin.save.handle(officer, fac.id, { answers: { name: "Mardan BHU" }, via: "FORM" })).ok, false, "a field officer needs a rule to use a list");
  await admin.deps.rules.replace("t1", fac.id, [{ id: "r", roles: ["FIELD_OFFICER"], kind: "ALL", ops: ["SEE", "ADD"] }]);
  assert.equal((await admin.save.handle(officer, fac.id, { answers: { name: "Mardan BHU" }, via: "FORM" })).ok, true);
});

test("a repeat is refused with a plain sentence on every path, and a chosen entry must exist", async () => {
  const env = setup();
  const { fac, vis } = await twoLists(env);
  const a = (await env.save.handle(env.ctx, fac.id, { answers: { name: "Mardan BHU", district: "Mardan" }, via: "FORM" })).value;
  for (const via of ["FORM", "IMPORT", "LINK", "API", "OFFLINE", "AUTOMATION"]) {
    const r = await env.save.handle(env.ctx, fac.id, { answers: { name: " mardan  bhu" }, via });
    assert.equal(r.ok, false, via);
    assert.equal(r.error.message, "Another facility already has the same Name.");
  }
  const missing = await env.save.handle(env.ctx, vis.id, { answers: { facility: "id_99999999", on: "2026-03-02" }, via: "FORM" });
  assert.match(missing.error.message, /no longer exists/);
  assert.equal((await env.save.handle(env.ctx, vis.id, { answers: { facility: a.id, on: "2026-03-02" }, via: "FORM" })).ok, true);
  const again = await env.save.handle(env.ctx, vis.id, { answers: { facility: a.id, on: "2026-03-28" }, via: "FORM" });
  assert.equal(again.error.message, "Another visit already has the same Facility in the same month.");
  assert.equal((await env.save.handle(env.ctx, vis.id, { answers: { facility: a.id, on: "2026-04-01" }, via: "FORM" })).ok, true);
});

test("an entry shows what points at it; retiring hides it from choices and frees nothing", async () => {
  const env = setup();
  const { fac, vis } = await twoLists(env);
  const a = (await env.save.handle(env.ctx, fac.id, { answers: { name: "Mardan BHU", district: "Mardan" }, via: "FORM" })).value;
  await env.save.handle(env.ctx, fac.id, { answers: { name: "Dir RHC", district: "Dir" }, via: "FORM" });
  await env.save.handle(env.ctx, vis.id, { answers: { facility: a.id, on: "2026-03-02" }, via: "FORM" });
  const view = (await new GetEntryHandler(env.deps).handle(env.ctx, a.id)).value;
  assert.equal(view.label, "Mardan BHU");
  assert.deepEqual(view.linked, [{ listId: vis.id, listName: "Visits", path: "facility", count: 1 }]);
  const choices = new SearchChoicesHandler(env.deps);
  assert.deepEqual((await choices.handle(env.ctx, { listId: vis.id, field: "facility", answers: { district: "Dir" } })).value.map((c) => c.label), ["Dir RHC"]);
  await new RetireEntryHandler(env.deps, env.path).handle(env.ctx, a.id, true);
  assert.deepEqual((await choices.handle(env.ctx, { listId: vis.id, field: "facility" })).value.map((c) => c.label), ["Dir RHC"]);
  assert.equal((await env.save.handle(env.ctx, fac.id, { entryId: a.id, answers: { name: "Mardan" }, via: "FORM" })).error.message, "This facility was retired. Restore it before changing it.");
});

test("history records who changed which answer; a save with nothing changed is no new version", async () => {
  const env = setup();
  const { fac } = await twoLists(env);
  const a = (await env.save.handle(env.ctx, fac.id, { answers: { name: "Mardan BHU" }, via: "FORM" })).value;
  await env.save.handle(env.ctx, fac.id, { entryId: a.id, expectedVersion: 1, answers: { name: "Mardan BHU", district: "Mardan" }, via: "TABLE" });
  const same = (await env.save.handle(env.ctx, fac.id, { entryId: a.id, expectedVersion: 2, answers: { name: "Mardan BHU", district: "Mardan" }, via: "TABLE" })).value;
  assert.equal(same.version, 2);
  const h = (await new GetEntryHistoryHandler(env.deps).handle(env.ctx, a.id)).value;
  assert.deepEqual(h.map((r) => [r.version, r.via, r.changes.map((c) => c.path).join()]), [[1, "FORM", "name"], [2, "TABLE", "district"]]);
  const stale = await env.save.handle(env.ctx, fac.id, { entryId: a.id, expectedVersion: 1, answers: { name: "X" }, via: "TABLE" });
  assert.match(stale.error.message, /Someone else changed this facility/);
  assert.equal(env.audits.filter((x) => x.eventType.startsWith("list.entry")).length, 2);
});

test("a question cannot be moved to another list by an ordinary edit", async () => {
  const env = setup();
  const { fac, vis } = await twoLists(env);
  const other = (await env.create.handle(env.ctx, { name: "Schools", definition: { fields: [{ key: "n", label: "N", type: "TEXT" }] } })).value;
  const fields = vis.definition.fields.map((f) => (f.key === "facility" ? { ...f, list: other.id } : f));
  const r = await new UpdateListHandler(env.deps).handle(env.ctx, vis.id, { ...vis, definition: { fields }, expectedVersion: 1 });
  assert.match(r.error.message, /guided change/);
  assert.equal((await new ListEntriesHandler(env.deps).handle(env.ctx, fac.id, {})).value.total, 0);
});

test("restoring an entry whose answer another entry took meanwhile is refused, never a silent repeat", async () => {
  const env = setup();
  const { fac } = await twoLists(env);
  const a = (await env.save.handle(env.ctx, fac.id, { answers: { name: "Mardan BHU" }, via: "FORM" })).value;
  const retire = new RetireEntryHandler(env.deps, env.path);
  await retire.handle(env.ctx, a.id, true);
  assert.equal((await env.save.handle(env.ctx, fac.id, { answers: { name: "Mardan BHU" }, via: "FORM" })).ok, true, "a retired entry gives up its answer");
  const back = await retire.handle(env.ctx, a.id, false);
  assert.match(back.error.message, /cannot be restored: another facility now has the same answers/);
});
