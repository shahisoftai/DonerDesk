import test from "node:test";
import assert from "node:assert/strict";
import { namedPlaceholders, replaceToken, sendWithFiles, updateQueued, dequeue, enqueue, flushQueue, MAX_QUEUED, readQueue, type KeyValueStore } from "../../src/features/collection/domain/collect-queue.ts";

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

const withPhotos = { id: "id-000009", savedAt: "2026-12-14T00:00:00Z", answers: { name: "A", photo: { files: ["held-1"] }, rows: [{ pic: "held-2" }] }, files: [{ placeholder: "held-1", name: "a.jpg", type: "image/jpeg" }, { placeholder: "held-2", name: "b.jpg", type: "image/jpeg" }] };
const deps = (over: Partial<Parameters<typeof sendWithFiles>[1]> = {}) => {
  const posted: unknown[] = []; const progress: Array<Record<string, string>> = [];
  return { posted, progress, deps: { blob: async () => new Blob(["x"]), upload: async () => ({ kind: "OK" as const, id: "real" }), post: async (i: unknown) => { posted.push(i); return "SENT" as const; }, progress: (i: { uploaded?: Record<string, string> }) => progress.push(i.uploaded ?? {}), ...over } };
};

test("photos taken with no signal go up first and their placeholders become the real ids, anywhere in the answers", async () => {
  let n = 0; const d = deps({ upload: async () => ({ kind: "OK", id: `file-${++n}` }) });
  assert.equal(await sendWithFiles(withPhotos, d.deps), "SENT");
  assert.deepEqual((d.posted[0] as { answers: unknown }).answers, { name: "A", photo: { files: ["file-1"] }, rows: [{ pic: "file-2" }] });
  assert.equal(d.progress.length, 2, "progress is saved after each upload");
});

test("no signal while uploading keeps the set; a retry uploads only what is missing; a file the phone lost refuses the set", async () => {
  const d = deps({ upload: async () => ({ kind: "OFFLINE" }) });
  assert.equal(await sendWithFiles(withPhotos, d.deps), "OFFLINE");
  assert.equal(d.posted.length, 0, "answers are not sent without their photos");
  const uploads: string[] = []; const d2 = deps({ upload: async (f) => { uploads.push(f.name); return { kind: "OK", id: "real-b" }; } });
  assert.equal(await sendWithFiles({ ...withPhotos, uploaded: { "held-1": "real-a" } }, d2.deps), "SENT");
  assert.deepEqual(uploads, ["b.jpg"]);
  assert.equal(await sendWithFiles(withPhotos, deps({ blob: async () => null }).deps), "REFUSED");
});

test("a photo removed before sending is not sent; progress is kept in the queue; tokens are replaced without changing the original", () => {
  assert.deepEqual(namedPlaceholders({ a: "held-1" }, ["held-1", "held-2"]), ["held-1"]);
  const s = memory(); enqueue(s, "tok", withPhotos);
  assert.equal(updateQueued(s, "tok", { ...withPhotos, uploaded: { "held-1": "r" } }), true);
  assert.deepEqual(readQueue(s, "tok")[0]?.uploaded, { "held-1": "r" });
  const original = { a: ["x"] }; assert.deepEqual(replaceToken(original, "x", "y"), { a: ["y"] }); assert.deepEqual(original, { a: ["x"] });
});
