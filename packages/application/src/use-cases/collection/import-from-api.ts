import { DomainError, findItems, flattenItem, itemsToSheet, matchApiColumns, MAX_API_COLUMNS, type Result } from "@donordesk/domain";
import type { ImportFromApiInput } from "@donordesk/contracts";
import type { AuthenticatedContext } from "../../context.js";
import type { ICollectionFormRepository } from "../../ports/collection.js";
import type { IConnectorFetch } from "../../ports/datasets.js";
import type { ImportCollectionRecordsHandler, RecordImportPreview } from "./collection-handlers.js";
import { can, fail, loadForm, ok } from "./assessment-common.js";

export interface ApiImportResult extends RecordImportPreview {
  /** Every column the other system sent, which question each one filled, and what was left over. */
  columns: string[];
  matched: Array<{ question: string; column: string }>;
  unused: string[];
  missingRequired: string[];
}

/**
 * "Bring records in from another system" (Phase 74.10). One https GET (public addresses only, no redirects, size and time limits), the JSON
 * read into the form's own record sheet, and then the ordinary record-sheet import: the form's rules, "no repeats" and closed periods
 * apply, one bad row stops the whole import, and a repeat of the same answer stores once. The address and credentials are used for this
 * request only: nothing is saved, nothing is run on a timer, and a key is never written to the audit trail or sent back.
 */
export class ImportFromApiHandler {
  constructor(private readonly forms: Pick<ICollectionFormRepository, "findById">, private readonly fetcher: IConnectorFetch, private readonly importer: Pick<ImportCollectionRecordsHandler, "handle">) {}

  async handle(ctx: AuthenticatedContext, formId: string, input: ImportFromApiInput): Promise<Result<ApiImportResult, DomainError>> {
    if (!can(ctx, "project.edit")) return fail(DomainError.forbidden("You cannot bring in records from another system"));
    const form = await loadForm(this.forms, formId, ctx.tenant.tenantId);
    if (!form.ok) return form;
    const headers: Record<string, string> = { accept: "application/json" };
    if (input.auth.kind === "BEARER") headers.authorization = `Bearer ${input.auth.token ?? ""}`;
    if (input.auth.kind === "BASIC") headers.authorization = `Basic ${Buffer.from(`${input.auth.user ?? ""}:${input.auth.password ?? ""}`).toString("base64")}`;
    const got = await this.fetcher.getJson(input.url, headers);
    if (!got.ok) return fail(DomainError.validation(got.error.message));
    const found = findItems(got.value, input.path);
    if ("problem" in found) return fail(DomainError.validation(found.problem));
    const flat = found.items.map((i) => flattenItem(i));
    const columns = [...new Set(flat.flatMap((r) => Object.keys(r)))].slice(0, MAX_API_COLUMNS);
    const match = matchApiColumns(form.value.definition, columns, input.mapping ?? {});
    if (Object.keys(match.map).length === 0) return fail(DomainError.validation(`No column of the other system matches a question of this form. It sent: ${columns.slice(0, 12).join(", ")}${columns.length > 12 ? "…" : ""}. Say which column fills which question.`));
    const text = itemsToSheet(form.value.definition, flat, match.map);
    const imported = await this.importer.handle(ctx, formId, { text, apply: input.apply });
    const fields = new Map(form.value.definition.fields.map((f) => [f.key, f.label]));
    const extra = { columns, matched: Object.entries(match.map).map(([key, column]) => ({ question: fields.get(key) ?? key, column })), unused: match.unused, missingRequired: match.missingRequired };
    if (imported.ok) return ok({ ...imported.value, ...extra });
    // A refusal that carries the preview (a bad row) still shows the person what matched.
    return fail(imported.error);
  }
}
