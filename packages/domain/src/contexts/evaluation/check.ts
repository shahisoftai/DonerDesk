import { isPlainDate, type PlainDate } from "../workplan/plain-date.js";
import { isCriterionKey, isEvalTypeKey } from "./criteria.js";
import type { Evaluation, EvalQuestion } from "./model.js";
import { MAX_QUESTIONS } from "./model.js";

export interface EvaluationInput {
  type: string; title: string; purpose?: string; evaluator?: string; startOn?: string | null; endOn?: string | null; reportOn?: string | null;
  questions?: Array<{ id?: string; text: string; criterion?: string | null }>;
}
export type EvalProblem = { code: string; message: string };
export type EvalCheck = { ok: true; value: Pick<Evaluation, "type" | "title" | "purpose" | "evaluator" | "startOn" | "endOn" | "reportOn"> & { questions: Array<{ id?: string; text: string; criterion: EvalQuestion["criterion"] }> } } | { ok: false; problem: EvalProblem };
const no = (code: string, message: string): EvalCheck => ({ ok: false, problem: { code, message } });
const day = (v: string | null | undefined): PlainDate | null | "BAD" => (v ? (isPlainDate(v) ? v : "BAD") : null);

/** The cleaned evaluation plan, or the one thing to fix. Dates must run in order when both are given. */
export function checkEvaluation(i: EvaluationInput): EvalCheck {
  if (!isEvalTypeKey(i.type)) return no("TYPE_UNKNOWN", "Choose what kind of evaluation this is.");
  const title = (i.title ?? "").replace(/\s+/g, " ").trim();
  if (!title) return no("TITLE_EMPTY", "Give the evaluation a name.");
  if (title.length > 160) return no("TITLE_TOO_LONG", "Keep the name to 160 characters.");
  const [startOn, endOn, reportOn] = [day(i.startOn), day(i.endOn), day(i.reportOn)];
  if (startOn === "BAD" || endOn === "BAD" || reportOn === "BAD") return no("DATE_INVALID", "A date is not a real day.");
  if (startOn && endOn && endOn < startOn) return no("DATES_OUT_OF_ORDER", "The end cannot be before the start.");
  if (endOn && reportOn && reportOn < endOn) return no("DATES_OUT_OF_ORDER", "The report cannot be due before the work ends.");
  const qs = i.questions ?? [];
  if (qs.length > MAX_QUESTIONS) return no("TOO_MANY_QUESTIONS", `Keep to ${MAX_QUESTIONS} questions; a good evaluation asks few.`);
  const questions: Array<{ id?: string; text: string; criterion: EvalQuestion["criterion"] }> = [];
  for (const q of qs) {
    const text = q.text.replace(/\s+/g, " ").trim();
    if (!text) return no("QUESTION_EMPTY", "A question is empty. Write it or remove it.");
    if (q.criterion && !isCriterionKey(q.criterion)) return no("CRITERION_UNKNOWN", "A question names a criterion that is not in the list.");
    questions.push({ ...(q.id ? { id: q.id } : {}), text, criterion: (q.criterion as EvalQuestion["criterion"]) ?? null });
  }
  return { ok: true, value: { type: i.type, title, purpose: (i.purpose ?? "").trim(), evaluator: (i.evaluator ?? "").trim(), startOn, endOn, reportOn, questions } };
}
