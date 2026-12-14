import { DomainError, formAutomationProblems, type FormAutomation, type Result } from "@donordesk/domain";
import type { SetFormAutomationsInput } from "@donordesk/contracts";
import type { AuthenticatedContext } from "../../context.js";
import type { IAuditLogger, IClock } from "../../ports/core.js";
import type { ICollectionFormRepository } from "../../ports/collection.js";
import { can, fail, loadForm, ok } from "./assessment-common.js";

/** Sets a form's "when … then tell someone" rules (Phase 74.3d): the whole list replaces the old one; each is checked; audited with a count. */
export class SetFormAutomationsHandler {
  constructor(private readonly forms: ICollectionFormRepository, private readonly audit: IAuditLogger, private readonly clock: IClock) {}

  async handle(ctx: AuthenticatedContext, formId: string, input: SetFormAutomationsInput): Promise<Result<{ rules: number; active: number }, DomainError>> {
    if (!can(ctx, "project.edit")) return fail(DomainError.forbidden("You cannot set rules on a form"));
    const found = await loadForm(this.forms, formId, ctx.tenant.tenantId);
    if (!found.ok) return found;
    const ids = new Set<string>();
    const rules = input.rules as FormAutomation[];
    for (const r of rules) {
      if (ids.has(r.id)) return fail(DomainError.validation("Two rules share an id."));
      ids.add(r.id);
      const problems = formAutomationProblems(r, found.value.definition);
      if (problems.length > 0) return fail(DomainError.validation(problems[0]!));
    }
    const { automations: _drop, ...rest } = found.value.definition;
    const saved = await this.forms.update({ ...found.value, definition: { ...rest, ...(rules.length ? { automations: rules } : {}) }, updatedAt: this.clock.now() });
    if (!saved.ok) return saved;
    await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "collection.form.automations_set", entityType: "collection_form", entityId: formId, projectId: found.value.projectId, systemNote: `${rules.length} rule(s), ${rules.filter((r) => r.active).length} on` });
    return ok({ rules: rules.length, active: rules.filter((r) => r.active).length });
  }
}
