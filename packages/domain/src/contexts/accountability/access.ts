import { isSensitiveCategory } from "./categories.js";
import type { FeedbackCase } from "./case-model.js";

/** What the domain needs to know about the person asking; the application builds it from the role's permissions. */
export interface CaseActor { userId: string; canHandle: boolean; canSeeSensitive: boolean }

/**
 * Who may open a case. A case about conduct, abuse or fraud is opened only by people named for sensitive cases or by the person it was
 * assigned to; to anyone else it does not exist. Others see ordinary cases they handle, or ones they logged themselves.
 */
export function canReadCase(actor: CaseActor, c: Pick<FeedbackCase, "category" | "handlerId" | "loggedById">): boolean {
  if (isSensitiveCategory(c.category)) return actor.canSeeSensitive || (actor.canHandle && c.handlerId === actor.userId);
  return actor.canHandle || c.loggedById === actor.userId;
}

/** Whether the person may assign a sensitive case to this handler: only to someone who may read sensitive cases. */
export function canAssignTo(c: Pick<FeedbackCase, "category">, handler: { canSeeSensitive: boolean; canHandle: boolean }): boolean {
  return handler.canHandle && (!isSensitiveCategory(c.category) || handler.canSeeSensitive);
}

export function visibleCases<T extends Pick<FeedbackCase, "category" | "handlerId" | "loggedById">>(actor: CaseActor, cases: ReadonlyArray<T>): T[] {
  return cases.filter((c) => canReadCase(actor, c));
}
