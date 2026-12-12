import { createHash } from "node:crypto";
import { DomainError, mergePlan, repeatKeysOf, type Result } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import { allLiveEntries } from "./bulk-read.js";
import { analyseImport, labelIndex, type ImportAnalysis, type TargetLabels } from "./import-analysis.js";
import type { RecordWritePath } from "./record-write-path.js";
import { can, fail, loadList, ok, type EntryDeps } from "./records-shared.js";

export type ImportSheet = ReadonlyArray<Readonly<Record<string, string>>>;
export const MAX_IMPORT_ROWS = 5000;

type Deps = Pick<EntryDeps, "lists" | "entries" | "rules">;

async function analyse(deps: Deps, ctx: AuthenticatedContext, listId: string, sheet: ImportSheet) {
  if (!can(ctx, "list.enter")) return fail<never>(DomainError.forbidden("You cannot add entries"));
  if (sheet.length === 0) return fail<never>(DomainError.validation("The sheet has no rows."));
  if (sheet.length > MAX_IMPORT_ROWS) return fail<never>(DomainError.validation(`A sheet can have at most ${MAX_IMPORT_ROWS} rows.`));
  const list = await loadList(deps, ctx, listId);
  if (!list.ok) return list;
  const existing = await allLiveEntries(deps, ctx.tenant.tenantId, listId);
  if (!existing.ok) return existing;
  const keys = new Map<string, string>();
  for (const e of existing.value) for (const k of repeatKeysOf(list.value.noRepeats ?? [], e.values)) keys.set(`${k.ruleId}\u0000${k.key}`, e.id);
  const targets = new Map<string, ReadonlyMap<string, string[]>>();
  for (const f of list.value.definition.fields) {
    if (!f.list || targets.has(f.list)) continue;
    const target = await loadList(deps, ctx, f.list);
    const entries = target.ok ? await allLiveEntries(deps, ctx.tenant.tenantId, f.list) : null;
    if (target.ok && entries?.ok) targets.set(f.list, labelIndex(target.value, entries.value));
  }
  return ok({ list: list.value, existing: existing.value, analysis: analyseImport(list.value, sheet, targets as TargetLabels, keys) });
}

/** Reads a sheet and says, row by row, what would happen. Stores nothing. */
export class PreviewImportHandler {
  constructor(private readonly deps: Deps) {}
  async handle(ctx: AuthenticatedContext, listId: string, sheet: ImportSheet): Promise<Result<ImportAnalysis, DomainError>> {
    const a = await analyse(this.deps, ctx, listId, sheet);
    return a.ok ? ok(a.value.analysis) : a;
  }
}

/**
 * Applies a sheet through the one write path. Any bad row blocks the whole sheet and names its row; a duplicate is skipped, or merged into
 * the entry that already has it (never both, never silently). Each new row is stored under an id made from the sheet and its row number,
 * so applying the same sheet twice stores it once.
 */
export class ApplyImportHandler {
  constructor(private readonly deps: Deps, private readonly path: RecordWritePath) {}
  async handle(ctx: AuthenticatedContext, listId: string, sheet: ImportSheet, onDuplicate: "SKIP" | "MERGE"): Promise<Result<{ added: number; merged: number; skipped: number }, DomainError>> {
    const a = await analyse(this.deps, ctx, listId, sheet);
    if (!a.ok) return a;
    const { list, existing, analysis } = a.value;
    if (analysis.counts.problems > 0) {
      const first = analysis.rows.find((r) => r.status === "PROBLEM")!;
      return fail(DomainError.validation(`Nothing was added. Row ${first.row}: ${first.problems[0]} (${analysis.counts.problems} row(s) need fixing).`, { analysis }));
    }
    // The organisation is part of the id: entry ids are unique across the whole database.
    const sheetId = createHash("sha256").update(`${ctx.tenant.tenantId.toString()}\n${listId}\n${JSON.stringify(sheet)}`).digest("hex").slice(0, 16);
    let added = 0, merged = 0, skipped = 0;
    for (const r of analysis.rows) {
      if (r.status === "DUPLICATE") {
        const target = r.duplicateOf ? existing.find((e) => e.id === r.duplicateOf) : undefined;
        if (onDuplicate === "MERGE" && target) {
          const plan = mergePlan(target.values, r.answers);
          if (plan.filled.length) {
            const w = await this.path.write(ctx, list, { entryId: target.id, answers: plan.values, expectedVersion: target.version, via: "IMPORT" });
            if (!w.ok) return fail(w.error);
            merged += 1; continue;
          }
        }
        skipped += 1; continue;
      }
      const w = await this.path.write(ctx, list, { entryId: `imp-${sheetId}-${r.row}`, answers: r.answers, via: "IMPORT" });
      if (!w.ok) return fail(DomainError.validation(`Row ${r.row}: ${w.error.message} ${added} row(s) were added before it; applying the same sheet again continues from here.`));
      added += 1;
    }
    return ok({ added, merged, skipped });
  }
}
