import assert from "node:assert/strict";
import test from "node:test";
import { bestFixOffer, metresSentence, nextCapture, type Capture } from "../../src/features/collection/domain/gps-capture.ts";
import { blankDraft, fieldOf, toDraft } from "../../src/features/collection/domain/designer-model.ts";
import { noRepeatSentence } from "../../src/features/collection/domain/no-repeat-draft.ts";

const limits = { maxAccuracyM: 15, budgetMs: 45_000 };
const fix = (accuracyM: number) => ({ lat: 34.2, lon: 72.0, accuracyM });

test("GPS capture: it keeps looking until the fix is good enough, keeps the best reading, and times out honestly", () => {
  let s: Capture = nextCapture({ status: "idle" }, { type: "START", at: 0 }, limits);
  s = nextCapture(s, { type: "FIX", fix: fix(60), at: 1000 }, limits);
  s = nextCapture(s, { type: "FIX", fix: fix(40), at: 2000 }, limits);
  s = nextCapture(s, { type: "FIX", fix: fix(55), at: 3000 }, limits);
  assert.equal(s.status, "watching");
  assert.equal(s.status === "watching" && s.best?.accuracyM, 40, "the best reading is kept, never a worse later one");
  assert.equal(nextCapture(s, { type: "TICK", at: 10_000 }, limits).status, "watching");
  const timedOut = nextCapture(s, { type: "TICK", at: 46_000 }, limits);
  assert.equal(timedOut.status, "timeout");
  assert.equal(bestFixOffer(timedOut, false), null, "a weaker fix is offered only when the question allows it");
  assert.equal(bestFixOffer(timedOut, true)?.accuracyM, 40);
  const done = nextCapture(s, { type: "FIX", fix: fix(12), at: 4000 }, limits);
  assert.equal(done.status === "done" && done.fix.accuracyM, 12);
  assert.equal(nextCapture(done, { type: "FIX", fix: fix(3), at: 5000 }, limits).status, "done");
});

test("GPS capture: with no limit the first reading is enough; the accuracy is shown beside what is needed", () => {
  const open = { maxAccuracyM: undefined, budgetMs: 45_000 };
  const s = nextCapture(nextCapture({ status: "idle" }, { type: "START", at: 0 }, open), { type: "FIX", fix: fix(90), at: 10 }, open);
  assert.equal(s.status, "done");
  assert.equal(metresSentence(fix(38.4), 15), "38 m (needs 15 m or better)");
  assert.equal(metresSentence(null, 15), "");
});

test("the designer keeps the new question settings: a copied answer, a GPS limit, a scanned code", () => {
  const lookup = fieldOf({ ...blankDraft("district", "LOOKED_UP"), label: "District", lookupFrom: "facility", lookupField: "district" });
  assert.deepEqual(lookup.lookup, { from: "facility", field: "district" });
  assert.equal(lookup.required, undefined);
  const gps = fieldOf({ ...blankDraft("where", "GPS"), label: "Where", maxAccuracyM: "15", allowTyped: true });
  assert.deepEqual([gps.maxAccuracyM, gps.allowTyped], [15, true]);
  assert.equal(fieldOf({ ...blankDraft("where", "GPS"), label: "Where", maxAccuracyM: "", allowTyped: true }).allowTyped, undefined, "typing is only meaningful with a limit");
  const code = fieldOf({ ...blankDraft("tag", "BARCODE"), label: "Tag", mask: "LL-000" });
  assert.equal(code.mask, "LL-000");
  const back = toDraft(gps);
  assert.deepEqual([back.maxAccuracyM, back.allowTyped], ["15", true]);
  assert.deepEqual([toDraft(lookup).lookupFrom, toDraft(lookup).lookupField], ["facility", "district"]);
});

test("a no-repeats rule reads as the sentence the person will see refused", () => {
  const label = (k: string) => ({ facility: "Facility", day: "Day" })[k] ?? k;
  assert.equal(noRepeatSentence({ id: "a", fields: ["facility"], dateField: "day", period: "MONTH" }, label), "Only one record for the same Facility in the same month of Day.");
  assert.equal(noRepeatSentence({ id: "b", fields: ["facility"], dateField: "", period: "" }, label), "Only one record for the same Facility.");
});

import { choicesFromPack } from "../../src/features/offline/domain/offline-pack.ts";

test("offline: the pack answers a list question from the phone, with no signal; a pack without the list says so", () => {
  const pack = { listEntries: [{ listId: "l1", entries: [{ id: "e1", label: "Mardan BHU", values: { district: "mardan" } }, { id: "e2", label: "Swat RHC", values: {} }] }] };
  assert.deepEqual(choicesFromPack(pack, "l1", "  MARDAN").map((c) => c.id), ["e1"]);
  assert.equal(choicesFromPack(pack, "l1", "").length, 2);
  assert.equal(choicesFromPack(pack, "other", "x"), null);
  assert.equal(choicesFromPack({}, "l1", ""), null);
});
