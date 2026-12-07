/**
 * Every call the MEAL screens make, as one allow-list (Phase 70). A screen names an operation and the project; this table says which API
 * route that is. Nothing else can be reached through it, so a screen can never be turned into an open proxy.
 */
export type MealMethod = "GET" | "POST" | "PUT" | "DELETE";
interface Op { method: MealMethod; path: (p: string, ids: Record<string, string>) => string }
const P = (p: string) => `/v1/projects/${encodeURIComponent(p)}`;
const id = (ids: Record<string, string>, k: string) => encodeURIComponent(ids[k] ?? "");

export const MEAL_OPS = {
  "feedback.list": { method: "GET", path: (p) => `${P(p)}/feedback` },
  "feedback.log": { method: "POST", path: (p) => `${P(p)}/feedback` },
  "feedback.trends": { method: "GET", path: (p) => `${P(p)}/feedback/trends` },
  "feedback.move": { method: "POST", path: (p, i) => `${P(p)}/feedback/${id(i, "caseId")}/move` },
  "feedback.links": { method: "GET", path: (p) => `${P(p)}/feedback-links` },
  "feedback.link.create": { method: "POST", path: (p) => `${P(p)}/feedback-links` },
  "feedback.link.revoke": { method: "DELETE", path: (p, i) => `${P(p)}/feedback-links/${id(i, "linkId")}` },
  "evaluation.list": { method: "GET", path: (p) => `${P(p)}/evaluations` },
  "evaluation.save": { method: "POST", path: (p) => `${P(p)}/evaluations` },
  "evaluation.update": { method: "PUT", path: (p, i) => `${P(p)}/evaluations/${id(i, "evaluationId")}` },
  "evaluation.status": { method: "POST", path: (p, i) => `${P(p)}/evaluations/${id(i, "evaluationId")}/status` },
  "evaluation.recommend": { method: "POST", path: (p, i) => `${P(p)}/evaluations/${id(i, "evaluationId")}/recommendations` },
  "evaluation.respond": { method: "POST", path: (p, i) => `${P(p)}/evaluations/${id(i, "evaluationId")}/recommendations/${id(i, "recId")}/respond` },
  "evaluation.moveRec": { method: "POST", path: (p, i) => `${P(p)}/evaluations/${id(i, "evaluationId")}/recommendations/${id(i, "recId")}/move` },
  "learning.list": { method: "GET", path: (p) => `${P(p)}/learning` },
  "learning.add": { method: "POST", path: (p) => `${P(p)}/learning` },
  "qual.codebook": { method: "GET", path: (p) => `${P(p)}/qualitative/codebook` },
  "qual.codebook.save": { method: "PUT", path: (p) => `${P(p)}/qualitative/codebook` },
  "qual.sources": { method: "GET", path: (p) => `${P(p)}/qualitative/sources` },
  "qual.source.add": { method: "POST", path: (p) => `${P(p)}/qualitative/sources` },
  "qual.source": { method: "GET", path: (p, i) => `${P(p)}/qualitative/sources/${id(i, "sourceId")}` },
  "qual.code": { method: "POST", path: (p, i) => `${P(p)}/qualitative/sources/${id(i, "sourceId")}/codings` },
  "qual.uncode": { method: "DELETE", path: (p, i) => `${P(p)}/qualitative/sources/${id(i, "sourceId")}/codings/${id(i, "codingId")}` },
  "qual.dismiss": { method: "POST", path: (p, i) => `${P(p)}/qualitative/sources/${id(i, "sourceId")}/dismissals` },
  "qual.restore": { method: "DELETE", path: (p, i) => `${P(p)}/qualitative/sources/${id(i, "sourceId")}/dismissals` },
  "qual.ai": { method: "POST", path: (p, i) => `${P(p)}/qualitative/sources/${id(i, "sourceId")}/ai-suggestions` },
  "qual.themes": { method: "GET", path: (p) => `${P(p)}/qualitative/themes` },
  "quality.list": { method: "GET", path: (p) => `${P(p)}/quality` },
  "quality.create": { method: "POST", path: (p) => `${P(p)}/quality` },
  "quality.get": { method: "GET", path: (p, i) => `${P(p)}/quality/${id(i, "cycleId")}` },
  "quality.advance": { method: "POST", path: (p, i) => `${P(p)}/quality/${id(i, "cycleId")}/advance` },
  "quality.observe": { method: "PUT", path: (p, i) => `${P(p)}/quality/${id(i, "cycleId")}/observations/${id(i, "observationId")}` },
  "quality.action.add": { method: "POST", path: (p, i) => `${P(p)}/quality/${id(i, "cycleId")}/actions` },
  "quality.action.update": { method: "PUT", path: (p, i) => `${P(p)}/quality/${id(i, "cycleId")}/actions/${id(i, "actionId")}` },
  "cohort.list": { method: "GET", path: (p) => `${P(p)}/cohorts` },
  "cohort.save": { method: "POST", path: (p) => `${P(p)}/cohorts` },
  "cohort.get": { method: "GET", path: (p, i) => `${P(p)}/cohorts/${id(i, "cohortId")}` },
  "cohort.protect": { method: "PUT", path: (p, i) => `${P(p)}/cohorts/${id(i, "cohortId")}/protection` },
  "cohort.erase": { method: "POST", path: (p, i) => `${P(p)}/cohorts/${id(i, "cohortId")}/erase` },
  "cohort.enrol": { method: "POST", path: (p, i) => `${P(p)}/cohorts/${id(i, "cohortId")}/people` },
  "cohort.visit": { method: "POST", path: (p, i) => `${P(p)}/cohort-people/${id(i, "personId")}/visits` },
  "cohort.exit": { method: "POST", path: (p, i) => `${P(p)}/cohort-people/${id(i, "personId")}/exit` },
  "standards.mappings": { method: "GET", path: (p) => `${P(p)}/indicator-mappings` },
  "standards.mappings.set": { method: "PUT", path: (p, i) => `${P(p)}/indicators/${id(i, "indicatorId")}/mappings` },
  "standards.cost": { method: "GET", path: (p, i) => `${P(p)}/indicators/${id(i, "indicatorId")}/cost-per-result` },
} as const satisfies Record<string, Op>;
export type MealOp = keyof typeof MEAL_OPS;
export const isMealOp = (v: unknown): v is MealOp => typeof v === "string" && Object.hasOwn(MEAL_OPS, v);
export const mealPath = (op: MealOp, projectId: string, ids: Record<string, string> = {}) => (MEAL_OPS[op] as Op).path(projectId, ids);
export const mealMethod = (op: MealOp): MealMethod => (MEAL_OPS[op] as Op).method;
