import { DEFAULT_LEVEL, ILLUSTRATIVE_BELOW, levelProblem, stat, statNo, type Estimate, type StatResult } from "./rules.js";
import { twoSidedZ } from "./quantiles.js";

/**
 * A proportion with its Wilson score interval (better than the textbook interval for small samples and for shares near 0 or 1).
 * Nobody answered is "no answers", never 0 %.
 */
export function proportionEstimate(successes: number, n: number, level = DEFAULT_LEVEL): StatResult<Estimate> {
  const bad = levelProblem(level);
  if (bad) return { ok: false, problem: bad };
  if (!Number.isInteger(successes) || !Number.isInteger(n) || successes < 0 || successes > n) return statNo("BAD_COUNT", "The count must be a whole number between 0 and the number of answers.");
  if (n === 0) return statNo("NO_ANSWERS", "Nobody has answered yet, so there is no share to show.");
  const z = twoSidedZ(level);
  const p = successes / n;
  const z2 = z * z;
  const centre = (p + z2 / (2 * n)) / (1 + z2 / n);
  const half = (z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / (1 + z2 / n);
  return stat({
    value: p,
    interval: { low: Math.max(0, centre - half), high: Math.min(1, centre + half), level },
    n,
    method: "Wilson score interval",
    illustrative: n < ILLUSTRATIVE_BELOW,
  });
}
