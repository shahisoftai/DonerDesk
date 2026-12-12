import { DomainError, checkEntryReviewMove, historyCsv, valuesAtVersion, type EntryReviewMove, type Result } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { StoredEntry } from "../../ports/records.js";
import type { RecordWritePath } from "./record-write-path.js";
import { can, fail, loadList, ok, type EntryDeps } from "./records-shared.js";

type Deps = Pick<EntryDeps, "lists" | "entries" | "history" | "rules">;

async function load(deps: Deps, ctx: AuthenticatedContext, entryId: string) {
  const found = await deps.entries.findById(ctx.tenant.tenantId, entryId);
  if (!found.ok) return found;
  if (!found.value) return fail<never>(DomainError.notFound("Entry", entryId));
  const list = await loadList(deps, ctx, found.value.listId);
  return list.ok ? ok({ entry: found.value, list: list.value }) : list;
}

/** Hands in, approves, sends back or reopens an entry of a list with review. The moves are a table; any later change returns an approved entry to draft. */
export class MoveReviewHandler {
  constructor(private readonly deps: Deps, private readonly path: RecordWritePath) {}
  async handle(ctx: AuthenticatedContext, entryId: string, move: EntryReviewMove, reason?: string): Promise<Result<StoredEntry, DomainError>> {
    if (!can(ctx, "list.enter")) return fail(DomainError.forbidden("You cannot change entries"));
    const l = await load(this.deps, ctx, entryId);
    if (!l.ok) return l;
    if (!l.value.list.review || !l.value.entry.reviewState) return fail(DomainError.validation("This list is not reviewed."));
    const verdict = checkEntryReviewMove(l.value.entry.reviewState, move, can(ctx, "list.review"), reason);
    if (!verdict.ok) return fail(DomainError.validation(verdict.why));
    return this.path.setReview(ctx, l.value.list, l.value.entry, verdict.to, reason);
  }
}

/** Puts an older version's answers back as a new version (nothing is rewritten). */
export class RestoreVersionHandler {
  constructor(private readonly deps: Deps, private readonly path: RecordWritePath) {}
  async handle(ctx: AuthenticatedContext, entryId: string, version: number): Promise<Result<StoredEntry, DomainError>> {
    const l = await load(this.deps, ctx, entryId);
    if (!l.ok) return l;
    const history = await this.deps.history.forEntry(ctx.tenant.tenantId, entryId);
    if (!history.ok) return history;
    if (version < 1 || version >= l.value.entry.version || !history.value.some((h) => h.version === version)) return fail(DomainError.validation("Choose an earlier version of this entry."));
    const answers = valuesAtVersion(l.value.entry.values, history.value, version);
    return this.path.write(ctx, l.value.list, { entryId, answers, expectedVersion: l.value.entry.version, via: "CHANGE", note: `Went back to version ${version}`, skipGuards: false });
  }
}

/** The history of one entry as a file an auditor can open. */
export class ExportHistoryHandler {
  constructor(private readonly deps: Deps) {}
  async handle(ctx: AuthenticatedContext, entryId: string): Promise<Result<string, DomainError>> {
    if (!can(ctx, "audit.view") && !can(ctx, "list.design")) return fail(DomainError.forbidden("You cannot download the history"));
    const l = await load(this.deps, ctx, entryId);
    if (!l.ok) return l;
    const history = await this.deps.history.forEntry(ctx.tenant.tenantId, entryId);
    return history.ok ? ok(historyCsv(history.value)) : history;
  }
}
