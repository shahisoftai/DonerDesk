import { DomainError, buildAssessmentDocument, scoreNeedsHiddenQuestion, computeScore, type Result } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { AssessmentImages, IAssessmentFiles, ICollectionFileRepository, ICollectionFormRepository, ICollectionRecordRepository } from "../../ports/collection.js";
import type { IStorage } from "../../ports/infrastructure.js";
import type { IPlaceRepository } from "../../ports/places.js";
import { can, fail, loadForm, ok } from "./assessment-common.js";
import { recordsSeenBy, fieldGateOf, definitionSeenBy } from "./form-record-gate.js";
import { parametersOf } from "./member-parameters.js";
import type { IMemberParameters } from "../../ports/member-parameters.js";

export type AssessmentFileFormat = "PDF" | "DOCX" | "XLSX";
/** Arabic, Urdu, Pashto and Persian script: the PDF engine cannot shape it, so those go out as Word or Excel. */
const COMPLEX_SCRIPT = /[؀-ۿݐ-ݿ]/;

/** A completed assessment as a file in the form's own layout, from the stored answers (nothing is recomputed from the browser). */
export class ExportAssessmentHandler {
  constructor(private readonly forms: Pick<ICollectionFormRepository, "findById">, private readonly records: Pick<ICollectionRecordRepository, "findById">, private readonly places: Pick<IPlaceRepository, "findById">, private readonly files: IAssessmentFiles, private readonly uploads?: Pick<ICollectionFileRepository, "findById">, private readonly storage?: Pick<IStorage, "read">, private readonly memberParameters?: IMemberParameters) {}

  async handle(ctx: AuthenticatedContext, recordId: string, format: AssessmentFileFormat, language?: string): Promise<Result<{ fileName: string; contentType: string; bytes: Buffer }, DomainError>> {
    if (!can(ctx, "indicator.update") && !can(ctx, "indicator.verify")) return fail(DomainError.forbidden("You cannot see collected records"));
    const found = await this.records.findById(recordId, ctx.tenant.tenantId);
    if (!found.ok) return found;
    if (!found.value) return fail(DomainError.notFound("Record", recordId));
    const record = found.value;
    const form = await loadForm(this.forms, record.formId, ctx.tenant.tenantId);
    if (!form.ok) return form;
    if (recordsSeenBy(ctx, form.value.definition, [record], "EXPORT", await parametersOf(this.memberParameters, ctx, form.value.projectId)).length === 0) return fail(DomainError.notFound("Record", recordId));
    const { localizeForm, isRtlLanguage } = await import("@donordesk/domain");
    // The file shows only the questions this person may view; a score built from a hidden one is left out (Phase 74.1).
    const seen = recordsSeenBy(ctx, form.value.definition, [record], "EXPORT")[0]!;
    const hiddenScore = form.value.definition.score ? scoreNeedsHiddenQuestion(form.value.definition.score, fieldGateOf(ctx, form.value.definition)) : false;
    const def = localizeForm(definitionSeenBy(ctx, form.value.definition), language);
    const place = record.placeId ? await this.places.findById(record.placeId, ctx.tenant.tenantId) : undefined;
    const score = form.value.definition.score && !hiddenScore ? computeScore(form.value.definition.score, seen.answers) : undefined;
    const doc = buildAssessmentDocument(def, form.value.name, seen.answers, record.how ?? {}, score, { ...(place?.ok && place.value ? { facility: place.value.name } : {}), visitedOn: record.submittedOn });
    const text = JSON.stringify({ ...doc, attachments: undefined });
    if (format === "PDF" && COMPLEX_SCRIPT.test(text)) return fail(DomainError.validation("This assessment is written in a right-to-left script that a PDF cannot show correctly. Download it as Word or Excel instead."));
    const base = `${form.value.name}${doc.facility ? ` - ${doc.facility}` : ""}`.replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-").slice(0, 80) || "assessment";
    if (format === "PDF") return ok({ fileName: `${base}.pdf`, contentType: "application/pdf", bytes: await this.files.pdf(doc, await this.pictures(doc, ctx.tenant.tenantId, record.formId)) });
    if (format === "DOCX") return ok({ fileName: `${base}.docx`, contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", bytes: await this.files.docx(doc, { rtl: isRtlLanguage(language), images: await this.pictures(doc, ctx.tenant.tenantId, record.formId) }) });
    return ok({ fileName: `${base}.xlsx`, contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", bytes: await this.files.xlsx(doc) });
  }

  /**
   * The pictures this record names, read from the form's own uploads: a file id that was not uploaded to this form, or cannot be read, is
   * left out (the file then says "File attached" as before) and never fails the download.
   */
  private async pictures(doc: { attachments: Array<{ fileId: string }> }, tenantId: Parameters<ICollectionFileRepository["findById"]>[1], formId: string): Promise<AssessmentImages> {
    const out = new Map<string, { bytes: Buffer; contentType: string }>();
    if (!this.uploads || !this.storage) return out;
    for (const id of new Set(doc.attachments.map((a) => a.fileId))) {
      try {
        const found = await this.uploads.findById(id, tenantId);
        if (!found.ok || !found.value || found.value.formId !== formId || !/^image\//.test(found.value.contentType)) continue;
        out.set(id, { bytes: await this.storage.read(found.value.storageKey), contentType: found.value.contentType });
      } catch { /* an unreadable picture is left out */ }
    }
    return out;
  }
}
