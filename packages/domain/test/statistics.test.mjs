import test from "node:test";
import assert from "node:assert/strict";
import {
  normalQuantile, tQuantile, proportionEstimate, meanEstimate, sampleSizeForProportion, sampleSizeForMean,
  compareProportions, compareRounds, weightedMean, effectiveSampleSize, STAT_METHODS,
} from "../dist/index.js";

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ""} ${a} vs ${b}`);

test("quantiles match published values", () => {
  near(normalQuantile(0.975), 1.959964, 1e-5);
  near(normalQuantile(0.5), 0, 1e-9);
  near(tQuantile(0.975, 10), 2.2281, 0.01);
  near(tQuantile(0.975, 1), 12.706, 0.01);
  near(tQuantile(0.975, 2), 4.303, 0.01);
  near(tQuantile(0.975, 100), 1.984, 0.005);
  assert.throws(() => normalQuantile(0));
});

test("a proportion has a Wilson interval and says when it is only illustrative", () => {
  const r = proportionEstimate(50, 100);
  assert.ok(r.ok);
  near(r.value.interval.low, 0.4038, 0.001);
  near(r.value.interval.high, 0.5962, 0.001);
  assert.equal(r.value.illustrative, false);
  assert.equal(proportionEstimate(3, 10).value.illustrative, true);
  const edge = proportionEstimate(0, 20).value;
  assert.equal(edge.interval.low, 0);
  assert.ok(edge.interval.high > 0.1);
});

test("nobody answering is a refusal, never 0 %", () => {
  assert.equal(proportionEstimate(0, 0).problem.code, "NO_ANSWERS");
  assert.equal(proportionEstimate(5, 3).problem.code, "BAD_COUNT");
  assert.equal(proportionEstimate(1, 2, 1.5).problem.code, "BAD_LEVEL");
});

test("a mean ignores gaps and never counts them as 0", () => {
  const r = meanEstimate([10, 12, null, 14, undefined, NaN, 16]);
  assert.ok(r.ok);
  assert.equal(r.value.n, 4);
  assert.equal(r.value.value, 13);
  assert.equal(meanEstimate([null, null]).problem.code, "NO_ANSWERS");
  assert.equal(meanEstimate([5]).problem.code, "TOO_FEW_FOR_SPREAD");
});

test("sample sizes follow the textbook and every adjustment is named", () => {
  assert.equal(sampleSizeForProportion({ margin: 0.05 }).value.size, 385);
  const adjusted = sampleSizeForProportion({ margin: 0.05, designEffect: 2, responseRate: 0.9, population: 5000 });
  assert.ok(adjusted.value.size > 385);
  assert.ok(adjusted.value.assumptions.some((a) => a.includes("design effect")));
  assert.equal(sampleSizeForProportion({ margin: 0.05, population: 50, responseRate: 1 }).value.size <= 50, true);
  assert.equal(sampleSizeForProportion({ margin: 0 }).ok, false);
  assert.equal(sampleSizeForMean({ standardDeviation: 10, margin: 2 }).value.size, 97);
  assert.equal(sampleSizeForMean({ standardDeviation: 0, margin: 2 }).ok, false);
});

test("two rounds are compared with a stated test", () => {
  const d = compareProportions({ successes: 40, n: 100 }, { successes: 60, n: 100 });
  assert.ok(d.ok);
  near(d.value.difference, 0.2, 1e-9);
  assert.ok(d.value.pValue < 0.01);
  const same = compareProportions({ successes: 50, n: 100 }, { successes: 50, n: 100 });
  near(same.value.pValue, 1, 1e-6);
});

test("a round comparison says 'changed' only when the interval excludes zero, and never 'no change'", () => {
  const ok = { comparable: true };
  const big = compareRounds({ label: "baseline", group: { successes: 40, n: 100 }, ...ok }, { label: "endline", group: { successes: 60, n: 100 }, ...ok });
  assert.equal(big.verdict, "CHANGED");
  assert.match(big.sentence, /Two-proportion z test/);
  const small = compareRounds({ label: "baseline", group: { successes: 10, n: 20 }, ...ok }, { label: "endline", group: { successes: 12, n: 20 }, ...ok });
  assert.equal(small.verdict, "NOT_DISTINGUISHABLE");
  assert.doesNotMatch(small.sentence, /no change\.$/);
  const apart = compareRounds({ label: "baseline", group: { successes: 1, n: 2 }, comparable: false }, { label: "endline", group: { successes: 1, n: 2 }, ...ok });
  assert.equal(apart.verdict, "NOT_COMPARABLE");
  assert.equal(compareRounds({ label: "a", group: { successes: 0, n: 0 }, ...ok }, { label: "b", group: { successes: 1, n: 2 }, ...ok }).verdict, "NOT_COMPARABLE");
});

test("weights: gaps are left out, bad weights refused, unequal weights cost precision", () => {
  const r = weightedMean([{ value: 10, weight: 1 }, { value: 20, weight: 3 }, { value: null, weight: 5 }]);
  assert.equal(r.value.value, 17.5);
  assert.equal(r.value.used, 2);
  assert.equal(weightedMean([{ value: 1, weight: 0 }]).ok, false);
  assert.equal(weightedMean([{ value: null, weight: 1 }]).problem.code, "NO_ANSWERS");
  assert.equal(effectiveSampleSize([1, 1, 1, 1]), 4);
  assert.ok(effectiveSampleSize([1, 1, 1, 9]) < 4);
});

test("every method names itself", () => {
  for (const [key, m] of Object.entries(STAT_METHODS)) { assert.equal(m.key, key); assert.ok(m.name && m.note); }
});
