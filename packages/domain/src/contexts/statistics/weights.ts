import { stat, statNo, type StatResult } from "./rules.js";

export interface Weighted { value: number | null | undefined; weight: number }

/** Kish's effective sample size: how many equally weighted answers the weighted ones are worth. */
export function effectiveSampleSize(weights: ReadonlyArray<number>): number {
  const sum = weights.reduce((a, b) => a + b, 0);
  const sumSq = weights.reduce((a, b) => a + b * b, 0);
  return sumSq === 0 ? 0 : (sum * sum) / sumSq;
}

export interface WeightedMean { value: number; used: number; effectiveN: number }

/** A weighted mean. A missing value is left out (never 0); a non-positive weight is refused rather than silently dropped. */
export function weightedMean(rows: ReadonlyArray<Weighted>): StatResult<WeightedMean> {
  if (rows.some((r) => !(r.weight > 0) || !Number.isFinite(r.weight))) return statNo("BAD_COUNT", "Every weight must be a number above 0.");
  const present = rows.filter((r): r is { value: number; weight: number } => typeof r.value === "number" && Number.isFinite(r.value));
  if (present.length === 0) return statNo("NO_ANSWERS", "No values are recorded yet, so there is no average to show.");
  const w = present.reduce((a, r) => a + r.weight, 0);
  return stat({ value: present.reduce((a, r) => a + r.value * r.weight, 0) / w, used: present.length, effectiveN: effectiveSampleSize(present.map((r) => r.weight)) });
}
