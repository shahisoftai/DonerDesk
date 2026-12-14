import { DomainError, describeRecordHistory, type RecordAuditEvent, type RecordHistoryEntry, type Result } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { ICollectionFormRepository, ICollectionRecordRepository } from "../../ports/collection.js";
import type { IUserRepository } from "../../ports/identity.js";
import type { IMemberParameters } from "../../ports/member-parameters.js";
import type { IAuditRepository } from "../../ports/support.js";
import { can, fail, loadForm, ok } from "./assessment-common.js";
import { recordsSeenBy } from "./form-record-gate.js";
import { parametersOf } from "./member-parameters.js";

/** Who did what to one form record, and when (Phase 74.3c). Read from the audit trail; a record the person may not see is "not found". */
export class GetFormRecordHistoryHandler {
  constructor(
    private readonly forms: Pick<ICollectionFormRepository, "findById">,
    private readonly records: Pick<ICollectionRecordRepository, "findById">,
    private readonly audit: Pick<IAuditRepository, "listByTenant">,
    private readonly users: Pick<IUserRepository, "findById">,
    private readonly memberParameters?: IMemberParameters,
  ) {}

  async handle(ctx: AuthenticatedContext, recordId: string): Promise<Result<{ entries: RecordHistoryEntry[] }, DomainError>> {
    if (!can(ctx, "indicator.update") && !can(ctx, "indicator.verify")) return fail(DomainError.forbidden("You cannot see collected records"));
    const found = await this.records.findById(recordId, ctx.tenant.tenantId);
    if (!found.ok) return found;
    if (!found.value) return fail(DomainError.notFound("Record", recordId));
    const form = await loadForm(this.forms, found.value.formId, ctx.tenant.tenantId);
    if (!form.ok) return form;
    if (recordsSeenBy(ctx, form.value.definition, [found.value], "SEE", await parametersOf(this.memberParameters, ctx, form.value.projectId)).length === 0) return fail(DomainError.notFound("Record", recordId));
    const events = await this.audit.listByTenant(ctx.tenant.tenantId, { entityType: "collection_record", entityId: recordId, limit: 200 });
    if (!events.ok) return events;
    const names = new Map<string, string>();
    for (const id of new Set(events.value.map((e) => e.actorId).filter((a) => a && !a.startsWith("link:")))) {
      const user = await this.users.findById(id, ctx.tenant.tenantId);
      if (user.ok && user.value) names.set(id, user.value.name);
    }
    const audited: RecordAuditEvent[] = events.value.map((e) => ({ eventType: e.eventType, actorId: e.actorId, actorName: names.get(e.actorId), at: e.createdAt }));
    return ok({ entries: describeRecordHistory(audited) });
  }
}
