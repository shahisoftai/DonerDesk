import type { PlainDate } from "../workplan/plain-date.js";
import type { CriterionKey, EvalTypeKey } from "./criteria.js";

export const EVAL_STATUSES = ["PLANNED", "IN_PROGRESS", "REPORTED", "CLOSED"] as const;
export type EvalStatus = (typeof EVAL_STATUSES)[number];
export const REC_STATES = ["OPEN", "IN_PROGRESS", "DONE", "DROPPED"] as const;
export type RecState = (typeof REC_STATES)[number];
export type ResponseDecision = "ACCEPTED" | "PARTLY" | "REJECTED";

export interface EvalQuestion { id: string; text: string; criterion: CriterionKey | null }
export interface ManagementResponse { decision: ResponseDecision; reason: string; respondedOn: PlainDate; respondedById: string }
export interface Recommendation {
  id: string; text: string; criterion: CriterionKey | null; ownerId: string | null; dueOn: PlainDate | null;
  state: RecState; response: ManagementResponse | null;
}
export interface Evaluation {
  id: string; projectId: string; type: EvalTypeKey; title: string; status: EvalStatus;
  purpose: string; evaluator: string; startOn: PlainDate | null; endOn: PlainDate | null; reportOn: PlainDate | null;
  questions: EvalQuestion[]; recommendations: Recommendation[];
}
export const MAX_QUESTIONS = 30;
export const MAX_RECOMMENDATIONS = 60;
