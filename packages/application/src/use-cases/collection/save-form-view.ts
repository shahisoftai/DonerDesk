import { DomainError, MAX_VIEWS_PER_PERSON, canChangeView, viewProblems, type FormView, type Result } from "@donordesk/domain";
import type { SaveFormViewInput } from "@donordesk/contracts";
import type { AuthenticatedContext } from "../../context.js";
import type { IAuditLogger, IClock, IIdGenerator } from "../../ports/core.js";
import type { ICollectionFormRepository } from "../../ports/collection.js";
import type { IFormViews } from "../../ports/form-views.js";
import { can, fail, loadForm, ok } from "./assessment-common.js";
import { mayReadViews } from "./form-views.js";

/** Makes or changes a view. A shared one needs the right to change the project. Saving a view never changes who sees what. */
export class SaveFormViewHandler {
  constructor(private readonly ids: IIdGenerator, private readonly forms: Pick<ICollectionFormRepository, "findById">, private readonly views: IFormViews, private readonly audit: IAuditLogger, private readonly clock: IClock) {}

  async handle(ctx: AuthenticatedContext, formId: string, input: SaveFormViewInput): Promise<Result<FormView, DomainError>> {
    if (!mayReadViews(ctx)) return fail(DomainError.forbidden("You cannot see collected records"));
    const form = await loadForm(this.forms, formId, ctx.tenant.tenantId);
    if (!form.ok) return form;
    const mayShare = can(ctx, "project.edit");
    if (input.shared && !mayShare) return fail(DomainError.forbidden("Only someone who can change the project shares a view"));
    const problems = viewProblems(input.name, input.config, new Set(form.value.definition.fields.map((f) => f.key)));
    if (problems.length > 0) return fail(DomainError.validation(problems[0]!));
    const all = await this.views.listByForm(ctx.tenant.tenantId, formId);
    if (!all.ok) return all;
    const existing = input.id ? all.value.find((v) => v.id === input.id) : undefined;
    if (input.id && !existing) return fail(DomainError.notFound("View", input.id));
    if (existing && !canChangeView(existing, ctx.tenant.userId, mayShare)) return fail(DomainError.notFound("View", input.id!));
    if (!existing && all.value.filter((v) => v.ownerId === ctx.tenant.userId).length >= MAX_VIEWS_PER_PERSON) return fail(DomainError.validation(`You can keep ${MAX_VIEWS_PER_PERSON} views on a form.`));
    const view: FormView = { id: existing?.id ?? this.ids.generate(), formId, ownerId: existing?.ownerId ?? ctx.tenant.userId, name: input.name.trim(), shared: input.shared, config: input.config, updatedAt: this.clock.now().toISOString() };
    const saved = await this.views.save(ctx.tenant.tenantId, view);
    if (!saved.ok) return saved;
    await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "collection.view.saved", entityType: "collection_form", entityId: formId, projectId: form.value.projectId, systemNote: view.shared ? "shared view" : "personal view" });
    return ok(view);
  }
}
