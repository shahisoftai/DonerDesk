import { caseClocks, remindersDue, type FeedbackCase, type Result, type TenantId, type DomainError } from "@donordesk/domain";
import type { IClock } from "../../ports/core.js";
import type { IMealRecordReader, IMealRecordWriter } from "../../ports/meal.js";
import type { FeedbackNotifier } from "../../services/feedback-notifier.js";
import { dayOf, ok } from "./common.js";

/**
 * The hourly run (Phase 70): for every open case whose first reply or answer is near or past its limit, tell the right people once. What was sent
 * is written into the case (`reminded`), so a second run the same hour, or the next day, says nothing more about the same step and state.
 */
export class RunFeedbackRemindersHandler {
  constructor(private readonly reader: IMealRecordReader, private readonly writer: IMealRecordWriter, private readonly notifier: FeedbackNotifier, private readonly clock: IClock) {}

  async handle(tenantId: TenantId): Promise<Result<{ checked: number; notified: number; reminders: number }, DomainError>> {
    const listed = await this.reader.listByKind(tenantId, "FEEDBACK");
    if (!listed.ok) return listed;
    const today = dayOf(this.clock.now());
    let notified = 0, reminders = 0;
    for (const rec of listed.value) {
      const c = { ...(rec.doc as unknown as FeedbackCase), id: rec.id, projectId: rec.projectId };
      const sent = new Set(c.reminded ?? []);
      const due = remindersDue(c, today, caseClocks(c, today)).filter((r) => !sent.has(r.key));
      if (due.length === 0) continue;
      let counted = 0;
      for (const r of due) { counted += await this.notifier.reminder(tenantId, rec.projectId, c, rec.id, r.event, r.dueOn); reminders++; sent.add(r.key); }
      notified += counted;
      // Marked after telling: a failure to save means the next run tells again, which is better than silence about an overdue case.
      await this.writer.update({ ...rec, doc: { ...rec.doc, reminded: [...sent] }, updatedAt: rec.updatedAt }, rec.updatedAt);
    }
    return ok({ checked: listed.value.length, notified, reminders });
  }
}
