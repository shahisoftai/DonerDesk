import { DomainError, canChangeView, canSeeView, type Result } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { IFormViews } from "../../ports/form-views.js";
import { can, fail, ok } from "./assessment-common.js";
import { mayReadViews } from "./form-views.js";

export class DeleteFormViewHandler {
  constructor(private readonly views: IFormViews) {}
  async handle(ctx: AuthenticatedContext, formId: string, viewId: string): Promise<Result<void, DomainError>> {
    if (!mayReadViews(ctx)) return fail(DomainError.forbidden("You cannot see collected records"));
    const found = await this.views.findById(ctx.tenant.tenantId, viewId);
    if (!found.ok) return found;
    if (!found.value || found.value.formId !== formId || !canSeeView(found.value, ctx.tenant.userId) || !canChangeView(found.value, ctx.tenant.userId, can(ctx, "project.edit"))) return fail(DomainError.notFound("View", viewId));
    const gone = await this.views.remove(ctx.tenant.tenantId, viewId);
    return gone.ok ? ok(undefined) : gone;
  }
}
