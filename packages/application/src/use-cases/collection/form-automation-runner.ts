import { FORM_TRIGGER_EVENTS, NOTIFY_ROLE_PREFIX, dueByDate, fillTemplate, planRun, quotableQuestions, type Automation, type EntryEvent, type FormAutomation } from "@donordesk/domain";
import type { TenantId } from "@donordesk/domain";
import type { Result } from "@donordesk/domain";
import type { IAuditLogger, IClock } from "../../ports/core.js";
import type { ICollectionFormRepository, ICollectionRecordRepository, StoredCollectionForm, StoredCollectionRecord } from "../../ports/collection.js";
import type { IPersonNotifier } from "../../ports/reminders.js";
import type { IAuditRepository } from "../../ports/support.js";
import type { IProjectRoster } from "../../ports/tasks.js";

/** The one question the runner asks the store beyond a single form: which published forms have rules (for the daily date run). */
export interface IFormAutomationSource { formsWithAutomations(tenantId: TenantId): Promise<Result<StoredCollectionForm[]>> }

export const FORM_AUTOMATION_RAN = "collection.automation.ran";

/**
 * Runs a form's "when … then tell someone" rules (Phase 74.3d). It is called from the audit trail (a record sent or reviewed is already
 * audited at every path that does it, so none can forget) and from the daily run for date rules. It only tells people: in-app, and by
 * email when their own setting allows. A message quotes only answers no role is kept from seeing; a failure to tell never fails the
 * change that set the rule off, and every run is noted in the audit trail with the rule's name and a count, never an answer.
 */
export class FormAutomationRunner {
  constructor(
    private readonly forms: Pick<ICollectionFormRepository, "findById">,
    private readonly source: IFormAutomationSource,
    private readonly records: Pick<ICollectionRecordRepository, "findById" | "listByForm">,
    private readonly notifier: IPersonNotifier | null,
    private readonly roster: IProjectRoster,
    private readonly audit: IAuditLogger,
    private readonly auditReader: Pick<IAuditRepository, "listByTenant">,
    private readonly clock: IClock,
  ) {}

  /** After an audited record event. Never throws. */
  async onAuditEvent(tenantId: TenantId, eventType: string, recordId: string): Promise<void> {
    const kind = FORM_TRIGGER_EVENTS[eventType];
    if (!kind) return;
    try {
      const record = await this.records.findById(recordId, tenantId);
      if (!record.ok || !record.value) return;
      const form = await this.forms.findById(record.value.formId, tenantId);
      if (!form.ok || !form.value || form.value.status !== "PUBLISHED") return;
      for (const a of (form.value.definition.automations ?? []).filter((x) => x.active)) {
        const event: EntryEvent = { kind, before: kind === "CHANGED" ? record.value.answers : null, after: record.value.answers };
        await this.run(tenantId, form.value, a, record.value, event, undefined);
      }
    } catch { /* telling someone never fails the change */ }
  }

  /** Date rules, once per record per rule per day; called by the hourly run for one organisation. */
  async runDate(tenantId: TenantId, today: string): Promise<{ ran: number }> {
    let ran = 0;
    const found = await this.source.formsWithAutomations(tenantId);
    if (!found.ok) return { ran };
    for (const form of found.value.filter((f) => f.status === "PUBLISHED")) {
      const rules = (form.definition.automations ?? []).filter((a) => a.active && a.trigger.kind === "DATE_APPROACHES");
      if (rules.length === 0) continue;
      const listed = await this.records.listByForm(form.id, tenantId);
      if (!listed.ok) continue;
      const live = listed.value.filter((r) => r.status !== "REJECTED");
      const byId = new Map(live.map((r) => [r.id, r]));
      for (const a of rules) {
        for (const due of dueByDate({ ...a, listId: form.id } as Automation, live.map((r) => ({ id: r.id, values: r.answers })), today)) {
          if (await this.alreadyRan(tenantId, due.id, a.id, today)) continue;
          const record = byId.get(due.id)!;
          await this.run(tenantId, form, a, record, { kind: "CHANGED", before: record.answers, after: record.answers }, today);
          ran += 1;
        }
      }
    }
    return { ran };
  }

  private async alreadyRan(tenantId: TenantId, recordId: string, automationId: string, today: string): Promise<boolean> {
    const prior = await this.auditReader.listByTenant(tenantId, { entityType: "collection_record", entityId: recordId, eventType: FORM_AUTOMATION_RAN, limit: 200 });
    return prior.ok && prior.value.some((e) => (e.systemNote ?? "").startsWith(`${automationId}:${today}`));
  }

  private async run(tenantId: TenantId, form: StoredCollectionForm, a: FormAutomation, record: StoredCollectionRecord, event: EntryEvent, today: string | undefined): Promise<void> {
    const labels = Object.fromEntries(form.definition.fields.map((f) => [f.key, f.label]));
    // Conditions see the whole record; the words that go out quote only answers no role is kept from seeing.
    // A date rule is set off by the day, not by an event: the engine reads it as a change on the record that day.
    const rule = today ? { ...a, trigger: { ...a.trigger, kind: "ENTRY_CHANGED" as const } } : a;
    const planned = planRun({ ...rule, listId: form.id } as Automation, event, labels);
    if (planned.length === 0) return;
    const quotable = quotableQuestions(form.definition);
    const visible = Object.fromEntries(Object.entries(record.answers).filter(([k]) => quotable.has(k)));
    let told = 0;
    for (const p of planned) {
      if (p.action.kind !== "NOTIFY") continue;
      const message = fillTemplate(p.action.message, visible, labels);
      for (const to of await this.recipients(tenantId, form.projectId, p.action.to, record)) {
        await this.notifier?.send({ tenantId, recipientId: to, type: "ASSIGNMENT", title: form.name, message, relatedEntityType: "collection_record", relatedEntityId: record.id, urgent: false });
        told += 1;
      }
    }
    await this.audit.record({ tenantId, actorId: "system", eventType: FORM_AUTOMATION_RAN, entityType: "collection_record", entityId: record.id, projectId: form.projectId, systemNote: `${a.id}:${today ?? this.clock.now().toISOString().slice(0, 10)} ${a.name}: told ${told}` });
  }

  private async recipients(tenantId: TenantId, projectId: string, to: string, record: StoredCollectionRecord): Promise<string[]> {
    if (to === "ENTRY_CREATOR") return record.submittedById && !record.submittedById.startsWith("link:") ? [record.submittedById] : [];
    if (to.startsWith(NOTIFY_ROLE_PREFIX)) {
      const role = to.slice(NOTIFY_ROLE_PREFIX.length);
      const members = await this.roster.activeMembers(projectId, tenantId);
      return members.ok ? [...new Set(members.value.filter((m) => m.role === role).map((m) => m.userId))] : [];
    }
    return [to];
  }
}
