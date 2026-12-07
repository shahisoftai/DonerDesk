import { isCriterionKey } from "./criteria.js";
import { isPlainDate, type PlainDate } from "../workplan/plain-date.js";
import { MAX_RECOMMENDATIONS, type Evaluation, type RecState, type Recommendation, type ResponseDecision } from "./model.js";

export type RecResult<T> = { ok: true; value: T } | { ok: false; reason: string };
const fail = (reason: string): { ok: false; reason: string } => ({ ok: false, reason });

export function addRecommendation(e: Evaluation, id: string, input: { text: string; criterion?: string | null; ownerId?: string | null; dueOn?: string | null }): RecResult<Evaluation> {
  const text = input.text.replace(/\s+/g, " ").trim();
  if (!text) return fail("Write the recommendation.");
  if (e.recommendations.length >= MAX_RECOMMENDATIONS) return fail(`Keep to ${MAX_RECOMMENDATIONS} recommendations.`);
  if (input.criterion && !isCriterionKey(input.criterion)) return fail("That criterion is not in the list.");
  if (input.dueOn && !isPlainDate(input.dueOn)) return fail("The due day is not a real day.");
  const rec: Recommendation = { id, text, criterion: (input.criterion as Recommendation["criterion"]) ?? null, ownerId: input.ownerId ?? null, dueOn: input.dueOn ?? null, state: "OPEN", response: null };
  return { ok: true, value: { ...e, recommendations: [...e.recommendations, rec] } };
}

/** A management response is the organisation's own answer to a recommendation. Anything short of full acceptance needs the reason. */
export function respondToRecommendation(e: Evaluation, recId: string, input: { decision: ResponseDecision; reason: string }, byId: string, today: PlainDate): RecResult<Evaluation> {
  const rec = e.recommendations.find((r) => r.id === recId);
  if (!rec) return fail("That recommendation is not in this evaluation.");
  const reason = input.reason.replace(/\s+/g, " ").trim();
  if (input.decision !== "ACCEPTED" && reason.length < 10) return fail("Say why it is only partly accepted or not accepted (a short sentence).");
  const state: RecState = input.decision === "REJECTED" ? "DROPPED" : rec.state === "DROPPED" ? "OPEN" : rec.state;
  const next: Recommendation = { ...rec, state, response: { decision: input.decision, reason, respondedOn: today, respondedById: byId } };
  return { ok: true, value: { ...e, recommendations: e.recommendations.map((r) => (r.id === recId ? next : r)) } };
}

/** Moves a recommendation forward. It cannot be marked done before it has a response (the organisation must have answered it first). */
export function moveRecommendation(e: Evaluation, recId: string, to: RecState): RecResult<Evaluation> {
  const rec = e.recommendations.find((r) => r.id === recId);
  if (!rec) return fail("That recommendation is not in this evaluation.");
  if (to === "DONE" && !rec.response) return fail("Record the management response before marking it done.");
  if (to === "DONE" && rec.response?.decision === "REJECTED") return fail("A recommendation that was not accepted cannot be marked done.");
  return { ok: true, value: { ...e, recommendations: e.recommendations.map((r) => (r.id === recId ? { ...r, state: to } : r)) } };
}

export interface FollowUp { total: number; unanswered: number; accepted: number; partly: number; rejected: number; done: number; overdue: number; /** Share of answered ones that were accepted in full; null with no answers (never 0). */ acceptedShare: number | null }
export function followUp(e: Evaluation, today: PlainDate): FollowUp {
  const rs = e.recommendations;
  const answered = rs.filter((r) => r.response);
  const count = (d: ResponseDecision) => answered.filter((r) => r.response!.decision === d).length;
  return {
    total: rs.length, unanswered: rs.length - answered.length,
    accepted: count("ACCEPTED"), partly: count("PARTLY"), rejected: count("REJECTED"),
    done: rs.filter((r) => r.state === "DONE").length,
    overdue: rs.filter((r) => r.dueOn !== null && r.dueOn < today && (r.state === "OPEN" || r.state === "IN_PROGRESS")).length,
    acceptedShare: answered.length === 0 ? null : count("ACCEPTED") / answered.length,
  };
}
