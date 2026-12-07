import { DEFAULT_LEVEL, levelProblem, stat, statNo, type Interval, type StatResult } from "./rules.js";
import { twoSidedZ } from "./quantiles.js";

export interface Group { successes: number; n: number }
export interface Difference {
  /** second minus first, in share points (0.10 = ten points). */
  difference: number;
  interval: Interval;
  /** Two-sided p-value of the pooled z test. */
  pValue: number;
  method: string;
}

/** Standard normal CDF through the error function (Abramowitz-Stegun 7.1.26, error < 1.5e-7). */
export function normalCdf(x: number): number {
  const t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(x * x) / 2);
  return x >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
}

const whole = (g: Group) => Number.isInteger(g.successes) && Number.isInteger(g.n) && g.successes >= 0 && g.successes <= g.n;

/** The change in a share between two rounds (for example baseline and endline), with an interval and a two-sided z test. */
export function compareProportions(first: Group, second: Group, level = DEFAULT_LEVEL): StatResult<Difference> {
  const bad = levelProblem(level);
  if (bad) return { ok: false, problem: bad };
  if (!whole(first) || !whole(second)) return statNo("BAD_COUNT", "Each count must be a whole number between 0 and its number of answers.");
  if (first.n === 0 || second.n === 0) return statNo("NO_ANSWERS", "Both rounds need at least one answer to be compared.");
  const p1 = first.successes / first.n, p2 = second.successes / second.n;
  const pooled = (first.successes + second.successes) / (first.n + second.n);
  const sePooled = Math.sqrt(pooled * (1 - pooled) * (1 / first.n + 1 / second.n));
  const seDiff = Math.sqrt((p1 * (1 - p1)) / first.n + (p2 * (1 - p2)) / second.n);
  const diff = p2 - p1;
  const z = sePooled === 0 ? 0 : diff / sePooled;
  const half = twoSidedZ(level) * seDiff;
  return stat({
    difference: diff,
    interval: { low: diff - half, high: diff + half, level },
    pValue: sePooled === 0 ? 1 : Math.min(1, 2 * (1 - normalCdf(Math.abs(z)))),
    method: "Two-proportion z test (pooled), unpaired rounds",
  });
}
