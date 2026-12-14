import { DomainError, findFormRepeats, type RepeatGroup, type Result } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { ICollectionFormRepository, ICollectionRecordRepository } from "../../ports/collection.js";
import { can, fail, ok } from "./assessment-common.js";

/** Lists records that already share the answers a "no repeats" rule forbids (never deletes or changes anything). */
export class CheckFormRepeatsHandler {
  constructor(private readonly forms: ICollectionFormRepository, private readonly records: Pick<ICollectionRecordRepository, "listByForm">) {}

  async handle(ctx: AuthenticatedContext, formId: string): Promise<Result<{ checked: number; groups: RepeatGroup[] }, DomainError>> {
    if (!can(ctx, "project.edit")) return fail(DomainError.forbidden("You cannot design forms"));
    const form = await this.forms.findById(formId, ctx.tenant.tenantId);
    if (!form.ok) return form;
    if (!form.value) return fail(DomainError.notFound("Form", formId));
    const all = await this.records.listByForm(formId, ctx.tenant.tenantId);
    if (!all.ok) return all;
    return ok({ checked: all.value.length, groups: findFormRepeats(form.value.definition, all.value) });
  }
}
