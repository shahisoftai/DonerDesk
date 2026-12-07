import { compareProportions, type Difference, type Group } from "./compare-proportions.js";
import { DEFAULT_LEVEL, type StatProblem } from "./rules.js";

export type RoundVerdict = "CHANGED" | "NOT_DISTINGUISHABLE" | "NOT_COMPARABLE";

export interface RoundComparison {
  verdict: RoundVerdict;
  /** One plain sentence the screen shows; it names the test and the level, never just "significant". */
  sentence: string;
  difference?: Difference;
  problem?: StatProblem;
}

export interface RoundInput { label: string; group: Group; /** Same question, same wording, same group of people. */ comparable: boolean }

/**
 * Baseline versus endline for a share. It says "changed" only when the interval excludes zero, "not distinguishable" otherwise
 * (never "no change"), and refuses when the rounds did not ask the same thing of the same kind of people.
 */
export function compareRounds(baseline: RoundInput, endline: RoundInput, level = DEFAULT_LEVEL): RoundComparison {
  if (!baseline.comparable || !endline.comparable) {
    return { verdict: "NOT_COMPARABLE", sentence: `${baseline.label} and ${endline.label} did not ask the same question of the same kind of people, so they are not compared.` };
  }
  const r = compareProportions(baseline.group, endline.group, level);
  if (!r.ok) return { verdict: "NOT_COMPARABLE", sentence: r.problem.message, problem: r.problem };
  const d = r.value;
  const pct = Math.round(level * 100);
  const points = (d.difference * 100).toFixed(1);
  const changed = d.interval.low > 0 || d.interval.high < 0;
  return {
    verdict: changed ? "CHANGED" : "NOT_DISTINGUISHABLE",
    sentence: changed
      ? `The share moved by ${points} points between ${baseline.label} and ${endline.label} (${pct} % interval ${(d.interval.low * 100).toFixed(1)} to ${(d.interval.high * 100).toFixed(1)}; ${d.method}).`
      : `Between ${baseline.label} and ${endline.label} the share moved by ${points} points, which this sample cannot tell apart from no change (${pct} % interval ${(d.interval.low * 100).toFixed(1)} to ${(d.interval.high * 100).toFixed(1)}; ${d.method}).`,
    difference: d,
  };
}
