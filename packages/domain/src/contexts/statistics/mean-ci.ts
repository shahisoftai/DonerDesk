import { DEFAULT_LEVEL, ILLUSTRATIVE_BELOW, levelProblem, stat, statNo, type Estimate, type StatResult } from "./rules.js";
import { tQuantile } from "./quantiles.js";

/** The mean of the recorded values with a Student t interval. A gap (null, NaN) is left out and never counted as 0. */
export function meanEstimate(values: ReadonlyArray<number | null | undefined>, level = DEFAULT_LEVEL): StatResult<Estimate> {
  const bad = levelProblem(level);
  if (bad) return { ok: false, problem: bad };
  const xs = values.filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  const n = xs.length;
  if (n === 0) return statNo("NO_ANSWERS", "No values are recorded yet, so there is no average to show.");
  if (n < 2) return statNo("TOO_FEW_FOR_SPREAD", "At least two values are needed to say how uncertain an average is.");
  const mean = xs.reduce((a, b) => a + b, 0) / n;
  const variance = xs.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1);
  const half = tQuantile(1 - (1 - level) / 2, n - 1) * Math.sqrt(variance / n);
  return stat({
    value: mean,
    interval: { low: mean - half, high: mean + half, level },
    n,
    method: "Student t interval",
    illustrative: n < ILLUSTRATIVE_BELOW,
  });
}
