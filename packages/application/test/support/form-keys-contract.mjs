import test from "node:test";
import assert from "node:assert/strict";
import { TenantId } from "@donordesk/domain";

const t = TenantId.create("tenant-a");
/** One contract, run by the in-memory store and by the Prisma store (opt-in with a database). */
export function formKeysContract(name, make) {
  test(`${name}: a key is held by one record; a repeat names the rule and the holder`, async () => {
    const s = await make();
    const key = [{ ruleId: "once", key: "mardan\u001f2026-12" }];
    assert.deepEqual((await s.claim(t, "f1", "rec-1", key)).value, {});
    assert.deepEqual((await s.claim(t, "f1", "rec-1", key)).value, {}, "the same record claims again");
    assert.deepEqual((await s.claim(t, "f1", "rec-2", key)).value.conflict, { ruleId: "once", otherRecordId: "rec-1" });
    await s.release(t, "rec-1");
    assert.deepEqual((await s.claim(t, "f1", "rec-2", key)).value, {});
  });
  test(`${name}: another form or another rule is not a repeat; six writers store exactly one`, async () => {
    const s = await make();
    const key = [{ ruleId: "once", key: "same" }];
    assert.deepEqual((await s.claim(t, "f1", "a", key)).value, {});
    assert.deepEqual((await s.claim(t, "f2", "b", key)).value, {});
    assert.deepEqual((await s.claim(t, "f1", "c", [{ ruleId: "other", key: "same" }])).value, {});
    const race = await Promise.all(["r1", "r2", "r3", "r4", "r5", "r6"].map((id) => s.claim(t, "f9", id, key)));
    assert.equal(race.filter((r) => r.ok && !r.value.conflict).length, 1);
  });
}
