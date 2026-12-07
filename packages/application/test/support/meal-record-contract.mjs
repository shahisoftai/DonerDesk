// The contract every MEAL record store keeps (IMealRecordReader + IMealRecordWriter), whatever it stores in. Run against the in-memory fake in the
// application tests and against the Prisma repository in the infrastructure tests, so the two cannot quietly disagree about scope, versions or keys.
import assert from "node:assert/strict";
import { TenantId } from "@donordesk/domain";

/**
 * `make()` returns { reader, writer, tenantA, tenantB, projectA, projectB, prefix }: a store with nothing of ours in it, two tenant ids and two project
 * ids to write to, and a prefix that keeps this run's ids and keys unique. `cleanup()` (optional) removes what the run wrote.
 */
export function mealRecordContract(test, name, { make, cleanup }) {
  const tenant = (v) => (typeof v === "string" ? TenantId.create(v) : v);
  const rec = (w, id, over = {}) => ({
    id: `${w.prefix}-${id}`, tenantId: tenant(w.tenantA), projectId: w.projectA, kind: "FEEDBACK", state: "RECEIVED", refKey: null, ownerId: "u1",
    doc: { summary: "The water point is broken", nested: { list: [1, 2, { deep: true }], text: "ünïcode ✓" } }, createdAt: new Date("2026-12-01T10:00:00.000Z"), updatedAt: new Date("2026-12-01T10:00:00.000Z"), ...over,
  });
  const run = (label, body) => test(`${name}: ${label}`, async (t) => { const w = await make(); if (cleanup) t.after(() => cleanup(w)); await body(w); });

  run("a stored record reads back exactly, document and all", async (w) => {
    const r = rec(w, "a");
    assert.equal((await w.writer.insert(r)).ok, true);
    const got = await w.reader.get(tenant(w.tenantA), r.id, "FEEDBACK");
    assert.equal(got.ok, true);
    assert.deepEqual([got.value.id, got.value.projectId, got.value.kind, got.value.state, got.value.refKey, got.value.ownerId], [r.id, r.projectId, "FEEDBACK", "RECEIVED", null, "u1"]);
    assert.deepEqual(got.value.doc, r.doc);
  });

  run("a record is found only by its own kind and tenant", async (w) => {
    const r = rec(w, "b");
    await w.writer.insert(r);
    assert.equal((await w.reader.get(tenant(w.tenantA), r.id, "EVALUATION")).value, null, "another kind");
    assert.equal((await w.reader.get(tenant(w.tenantB), r.id, "FEEDBACK")).value, null, "another organisation");
    assert.equal((await w.reader.get(tenant(w.tenantA), `${w.prefix}-none`, "FEEDBACK")).value, null, "nothing there");
  });

  run("a list is one tenant, one project and one kind, oldest first", async (w) => {
    await w.writer.insert(rec(w, "l1", { createdAt: new Date("2026-12-01T10:00:00.000Z") }));
    await w.writer.insert(rec(w, "l2", { createdAt: new Date("2026-12-02T10:00:00.000Z") }));
    await w.writer.insert(rec(w, "l3", { projectId: w.projectB }));
    await w.writer.insert(rec(w, "l4", { kind: "EVALUATION" }));
    await w.writer.insert(rec(w, "l5", { tenantId: tenant(w.tenantB) }));
    const mine = (await w.reader.list(tenant(w.tenantA), w.projectA, "FEEDBACK")).value.filter((r) => r.id.startsWith(w.prefix));
    assert.deepEqual(mine.map((r) => r.id), [`${w.prefix}-l1`, `${w.prefix}-l2`]);
    const byKind = (await w.reader.listByKind(tenant(w.tenantA), "FEEDBACK")).value.filter((r) => r.id.startsWith(w.prefix)).map((r) => r.id).sort();
    assert.deepEqual(byKind, [`${w.prefix}-l1`, `${w.prefix}-l2`, `${w.prefix}-l3`], "every project of the organisation, never another organisation");
  });

  run("a key finds one record of its kind, from any organisation, and nothing else", async (w) => {
    const key = `${w.prefix}-hash`;
    await w.writer.insert(rec(w, "k", { refKey: key }));
    const found = await w.reader.findByRefAnyTenant("FEEDBACK", key);
    assert.equal(found.value?.id, `${w.prefix}-k`);
    assert.equal((await w.reader.findByRefAnyTenant("FEEDBACK_LINK", key)).value, null, "another kind");
    assert.equal((await w.reader.findByRefAnyTenant("FEEDBACK", `${key}-x`)).value, null, "another key");
  });

  run("a save with the version that was read is kept; a save over someone else's change is refused and changes nothing", async (w) => {
    const r = rec(w, "v");
    await w.writer.insert(r);
    const first = { ...r, state: "ACKNOWLEDGED", doc: { summary: "first" }, updatedAt: new Date("2026-12-03T10:00:00.000Z") };
    assert.deepEqual(await w.writer.update(first, r.updatedAt), { ok: true, value: true });
    const stale = { ...r, state: "CLOSED", doc: { summary: "second" }, updatedAt: new Date("2026-12-04T10:00:00.000Z") };
    assert.deepEqual(await w.writer.update(stale, r.updatedAt), { ok: true, value: false }, "the version moved on");
    const got = (await w.reader.get(tenant(w.tenantA), r.id, "FEEDBACK")).value;
    assert.equal(got.state, "ACKNOWLEDGED"); assert.deepEqual(got.doc, { summary: "first" });
    assert.equal((await w.writer.update({ ...first, state: "RESOLVED", updatedAt: new Date("2026-12-05T10:00:00.000Z") })).value, true, "no expected version: written");
  });

  run("a save never touches another organisation's record with the same id", async (w) => {
    const mineRec = rec(w, "s"), other = rec(w, "s", { tenantId: tenant(w.tenantB) });
    await w.writer.insert(mineRec);
    const r = await w.writer.update({ ...other, state: "CLOSED", updatedAt: new Date("2026-12-06T10:00:00.000Z") });
    assert.equal(r.ok && r.value, false, "nothing of theirs matches");
    assert.equal((await w.reader.get(tenant(w.tenantA), mineRec.id, "FEEDBACK")).value.state, "RECEIVED");
  });

  run("removing deletes the one record of that kind in that organisation", async (w) => {
    await w.writer.insert(rec(w, "r1"));
    await w.writer.insert(rec(w, "r2", { kind: "EVALUATION", id: `${w.prefix}-r1x` }));
    assert.equal((await w.writer.remove(tenant(w.tenantB), `${w.prefix}-r1`, "FEEDBACK")).ok, true);
    assert.ok((await w.reader.get(tenant(w.tenantA), `${w.prefix}-r1`, "FEEDBACK")).value, "another organisation cannot remove it");
    assert.equal((await w.writer.remove(tenant(w.tenantA), `${w.prefix}-r1`, "EVALUATION")).ok, true);
    assert.ok((await w.reader.get(tenant(w.tenantA), `${w.prefix}-r1`, "FEEDBACK")).value, "another kind cannot remove it");
    assert.equal((await w.writer.remove(tenant(w.tenantA), `${w.prefix}-r1`, "FEEDBACK")).ok, true);
    assert.equal((await w.reader.get(tenant(w.tenantA), `${w.prefix}-r1`, "FEEDBACK")).value, null);
    assert.equal((await w.writer.remove(tenant(w.tenantA), `${w.prefix}-r1`, "FEEDBACK")).ok, true, "removing what is gone is not an error");
  });
}
