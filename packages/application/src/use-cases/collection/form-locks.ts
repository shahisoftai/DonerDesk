import { DomainError, lockProblems, type EntryLock, type Result } from "@donordesk/domain";
import type { SetFormLocksInput } from "@donordesk/contracts";
import type { AuthenticatedContext } from "../../context.js";
import type { IAuditLogger, IClock } from "../../ports/core.js";
import type { ICollectionFormRepository } from "../../ports/collection.js";
import { can, fail, loadForm, ok } from "./assessment-common.js";

/**
 * Closed periods and closing rules on a form (Phase 74.3a). The whole list is sent and replaces the old one, so a lock turned off or
 * removed is one save. Changing it needs the right to change the project; every change is audited with the number of locks, never the
 * answers. Records already stored are not touched: a lock decides what is added from now on.
 */
export class SetFormLocksHandler {
  constructor(private readonly forms: ICollectionFormRepository, private readonly audit: IAuditLogger, private readonly clock: IClock) {}

  async handle(ctx: AuthenticatedContext, formId: string, input: SetFormLocksInput): Promise<Result<{ locks: number; active: number }, DomainError>> {
    if (!can(ctx, "project.edit")) return fail(DomainError.forbidden("You cannot close periods on a form"));
    const found = await loadForm(this.forms, formId, ctx.tenant.tenantId);
    if (!found.ok) return found;
    const keys = new Set(found.value.definition.fields.map((f) => f.key));
    const ids = new Set<string>();
    for (const l of input.locks) {
      if (ids.has(l.id)) return fail(DomainError.validation("Two closed periods share an id."));
      ids.add(l.id);
      const { id: _i, active: _a, ...rest } = l;
      const problems = lockProblems(rest as Omit<EntryLock, "id" | "active">, keys);
      if (problems.length > 0) return fail(DomainError.validation(problems[0]!));
    }
    const locks = input.locks as EntryLock[];
    const { locks: _drop, ...rest } = found.value.definition;
    const saved = await this.forms.update({ ...found.value, definition: { ...rest, ...(locks.length ? { locks } : {}) }, updatedAt: this.clock.now() });
    if (!saved.ok) return saved;
    await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "collection.form.locks_set", entityType: "collection_form", entityId: formId, projectId: found.value.projectId, systemNote: `${locks.length} lock(s), ${locks.filter((l) => l.active).length} active` });
    return ok({ locks: locks.length, active: locks.filter((l) => l.active).length });
  }
}
