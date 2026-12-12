import { DomainError, canAct, entryLabel, narrowChoices, readClauses, type Result } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { EntryHistoryRow, EntryQuery, StoredEntry } from "../../ports/records.js";
import type { EntryWriteInput, RecordWritePath } from "./record-write-path.js";
import { actorOf, fail, loadList, ok, rulesOf, type EntryDeps } from "./records-shared.js";

/** Adds or changes an entry through the one write path. */
export class SaveEntryHandler {
  constructor(private readonly deps: Pick<EntryDeps, "lists" | "rules">, private readonly path: RecordWritePath) {}
  async handle(ctx: AuthenticatedContext, listId: string, input: EntryWriteInput): Promise<Result<StoredEntry, DomainError>> {
    const list = await loadList(this.deps, ctx, listId);
    return list.ok ? this.path.write(ctx, list.value, input) : list;
  }
}

export interface EntryView { entry: StoredEntry; label: string; linked: Array<{ listId: string; listName: string; path: string; count: number }> }

/** One entry with its label and the entries that point at it ("12 visits"). */
export class GetEntryHandler {
  constructor(private readonly deps: Pick<EntryDeps, "lists" | "entries" | "rules">) {}
  async handle(ctx: AuthenticatedContext, entryId: string): Promise<Result<EntryView, DomainError>> {
    const found = await this.deps.entries.findById(ctx.tenant.tenantId, entryId);
    if (!found.ok) return found;
    if (!found.value) return fail(DomainError.notFound("Entry", entryId));
    const list = await loadList(this.deps, ctx, found.value.listId);
    if (!list.ok) return list;
    const rules = await rulesOf(this.deps, ctx, list.value.id);
    if (!rules.ok) return rules;
    if (!canAct(rules.value, actorOf(ctx), "SEE", { createdById: found.value.createdById, values: found.value.values })) return fail(DomainError.notFound("Entry", entryId));
    const counts = await this.deps.entries.linkedCounts(ctx.tenant.tenantId, entryId);
    if (!counts.ok) return counts;
    const names = new Map<string, string>();
    for (const c of counts.value) if (!names.has(c.listId)) { const l = await this.deps.lists.findById(ctx.tenant.tenantId, c.listId); names.set(c.listId, l.ok && l.value ? l.value.name : "List"); }
    return ok({ entry: found.value, label: entryLabel(list.value, found.value), linked: counts.value.map((c) => ({ ...c, listName: names.get(c.listId) ?? "List" })) });
  }
}

export class ListEntriesHandler {
  constructor(private readonly deps: Pick<EntryDeps, "lists" | "entries" | "rules">) {}
  async handle(ctx: AuthenticatedContext, listId: string, q: Partial<EntryQuery> & { restrictOp?: "SEE" | "EXPORT" }): Promise<Result<{ entries: Array<StoredEntry & { label: string }>; total: number }, DomainError>> {
    const list = await loadList(this.deps, ctx, listId);
    if (!list.ok) return list;
    const rules = await rulesOf(this.deps, ctx, listId);
    if (!rules.ok) return rules;
    const restrict = readClauses(rules.value, actorOf(ctx), q.restrictOp ?? "SEE");
    if (restrict && restrict.length === 0) return ok({ entries: [], total: 0 });
    const res = await this.deps.entries.query(ctx.tenant.tenantId, listId, { limit: Math.min(q.limit ?? 50, 200), offset: Math.max(q.offset ?? 0, 0), search: q.search, state: q.state ?? "LIVE", where: q.where, restrict: restrict ?? undefined });
    return res.ok ? ok({ total: res.value.total, entries: res.value.entries.map((e) => ({ ...e, label: entryLabel(list.value, e) })) }) : res;
  }
}

/**
 * The choices a "choose from a list" question offers: live entries of its list, narrowed by an earlier answer, searched by words.
 * Retired entries are never offered (an answer that already holds one keeps it).
 */
export class SearchChoicesHandler {
  constructor(private readonly deps: Pick<EntryDeps, "lists" | "entries" | "rules">) {}
  async handle(ctx: AuthenticatedContext, input: { listId: string; field: string; search?: string; answers?: Record<string, unknown> }): Promise<Result<Array<{ id: string; label: string }>, DomainError>> {
    const asking = await loadList(this.deps, ctx, input.listId);
    if (!asking.ok) return asking;
    const field = asking.value.definition.fields.find((f) => f.key === input.field);
    if (!field?.list) return fail(DomainError.validation("That question does not choose from a list."));
    const target = await loadList(this.deps, ctx, field.list);
    if (!target.ok) return target;
    const rules = await rulesOf(this.deps, ctx, field.list);
    if (!rules.ok) return rules;
    const restrict = readClauses(rules.value, actorOf(ctx));
    if (restrict && restrict.length === 0) return ok([]);
    const res = await this.deps.entries.query(ctx.tenant.tenantId, field.list, { limit: 50, offset: 0, search: input.search, state: "LIVE", restrict: restrict ?? undefined });
    if (!res.ok) return res;
    return ok(narrowChoices(field, input.answers ?? {}, res.value.entries).map((e) => ({ id: e.id, label: entryLabel(target.value, e) })));
  }
}

/**
 * Retires or restores an entry through the write path: it leaves pickers and counts but keeps its history and every link to it.
 * Removing outright is never offered while anything points at it (ActivityInfo lets an owner break links; we do not).
 */
export class RetireEntryHandler {
  constructor(private readonly deps: Pick<EntryDeps, "lists" | "entries" | "rules">, private readonly path: RecordWritePath) {}
  async handle(ctx: AuthenticatedContext, entryId: string, retire: boolean): Promise<Result<StoredEntry, DomainError>> {
    const found = await this.deps.entries.findById(ctx.tenant.tenantId, entryId);
    if (!found.ok) return found;
    if (!found.value) return fail(DomainError.notFound("Entry", entryId));
    const list = await loadList(this.deps, ctx, found.value.listId);
    return list.ok ? this.path.setRetired(ctx, list.value, found.value, retire) : list;
  }
}

export class GetEntryHistoryHandler {
  constructor(private readonly deps: Pick<EntryDeps, "lists" | "entries" | "history" | "rules">) {}
  async handle(ctx: AuthenticatedContext, entryId: string): Promise<Result<EntryHistoryRow[], DomainError>> {
    const found = await this.deps.entries.findById(ctx.tenant.tenantId, entryId);
    if (!found.ok) return found;
    if (!found.value) return fail(DomainError.notFound("Entry", entryId));
    const list = await loadList(this.deps, ctx, found.value.listId);
    if (!list.ok) return list;
    const rules = await rulesOf(this.deps, ctx, list.value.id);
    if (!rules.ok) return rules;
    if (!canAct(rules.value, actorOf(ctx), "SEE", { createdById: found.value.createdById, values: found.value.values })) return fail(DomainError.notFound("Entry", entryId));
    return this.deps.history.forEntry(ctx.tenant.tenantId, entryId);
  }
}
