import { DomainError, findDuplicates, mergedNote, planFormMerge, validateSubmission, type Result } from "@donordesk/domain";
import type { FindFormDuplicatesInput, MergeFormRecordsInput } from "@donordesk/contracts";
import type { AuthenticatedContext } from "../../context.js";
import type { IAuditLogger, IClock } from "../../ports/core.js";
import type { ICollectionFormRepository, ICollectionRecordRepository, StoredCollectionRecord } from "../../ports/collection.js";
import type { IMemberParameters } from "../../ports/member-parameters.js";
import { can, fail, loadForm, ok } from "./assessment-common.js";
import { fieldGateOf, recordsSeenBy } from "./form-record-gate.js";
import { parametersOf } from "./member-parameters.js";

export interface DuplicateGroupDto {
  key: string;
  records: Array<{ id: string; status: string; submittedOn: string; answers: Record<string, unknown> }>;
}

const LIVE = (r: StoredCollectionRecord) => r.status !== "REJECTED";

/**
 * "Find duplicates" on a form (Phase 74.3b): groups of live records whose answers to the chosen questions agree after folding case,
 * accents and spacing. Read only; nothing is merged by the scan. A person sees only the records and questions their role may see, and
 * may not use a question they cannot see to look for matches.
 */
export class FindFormDuplicatesHandler {
  constructor(private readonly forms: ICollectionFormRepository, private readonly records: ICollectionRecordRepository, private readonly memberParameters?: IMemberParameters) {}

  async handle(ctx: AuthenticatedContext, formId: string, input: FindFormDuplicatesInput): Promise<Result<DuplicateGroupDto[], DomainError>> {
    if (!can(ctx, "indicator.verify")) return fail(DomainError.forbidden("You cannot look for duplicate records"));
    const form = await loadForm(this.forms, formId, ctx.tenant.tenantId);
    if (!form.ok) return form;
    const def = form.value.definition;
    const fields = input.fields ?? def.noRepeats?.[0]?.fields ?? [];
    if (fields.length === 0) return fail(DomainError.validation("Choose the questions that tell two records apart."));
    const known = new Set(def.fields.map((f) => f.key));
    if (fields.some((k) => !known.has(k))) return fail(DomainError.validation("One of the questions is not on the form."));
    const gate = fieldGateOf(ctx, def);
    if (fields.some((k) => !gate.visible(k))) return fail(DomainError.forbidden("A question you chose is not visible to your role."));
    const listed = await this.records.listByForm(formId, ctx.tenant.tenantId);
    if (!listed.ok) return listed;
    const seen = recordsSeenBy(ctx, def, listed.value.filter(LIVE), "SEE", await parametersOf(this.memberParameters, ctx, form.value.projectId));
    const byId = new Map(seen.map((r) => [r.id, r]));
    const groups = findDuplicates(seen.map((r) => ({ id: r.id, values: r.answers, createdAt: r.createdAt })), fields);
    return ok(groups.map((g) => ({ key: g.key, records: g.entries.map((e) => { const r = byId.get(e.id)!; return { id: r.id, status: r.status, submittedOn: r.submittedOn, answers: { ...r.answers } }; }) })));
  }
}

/**
 * Merge duplicate records into one primary (Phase 74.3b). The person chooses the primary and, where records disagree, whose answer to
 * keep; the primary's answers are replaced by the merged ones (checked against the form like any submission), and every other record is
 * set aside with a note naming the primary. Nothing is deleted, files stay with the form, and counts read the primary once. A person
 * whose role hides any question cannot merge (they could not see what is being combined).
 */
export class MergeFormRecordsHandler {
  constructor(private readonly forms: ICollectionFormRepository, private readonly records: ICollectionRecordRepository, private readonly audit: IAuditLogger, private readonly clock: IClock, private readonly memberParameters?: IMemberParameters) {}

  async handle(ctx: AuthenticatedContext, formId: string, input: MergeFormRecordsInput): Promise<Result<{ primaryId: string; merged: number; filled: string[]; replaced: string[]; unresolved: string[] }, DomainError>> {
    if (!can(ctx, "indicator.verify")) return fail(DomainError.forbidden("You cannot merge records"));
    const form = await loadForm(this.forms, formId, ctx.tenant.tenantId);
    if (!form.ok) return form;
    const def = form.value.definition;
    if (fieldGateOf(ctx, def).hidden.size > 0) return fail(DomainError.forbidden("Some questions are hidden from your role, so you cannot merge these records."));
    const ids = [...new Set([input.primaryId, ...input.mergeIds])];
    if (ids.length < 2 || input.mergeIds.includes(input.primaryId)) return fail(DomainError.validation("Choose a primary record and at least one other record to merge into it."));
    const loaded: StoredCollectionRecord[] = [];
    for (const id of ids) {
      const r = await this.records.findById(id, ctx.tenant.tenantId);
      if (!r.ok) return r;
      if (!r.value || r.value.formId !== formId) return fail(DomainError.notFound("Record", id));
      if (!LIVE(r.value)) return fail(DomainError.conflict("A record that was rejected or merged cannot be merged again."));
      loaded.push(r.value);
    }
    const params = await parametersOf(this.memberParameters, ctx, form.value.projectId);
    if (recordsSeenBy(ctx, def, loaded, "SEE", params).length !== loaded.length) return fail(DomainError.notFound("Record", input.primaryId));
    const primary = loaded.find((r) => r.id === input.primaryId)!;
    const others = loaded.filter((r) => r.id !== input.primaryId);
    const plan = planFormMerge({ id: primary.id, answers: primary.answers }, others.map((r) => ({ id: r.id, answers: r.answers })), input.choices ?? {});
    const checked = validateSubmission(def, plan.values, { how: primary.how ?? {} });
    if (checked.problems.length > 0) return fail(DomainError.validation(`The merged record would not be valid: ${checked.problems[0]!.message}`, { problems: checked.problems }));
    const now = this.clock.now();
    const written = await this.records.update({ ...primary, answers: checked.values });
    if (!written.ok) return written;
    for (const o of others) {
      const set = await this.records.update({ ...o, status: "REJECTED", reviewNote: mergedNote(primary.id), reviewedById: ctx.tenant.userId, reviewedAt: now });
      if (!set.ok) return set;
    }
    await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "collection.record.merged", entityType: "collection_record", entityId: primary.id, projectId: form.value.projectId, systemNote: `${others.length} record(s) merged; ${plan.filled.length} filled, ${plan.replaced.length} replaced, ${plan.unresolved.length} left as the primary had them` });
    return ok({ primaryId: primary.id, merged: others.length, filled: plan.filled, replaced: plan.replaced, unresolved: plan.unresolved });
  }
}
