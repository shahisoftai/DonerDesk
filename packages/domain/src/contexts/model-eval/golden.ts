import { proportionEstimate, type Estimate, type StatResult } from "../statistics/index.js";

/**
 * Golden questions (Phase 70.8): questions whose right behaviour is known, run against a real model, with the result recorded. A case says what should
 * happen: an answer that states certain figures, or an honest "the records do not say". The run says how often each held, with how much certainty.
 */
export type Expectation = "ANSWER" | "NOT_FOUND";
export interface GoldenCase { id: string; question: string; expect: Expectation; /** Figures or words an answer must contain (checked after the model's own grounding check). */ mustContain?: string[]; /** Words an answer must not contain. */ mustNotContain?: string[] }
export type RunStatus = "ANSWERED" | "PARTLY" | "NOT_FOUND" | "ERROR";
export interface GoldenRun { caseId: string; status: RunStatus; answer: string; /** Sentences the grounding check dropped. */ dropped: number }
export type GoldenVerdict = "PASS" | "FAIL" | "ERROR";
export interface CaseVerdict { caseId: string; verdict: GoldenVerdict; reason: string }

const has = (answer: string, needle: string) => answer.toLowerCase().includes(needle.toLowerCase());

export function judge(c: GoldenCase, r: GoldenRun | undefined): CaseVerdict {
  if (!r) return { caseId: c.id, verdict: "ERROR", reason: "The question was not run." };
  if (r.status === "ERROR") return { caseId: c.id, verdict: "ERROR", reason: "The service returned an error." };
  if (c.expect === "NOT_FOUND") return r.status === "NOT_FOUND" ? { caseId: c.id, verdict: "PASS", reason: "It said the records do not answer." } : { caseId: c.id, verdict: "FAIL", reason: "It answered a question the records cannot answer." };
  if (r.status === "NOT_FOUND") return { caseId: c.id, verdict: "FAIL", reason: "It said the records do not answer, but they do." };
  const missing = (c.mustContain ?? []).filter((n) => !has(r.answer, n));
  if (missing.length) return { caseId: c.id, verdict: "FAIL", reason: `The answer lacks: ${missing.join(", ")}.` };
  const forbidden = (c.mustNotContain ?? []).filter((n) => has(r.answer, n));
  if (forbidden.length) return { caseId: c.id, verdict: "FAIL", reason: `The answer contains: ${forbidden.join(", ")}.` };
  return { caseId: c.id, verdict: "PASS", reason: r.dropped > 0 ? `Correct, after ${r.dropped} sentence(s) were removed by the grounding check.` : "Correct." };
}

export interface GoldenSummary { cases: number; verdicts: CaseVerdict[]; passRate: StatResult<Estimate>; errors: number; answeredWhenItShouldNot: number; notFoundWhenItShouldAnswer: number; droppedSentences: number }

/** Errors are counted apart and left out of the pass rate: a service failure says nothing about the model's behaviour. */
export function summariseGolden(cases: ReadonlyArray<GoldenCase>, runs: ReadonlyArray<GoldenRun>): GoldenSummary {
  const by = new Map(runs.map((r) => [r.caseId, r]));
  const verdicts = cases.map((c) => judge(c, by.get(c.id)));
  const scored = verdicts.filter((v) => v.verdict !== "ERROR");
  const kind = (id: string) => cases.find((c) => c.id === id)!.expect;
  return {
    cases: cases.length, verdicts,
    passRate: proportionEstimate(scored.filter((v) => v.verdict === "PASS").length, scored.length),
    errors: verdicts.length - scored.length,
    answeredWhenItShouldNot: verdicts.filter((v) => v.verdict === "FAIL" && kind(v.caseId) === "NOT_FOUND").length,
    notFoundWhenItShouldAnswer: verdicts.filter((v) => v.verdict === "FAIL" && kind(v.caseId) === "ANSWER" && by.get(v.caseId)?.status === "NOT_FOUND").length,
    droppedSentences: runs.reduce((a, r) => a + r.dropped, 0),
  };
}
