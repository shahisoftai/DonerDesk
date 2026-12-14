import test from "node:test";
import assert from "node:assert/strict";
import { dequeue, enqueue, flushQueue, MAX_QUEUED, readQueue, type KeyValueStore } from "../../src/features/collection/domain/collect-queue.ts";

const memory = (): KeyValueStore & { data: Map<string, string> } => { const data = new Map<string, string>(); return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) }; };
const item = (id: string) => ({ id, answers: { a: 1 }, savedAt: "2026-12-12T00:00:00Z" });

test("answers kept with no signal wait under their own id; the same id is kept once", () => {
  const s = memory();
  assert.equal(enqueue(s, "tok", item("id-000001")), true);
  assert.equal(enqueue(s, "tok", item("id-000001")), true);
  assert.equal(readQueue(s, "tok").length, 1);
  assert.equal(readQueue(s, "other").length, 0, "each link has its own queue");
});

test("a phone that refuses storage keeps nothing and says so; a full queue refuses; garbage in storage reads as empty", () => {
  assert.equal(enqueue(null, "tok", item("id-000001")), false);
  const full = memory();
  for (let i = 0; i < MAX_QUEUED; i += 1) enqueue(full, "tok", item(`id-${String(i).padStart(6, "0")}`));
  assert.equal(enqueue(full, "tok", item("id-extra000")), false);
  const broken = memory(); broken.data.set("dd-collect-queue:tok", "{not json");
  assert.deepEqual(readQueue(broken, "tok"), []);
  const refusing: KeyValueStore = { getItem: () => null, setItem: () => { throw new Error("quota"); }, removeItem: () => {} };
  assert.equal(enqueue(refusing, "tok", item("id-000001")), false);
});

test("sending the queue: sent sets leave it, a refused set stays and is counted, no signal stops the run and keeps the rest", async () => {
  const s = memory();
  for (const id of ["id-000001", "id-000002", "id-000003", "id-000004"]) enqueue(s, "tok", item(id));
  const outcomes: Record<string, "SENT" | "OFFLINE" | "REFUSED"> = { "id-000001": "SENT", "id-000002": "REFUSED", "id-000003": "OFFLINE", "id-000004": "SENT" };
  const calls: string[] = [];
  const result = await flushQueue(s, "tok", async (q) => { calls.push(q.id); return outcomes[q.id]!; });
  assert.deepEqual(calls, ["id-000001", "id-000002", "id-000003"], "stops at the first offline answer");
  assert.deepEqual(result, { sent: 1, refused: 1, waiting: 3 });
  assert.deepEqual(readQueue(s, "tok").map((q) => q.id), ["id-000002", "id-000003", "id-000004"]);
  dequeue(s, "tok", "id-000002"); dequeue(s, "tok", "id-000003"); dequeue(s, "tok", "id-000004");
  assert.equal(s.data.has("dd-collect-queue:tok"), false, "an empty queue leaves nothing behind");
});
