import type { Evaluation } from "./model.js";

/** What a terms of reference still lacks. Each row is one thing a commissioner is usually asked for; a gap is named, never silently passed. */
interface TorRule { key: string; need: string; met: (e: Evaluation) => boolean }
export const TOR_RULES: ReadonlyArray<TorRule> = [
  { key: "purpose", need: "Say why the evaluation is being done and who will use it.", met: (e) => e.purpose.trim().length >= 20 },
  { key: "questions", need: "Write at least three evaluation questions.", met: (e) => e.questions.length >= 3 },
  { key: "criteria", need: "Link the questions to the criteria they answer.", met: (e) => e.questions.length > 0 && e.questions.every((q) => q.criterion !== null) },
  { key: "dates", need: "Give the start, end and report days.", met: (e) => !!e.startOn && !!e.endOn && !!e.reportOn },
  { key: "evaluator", need: "Say who will carry it out.", met: (e) => e.evaluator.trim().length > 0 },
];

export interface TorReadiness { ready: boolean; missing: Array<{ key: string; need: string }>; done: number; of: number }
export function torReadiness(e: Evaluation): TorReadiness {
  const missing = TOR_RULES.filter((r) => !r.met(e)).map((r) => ({ key: r.key, need: r.need }));
  return { ready: missing.length === 0, missing, done: TOR_RULES.length - missing.length, of: TOR_RULES.length };
}
