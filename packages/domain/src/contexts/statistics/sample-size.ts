import { DEFAULT_LEVEL, levelProblem, stat, statNo, type StatResult } from "./rules.js";
import { twoSidedZ } from "./quantiles.js";

export interface SampleSizeResult {
  /** Whole people or households to reach, after every adjustment. */
  size: number;
  /** The steps that were applied, in plain words, so the plan can be explained to a donor. */
  assumptions: string[];
}

export interface ProportionPlan {
  /** Best guess of the share; 0.5 is the cautious choice when nothing is known. */
  expectedShare?: number;
  /** Half-width of the interval you accept, as a share (0.05 = ±5 points). */
  margin: number;
  level?: number;
  /** Design effect for clustered samples (1 = simple random). */
  designEffect?: number;
  /** Size of the whole group, when it is small enough to matter. */
  population?: number;
  /** Share you expect to answer; the size is raised so enough answers remain. */
  responseRate?: number;
}

/** How many people to ask to estimate a share within a stated margin. */
export function sampleSizeForProportion(plan: ProportionPlan): StatResult<SampleSizeResult> {
  const level = plan.level ?? DEFAULT_LEVEL;
  const bad = levelProblem(level);
  if (bad) return { ok: false, problem: bad };
  const p = plan.expectedShare ?? 0.5;
  if (!(p > 0 && p < 1)) return statNo("BAD_COUNT", "The expected share must be between 0 and 1, exclusive.");
  if (!(plan.margin > 0 && plan.margin < 1)) return statNo("BAD_COUNT", "The margin must be a share between 0 and 1, such as 0.05.");
  const deff = plan.designEffect ?? 1;
  const rr = plan.responseRate ?? 1;
  if (!(deff >= 1)) return statNo("BAD_COUNT", "The design effect cannot be below 1.");
  if (!(rr > 0 && rr <= 1)) return statNo("BAD_COUNT", "The response rate must be above 0 and at most 1.");
  const z = twoSidedZ(level);
  const assumptions = [`${Math.round(level * 100)} % confidence`, `expected share ${Math.round(p * 100)} %`, `margin ±${(plan.margin * 100).toFixed(1)} points`];
  let n = (z * z * p * (1 - p)) / (plan.margin * plan.margin);
  if (plan.population !== undefined) {
    if (!(plan.population >= 1)) return statNo("BAD_COUNT", "The population must be at least 1.");
    n = n / (1 + (n - 1) / plan.population);
    assumptions.push(`finite population of ${plan.population}`);
  }
  if (deff > 1) { n *= deff; assumptions.push(`design effect ${deff}`); }
  if (rr < 1) { n /= rr; assumptions.push(`${Math.round(rr * 100)} % expected to answer`); }
  let size = Math.ceil(n);
  if (plan.population !== undefined) size = Math.min(size, Math.ceil(plan.population));
  return stat({ size, assumptions });
}

/** How many values to measure to estimate an average within a stated margin, given the spread seen before. */
export function sampleSizeForMean(plan: { standardDeviation: number; margin: number; level?: number; designEffect?: number; responseRate?: number }): StatResult<SampleSizeResult> {
  const level = plan.level ?? DEFAULT_LEVEL;
  const bad = levelProblem(level);
  if (bad) return { ok: false, problem: bad };
  if (!(plan.standardDeviation > 0) || !(plan.margin > 0)) return statNo("BAD_COUNT", "The spread and the margin must both be above 0.");
  const deff = plan.designEffect ?? 1;
  const rr = plan.responseRate ?? 1;
  if (!(deff >= 1) || !(rr > 0 && rr <= 1)) return statNo("BAD_COUNT", "Check the design effect (at least 1) and the response rate (above 0, at most 1).");
  const z = twoSidedZ(level);
  const n = ((z * plan.standardDeviation) / plan.margin) ** 2 * deff / rr;
  return stat({ size: Math.ceil(n), assumptions: [`${Math.round(level * 100)} % confidence`, `spread ${plan.standardDeviation}`, `margin ±${plan.margin}`] });
}
