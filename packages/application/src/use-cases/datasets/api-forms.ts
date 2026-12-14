import { DomainError, datasetSourceId, formDatasetId, type Result, type VisualRow } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { ICollectionFormRepository } from "../../ports/collection.js";
import type { DatasetSources } from "./dataset-sources.js";

export interface ApiFormDto { id: string; projectId: string; name: string; columns: Array<{ id: string; label: string; kind: string }> }
export interface ApiFormRecordsDto { form: { id: string; name: string }; columns: Array<{ id: string; label: string; kind: string }>; total: number; rows: Array<Record<string, unknown>>; notes: string[] }

const ok = <T>(value: T): Result<T, DomainError> => ({ ok: true, value });
const fail = <T>(error: DomainError): Result<T, DomainError> => ({ ok: false, error });

/**
 * A form's accepted records for a key that may read them (Phase 74.4). It is the same table a share link may draw: only the columns a
 * dataset keeps (figures, choices, dates, periods: never free text, positions, files, signatures, people or serial numbers), read as an
 * outside guest, and a form that limits who sees which records or questions is not served at all. A gap is null, never 0. The
 * project limit of the key is applied before anything is read.
 */
export class ApiFormsHandler {
  constructor(private readonly forms: Pick<ICollectionFormRepository, "listByProject" | "findById">, private readonly sources: Pick<DatasetSources, "blockData">) {}

  /** The forms of the given projects that a key may read. */
  async list(ctx: AuthenticatedContext, projectIds: readonly string[]): Promise<Result<ApiFormDto[], DomainError>> {
    const out: ApiFormDto[] = [];
    for (const projectId of projectIds) {
      const listed = await this.forms.listByProject(projectId, ctx.tenant.tenantId);
      if (!listed.ok) return listed;
      for (const f of listed.value.filter((x) => x.status !== "DRAFT")) {
        const data = await this.sources.blockData(ctx, datasetSourceId(formDatasetId(f.id)), [], { guest: true });
        if (!data) continue;
        out.push({ id: f.id, projectId: f.projectId, name: f.name, columns: data.source.fields.map((c) => ({ id: c.id, label: c.label, kind: String(c.type) })) });
      }
    }
    return ok(out);
  }

  async records(ctx: AuthenticatedContext, formId: string, keyProjectIds: readonly string[], page: { limit: number; offset: number }): Promise<Result<ApiFormRecordsDto, DomainError>> {
    const found = await this.forms.findById(formId, ctx.tenant.tenantId);
    if (!found.ok) return found;
    // Not found for a form of another project, a draft, or one this key may not read: one answer, so nothing is revealed.
    if (!found.value || found.value.status === "DRAFT" || (keyProjectIds.length > 0 && !keyProjectIds.includes(found.value.projectId))) return fail(DomainError.notFound("Form", formId));
    const data = await this.sources.blockData(ctx, datasetSourceId(formDatasetId(formId)), [], { guest: true });
    if (!data) return fail(DomainError.notFound("Form", formId));
    const rows = (data.rows as ReadonlyArray<VisualRow>).slice(page.offset, page.offset + page.limit).map((r) => ({ ...r.values }));
    return ok({ form: { id: formId, name: found.value.name }, columns: data.source.fields.map((c) => ({ id: c.id, label: c.label, kind: String(c.type) })), total: data.totalRows, rows, notes: data.notes ? [...data.notes] : [] });
  }
}
