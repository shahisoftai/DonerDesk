import { noticeFor, isSensitiveCategory, type CaseEvent, type FeedbackCase, type TenantId } from "@donordesk/domain";
import type { IPersonNotifier } from "../ports/reminders.js";
import type { IFeedbackAudience } from "./feedback-audience.js";

type CaseFacts = Pick<FeedbackCase, "category" | "receivedOn">;

/** Tells people about a case. Never fails the change that caused it, and never repeats the case's words (see `noticeFor`). */
export class FeedbackNotifier {
  constructor(private readonly audience: IFeedbackAudience, private readonly notifier: IPersonNotifier) {}

  private async tell(tenantId: TenantId, to: string[], event: CaseEvent, c: CaseFacts, caseId: string, dueOn?: string | null): Promise<number> {
    const n = noticeFor(event, c, dueOn);
    await Promise.all(to.map((recipientId) => this.notifier.send({ tenantId, recipientId, type: event === "ASSIGNED" ? "ASSIGNMENT" : "DEADLINE_REMINDER", title: n.title, message: n.message, relatedEntityType: "feedback_case", relatedEntityId: caseId, urgent: n.urgent })));
    return to.length;
  }

  /** A case was given to someone: they are told unless they gave it to themselves. */
  async assigned(tenantId: TenantId, c: CaseFacts, caseId: string, handlerId: string, byId: string, dueOn?: string | null): Promise<void> {
    if (handlerId !== byId) await this.tell(tenantId, [handlerId], "ASSIGNED", c, caseId, dueOn);
  }

  /** A sensitive case was recorded: only people named for sensitive cases are told, and not the person who recorded it. */
  async recorded(tenantId: TenantId, projectId: string, c: CaseFacts, caseId: string, byId?: string): Promise<void> {
    if (!isSensitiveCategory(c.category)) return;
    await this.tell(tenantId, await this.audience.recipients(tenantId, projectId, "feedback.sensitive", byId), "SENSITIVE_RECORDED", c, caseId);
  }

  /** A time limit is near or passed: the person it was given to, else everyone who may handle it (a sensitive case: those named for it). */
  async reminder(tenantId: TenantId, projectId: string, c: CaseFacts & { handlerId: string | null }, caseId: string, event: CaseEvent, dueOn: string): Promise<number> {
    const permission = isSensitiveCategory(c.category) ? "feedback.sensitive" : "feedback.handle";
    const to = c.handlerId ? [c.handlerId] : await this.audience.recipients(tenantId, projectId, permission);
    return this.tell(tenantId, to, event, c, caseId, dueOn);
  }
}
