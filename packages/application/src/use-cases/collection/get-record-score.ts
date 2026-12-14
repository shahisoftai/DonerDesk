import { DomainError, computeScore, scoreNeedsHiddenQuestion, type Result, type ScoreResult } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { ICollectionFormRepository, ICollectionRecordRepository } from "../../ports/collection.js";
import { can, fail, loadForm, ok } from "./assessment-common.js";
import { recordsSeenBy, fieldGateOf } from "./form-record-gate.js";
import { parametersOf } from "./member-parameters.js";
import type { IMemberParameters } from "../../ports/member-parameters.js";

/** The score of a record, worked out now from its stored answers and the form's rules (so a corrected rule is read at once). */
export class GetRecordScoreHandler {
  constructor(private readonly forms: Pick<ICollectionFormRepository, "findById">, private readonly records: Pick<ICollectionRecordRepository, "findById">, private readonly memberParameters?: IMemberParameters) {}

  async handle(ctx: AuthenticatedContext, recordId: string): Promise<Result<ScoreResult, DomainError>> {
    if (!can(ctx, "indicator.update") && !can(ctx, "indicator.verify")) return fail(DomainError.forbidden("You cannot see collected records"));
    const found = await this.records.findById(recordId, ctx.tenant.tenantId);
    if (!found.ok) return found;
    if (!found.value) return fail(DomainError.notFound("Record", recordId));
    const form = await loadForm(this.forms, found.value.formId, ctx.tenant.tenantId);
    if (!form.ok) return form;
    if (recordsSeenBy(ctx, form.value.definition, [found.value], "SEE", await parametersOf(this.memberParameters, ctx, form.value.projectId)).length === 0) return fail(DomainError.notFound("Record", recordId));
    if (!form.value.definition.score) return fail(DomainError.validation("This form has no score rules."));
    // A score built from questions this person may not see is not shown (Phase 74.1).
    if (scoreNeedsHiddenQuestion(form.value.definition.score, fieldGateOf(ctx, form.value.definition))) return fail(DomainError.forbidden("This score is built partly from questions your role cannot see."));
    return ok(computeScore(form.value.definition.score, found.value.answers));
  }
}
