import { DomainError, canSeeView, type FormView, type Result } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { IFormViews } from "../../ports/form-views.js";
import { fail, ok } from "./assessment-common.js";
import { mayReadViews } from "./form-views.js";

/** The views a person may use on a form: their own and the shared ones. A view holds no answers, so listing it shows nothing the person cannot already see. */
export class ListFormViewsHandler {
  constructor(private readonly views: IFormViews) {}
  async handle(ctx: AuthenticatedContext, formId: string): Promise<Result<FormView[], DomainError>> {
    if (!mayReadViews(ctx)) return fail(DomainError.forbidden("You cannot see collected records"));
    const all = await this.views.listByForm(ctx.tenant.tenantId, formId);
    if (!all.ok) return all;
    return ok(all.value.filter((v) => canSeeView(v, ctx.tenant.userId)));
  }
}
