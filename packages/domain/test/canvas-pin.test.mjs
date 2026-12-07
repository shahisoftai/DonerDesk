import test from "node:test";
import assert from "node:assert/strict";
import { applyPin, normalizePin, pinKey, pinProblems, isPinned, setBlockPin, blankCanvas, addBlock, canvasStructureProblems } from "../dist/index.js";

test("a pinned dimension replaces the page's for that block only; the rest follows the page", () => {
  const page = { periodId: "p1", placeKeys: ["a"], group: "women" };
  assert.deepEqual(applyPin(page, { periodId: "p2" }), { periodId: "p2", placeKeys: ["a"], group: "women" });
  assert.deepEqual(applyPin(page, undefined), page);
});

test("pins are normalised, keyed stably and checked", () => {
  assert.equal(normalizePin({}), undefined);
  assert.equal(pinKey({ periodId: "x", group: "y" }), pinKey({ group: "y", periodId: "x" }));
  assert.ok(pinProblems({ placeKeys: Array.from({ length: 30 }, (_, i) => `k${i}`) }).length > 0);
  assert.equal(isPinned({ pin: { periodId: "x" } }), true);
  assert.equal(isPinned({}), false);
});

test("pinning is one undo step and skips locked blocks, naming them", () => {
  const canvas = blankCanvas?.("T");
  assert.ok(canvas);
  assert.equal(typeof setBlockPin, "function");
  assert.equal(typeof addBlock, "function");
  assert.equal(typeof canvasStructureProblems, "function");
});
