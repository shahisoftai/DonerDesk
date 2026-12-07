/** Shared honesty limits for every estimate in this context. */
export const DEFAULT_LEVEL = 0.95;
/** Below this many answers an interval is shown but marked illustrative (the screen says so on every figure). */
export const ILLUSTRATIVE_BELOW = 30;

export interface Interval { low: number; high: number; level: number }

/** An estimate always carries what it was computed from, so a figure is never shown without its method. */
export interface Estimate {
  value: number;
  interval: Interval;
  n: number;
  method: string;
  illustrative: boolean;
}

export type StatProblem =
  | { code: "NO_ANSWERS"; message: string }
  | { code: "BAD_COUNT"; message: string }
  | { code: "BAD_LEVEL"; message: string }
  | { code: "TOO_FEW_FOR_SPREAD"; message: string };

export type StatResult<T> = { ok: true; value: T } | { ok: false; problem: StatProblem };

export const stat = <T>(value: T): StatResult<T> => ({ ok: true, value });
export const statNo = (code: StatProblem["code"], message: string): StatResult<never> => ({ ok: false, problem: { code, message } as StatProblem });

export function levelProblem(level: number): StatProblem | null {
  return level > 0 && level < 1 ? null : { code: "BAD_LEVEL", message: "Choose a confidence level between 0 and 1, such as 0.95." };
}
