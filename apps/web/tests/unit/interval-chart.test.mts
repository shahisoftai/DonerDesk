import test from "node:test";
import assert from "node:assert/strict";
import { layoutIntervals } from "../../src/features/meal/domain/interval-chart.ts";

const pct = (n: number) => `${Math.round(n * 100)} %`;
const share = { domain: [0, 1] as [number, number], format: pct };

test("a share with its interval is drawn between the axis ends, dot inside the whisker, in order", () => {
  const l = layoutIntervals([{ label: "Baseline", value: 0.8, low: 0.6, high: 0.9 }, { label: "Endline", value: 0.5, low: 0.2, high: 0.8, illustrative: true }], share)!;
  assert.equal(l.rows.length, 2);
  for (const r of l.rows) { assert.ok(r.xLow <= r.x && r.x <= r.xHigh, r.label); assert.ok(r.xLow >= l.plot.left && r.xHigh <= l.plot.right, r.label); }
  assert.ok(l.rows[1]!.y > l.rows[0]!.y, "rows go down the page in the order given");
  assert.equal(l.rows[1]!.illustrative, true);
  assert.deepEqual(l.ticks.map((t) => t.label), ["0 %", "25 %", "50 %", "75 %", "100 %"]);
  assert.equal(l.zeroX, null, "a 0-to-1 axis has no zero line apart from its edge");
  assert.match(l.rows[0]!.description, /Baseline: 80 %, likely between 60 % and 90 %/);
  assert.match(l.rows[1]!.description, /only a rough guide/);
});

test("figures that are not drawable are left out, never drawn at zero", () => {
  assert.equal(layoutIntervals([], share), null);
  assert.equal(layoutIntervals([{ label: "x", value: Number.NaN, low: 0, high: 1 }], share), null);
  assert.equal(layoutIntervals([{ label: "x", value: 0.9, low: 0.1, high: 0.5 }], share), null, "a dot outside its own whisker is refused");
  const l = layoutIntervals([{ label: "bad", value: Number.POSITIVE_INFINITY, low: 0, high: 1 }, { label: "good", value: 0.5, low: 0.4, high: 0.6 }], share)!;
  assert.deepEqual(l.rows.map((r) => r.label), ["good"]);
});

test("a change with no fixed axis fits its whisker, shows where zero is, and says when it crosses zero", () => {
  const crosses = layoutIntervals([{ label: "Change", value: -1.7, low: -5.5, high: 2.1 }], { format: (n) => n.toFixed(1) })!;
  assert.ok(crosses.zeroX !== null && crosses.zeroX > crosses.rows[0]!.xLow && crosses.zeroX < crosses.rows[0]!.xHigh, "zero sits inside the whisker: the change cannot be told from none");
  const clear = layoutIntervals([{ label: "Change", value: 26.5, low: 22.7, high: 30.3 }], { format: (n) => n.toFixed(0) })!;
  assert.equal(clear.zeroX, null, "an all-positive range has its zero at the edge");
  assert.ok(clear.domain[0] === 0 && clear.domain[1] > 30.3);
  assert.ok(clear.ticks.length >= 3 && clear.ticks.every((t) => t.x >= clear.plot.left - 0.01 && t.x <= clear.plot.right + 0.01));
  assert.equal(clear.ticks[0]!.label, "0");
});

test("a whisker that is a single point still draws, and the chart grows with its rows", () => {
  const one = layoutIntervals([{ label: "a", value: 5, low: 5, high: 5 }], { format: String })!;
  assert.equal(one.rows[0]!.xLow, one.rows[0]!.xHigh);
  const three = layoutIntervals(["a", "b", "c"].map((label) => ({ label, value: 0.5, low: 0.4, high: 0.6 })), share)!;
  assert.ok(three.height > layoutIntervals([{ label: "a", value: 0.5, low: 0.4, high: 0.6 }], share)!.height);
});
