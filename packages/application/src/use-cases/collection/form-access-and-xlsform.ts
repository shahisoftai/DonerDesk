import { DomainError, accessRuleProblems, fieldAccessProblems, readXlsForm, validateFormDefinition, type AccessRule, type FieldAccessRule, type FormField, type Result, type XlsFormProposal } from "@donordesk/domain";
import type { SetFormAccessInput } from "@donordesk/contracts";
import type { AuthenticatedContext } from "../../context.js";
import type { IAuditLogger, IClock } from "../../ports/core.js";
import type { ICollectionFormRepository, IWorkbookSheets } from "../../ports/collection.js";
import { can, fail, ok } from "./assessment-common.js";

export const MAX_XLSFORM_BYTES = 5 * 1024 * 1024;

/**
 * Who sees which records of a form (Phase 73.5). Stored with the form but changed on its own, so it can be set after the form is
 * published. It limits viewing and exporting records; it never changes what the totals add up (they count every accepted record).
 */
export class SetFormAccessHandler {
  constructor(private readonly forms: ICollectionFormRepository, private readonly audit: IAuditLogger, private readonly clock: IClock) {}

  async handle(ctx: AuthenticatedContext, formId: string, input: SetFormAccessInput): Promise<Result<{ rules: number }, DomainError>> {
    if (!can(ctx, "project.edit")) return fail(DomainError.forbidden("You cannot change who sees a form's records"));
    const found = await this.forms.findById(formId, ctx.tenant.tenantId);
    if (!found.ok) return found;
    if (!found.value) return fail(DomainError.notFound("Form", formId));
    const keys = new Set(found.value.definition.fields.map((f) => f.key));
    const rules = input.rules as AccessRule[];
    const ids = new Set<string>();
    for (const r of rules) {
      if (ids.has(r.id)) return fail(DomainError.validation("Two rules share an id."));
      ids.add(r.id);
      const problems = accessRuleProblems(r, keys);
      if (problems.length > 0) return fail(DomainError.validation(problems[0]!));
    }
    // Which questions a role may see or change (Phase 74.1): sent as a whole when present, kept as it is when absent.
    const fieldRules = input.fieldRules as FieldAccessRule[] | undefined;
    if (fieldRules) {
      const problems = fieldAccessProblems(fieldRules, found.value.definition.fields);
      if (problems.length > 0) return fail(DomainError.validation(problems[0]!));
    }
    const { access: _drop, fieldAccess: _dropFields, ...rest } = found.value.definition;
    const nextFieldRules = fieldRules ?? found.value.definition.fieldAccess ?? [];
    const saved = await this.forms.update({ ...found.value, definition: { ...rest, ...(rules.length ? { access: rules } : {}), ...(nextFieldRules.length ? { fieldAccess: nextFieldRules } : {}) }, updatedAt: this.clock.now() });
    if (!saved.ok) return saved;
    await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "collection.form.access_set", entityType: "collection_form", entityId: formId, projectId: found.value.projectId });
    return ok({ rules: rules.length + (fieldRules?.length ?? found.value.definition.fieldAccess?.length ?? 0) });
  }
}

/**
 * "Start from an XLSForm" (Phase 73.4): reads the survey and choices sheets into a proposal. It saves nothing; the person edits the
 * proposal and saves through the ordinary form-save handler. What cannot be read is returned with its row.
 */
export class ProposeFormFromXlsFormHandler {
  constructor(private readonly sheets: IWorkbookSheets) {}

  async handle(ctx: AuthenticatedContext, file: { bytes: Buffer }): Promise<Result<XlsFormProposal & { problems: string[] }, DomainError>> {
    if (!can(ctx, "project.edit")) return fail(DomainError.forbidden("You cannot design forms"));
    if (file.bytes.length === 0) return fail(DomainError.validation("That file is empty."));
    if (file.bytes.length > MAX_XLSFORM_BYTES) return fail(DomainError.validation("That file is larger than 5 MB."));
    let sheets: Record<string, Array<Record<string, string>>>;
    try { sheets = await this.sheets.read(file.bytes); } catch { return fail(DomainError.validation("That file could not be read as a spreadsheet.")); }
    const find = (name: string) => Object.entries(sheets).find(([k]) => k.trim().toLowerCase() === name)?.[1];
    const survey = find("survey");
    if (!survey || survey.length === 0) return fail(DomainError.validation("This does not look like an XLSForm: there is no \"survey\" sheet with questions."));
    const proposal = readXlsForm(survey, find("choices") ?? []);
    if (proposal.fields.length === 0) return fail(DomainError.validation("No questions could be read from the survey sheet."));
    const problems = validateFormDefinition({ fields: proposal.fields as FormField[] }).map((p) => (p.field ? `${p.field}: ${p.message}` : p.message));
    return ok({ ...proposal, problems });
  }
}
