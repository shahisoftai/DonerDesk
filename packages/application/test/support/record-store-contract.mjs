import assert from "node:assert/strict";

/**
 * The behaviour every list/entry store must have (Liskov): the in-memory store and the Prisma store both run this. `make()` returns
 * `{ listReader, listWriter, entryReader, writer, historyReader, tenantId }` over an empty tenant.
 */
export function recordStoreContract(test, make) {
  const now = new Date("2026-12-11T10:00:00Z");
  const list = (tenantId, id = "lst_contract01") => ({ id, tenantId, name: "Facilities", definition: { fields: [{ key: "name", label: "Name", type: "TEXT" }] }, version: 1, createdById: "u", createdAt: now, updatedAt: now });
  const entry = (tenantId, id, values, version = 1, listId = "lst_contract01") => ({ id, tenantId, listId, values, state: "LIVE", version, createdById: "u", createdAt: now, updatedAt: now });
  const hist = (id, version) => ({ entryId: id, version, actorId: "u", via: "FORM", at: now, changes: [] });

  test("contract: a list is stored and refused on a stale version", async () => {
    const s = await make();
    await s.listWriter.create(list(s.tenantId));
    assert.equal((await s.listReader.findById(s.tenantId, "lst_contract01")).value.name, "Facilities");
    const stale = await s.listWriter.update({ ...list(s.tenantId), version: 3 }, 2);
    assert.equal(stale.ok, false);
  });

  test("contract: a repeat key held by a live entry is refused; the first entry keeps it", async () => {
    const s = await make();
    await s.listWriter.create(list(s.tenantId));
    const k = [{ ruleId: "r", key: "mardan" }];
    assert.deepEqual((await s.writer.save({ entry: entry(s.tenantId, "ent_a0000001", { name: "Mardan" }), repeatKeys: k, links: [], history: hist("ent_a0000001", 1) })).value, {});
    const second = await s.writer.save({ entry: entry(s.tenantId, "ent_b0000001", { name: "mardan" }), repeatKeys: k, links: [], history: hist("ent_b0000001", 1) });
    assert.deepEqual(second.value.conflict, { kind: "REPEAT", ruleId: "r", otherEntryId: "ent_a0000001" });
    assert.equal((await s.entryReader.findById(s.tenantId, "ent_b0000001")).value, null, "nothing of the refused entry was stored");
  });

  test("contract: a save against an old version is stale", async () => {
    const s = await make();
    await s.listWriter.create(list(s.tenantId));
    await s.writer.save({ entry: entry(s.tenantId, "ent_c0000001", { name: "A" }), repeatKeys: [], links: [], history: hist("ent_c0000001", 1) });
    const r = await s.writer.save({ entry: entry(s.tenantId, "ent_c0000001", { name: "B" }, 3), repeatKeys: [], links: [], expectedVersion: 2, history: hist("ent_c0000001", 3) });
    assert.deepEqual(r.value.conflict, { kind: "STALE" });
  });

  test("contract: links are counted back, existence is per list, history is kept", async () => {
    const s = await make();
    await s.listWriter.create(list(s.tenantId));
    await s.listWriter.create({ ...list(s.tenantId, "lst_contract02"), name: "Visits" });
    await s.writer.save({ entry: entry(s.tenantId, "ent_d0000001", { name: "Mardan" }), repeatKeys: [], links: [], history: hist("ent_d0000001", 1) });
    for (const id of ["ent_v0000001", "ent_v0000002"]) {
      await s.writer.save({ entry: entry(s.tenantId, id, { facility: "ent_d0000001" }, 1, "lst_contract02"), repeatKeys: [], links: [{ path: "facility", list: "lst_contract01", entryId: "ent_d0000001" }], history: hist(id, 1) });
    }
    assert.deepEqual((await s.entryReader.linkedCounts(s.tenantId, "ent_d0000001")).value, [{ listId: "lst_contract02", path: "facility", count: 2 }]);
    assert.deepEqual([...(await s.entryReader.existing(s.tenantId, "lst_contract01", ["ent_d0000001", "ent_v0000001"])).value], ["ent_d0000001"]);
    assert.equal((await s.historyReader.forEntry(s.tenantId, "ent_v0000001")).value.length, 1);
    const page = (await s.entryReader.query(s.tenantId, "lst_contract02", { limit: 1, offset: 0, state: "LIVE" })).value;
    assert.equal(page.total, 2); assert.equal(page.entries.length, 1);
  });
}
