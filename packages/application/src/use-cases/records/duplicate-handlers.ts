import { DomainError, entryLabel, findDuplicates, mergePlan, type Result } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { StoredEntry } from "../../ports/records.js";
import { allLiveEntries } from "./bulk-read.js";
import type { RecordWritePath } from "./record-write-path.js";
import { can, fail, loadList, ok, type EntryDeps } from "./records-shared.js";

type Deps = Pick<EntryDeps, "lists" | "entries" | "rules">;
export interface DuplicateView { key: string; entries: Array<{ id: string; label: string; version: number; createdAt: Date }> }

/** Finds entries that look the same by the questions chosen. Deterministic; changes nothing. */
export class ScanDuplicatesHandler {
  constructor(private readonly deps: Deps) {}
  async handle(ctx: AuthenticatedContext, listId: string, fields: string[]): Promise<Result<DuplicateView[], DomainError>> {
    if (!can(ctx, "list.design")) return fail(DomainError.forbidden("Only someone who designs lists can look for duplicates"));
    const list = await loadList(this.deps, ctx, listId);
    if (!list.ok) return list;
    const keys = new Set(list.value.definition.fields.map((f) => f.key));
    if (fields.length === 0 || fields.some((f) => !keys.has(f))) return fail(DomainError.validation("Choose the questions that decide whether two entries are the same."));
    const all = await allLiveEntries(this.deps, ctx.tenant.tenantId, listId);
    if (!all.ok) return all;
    return ok(findDuplicates(all.value, fields).map((g) => ({ key: g.key, entries: g.entries.map((e) => ({ id: e.id, label: entryLabel(list.value, e as StoredEntry), version: (e as StoredEntry).version, createdAt: e.createdAt })) })));
  }
}

/**
 * Merges two entries: the kept one gains any answer it lacks, everything that pointed at the other now points at the kept one, and the
 * other is retired (never deleted). A clash between two different answers is returned for the person; the kept entry's answer stays.
 */
export class MergeEntriesHandler {
  constructor(private readonly deps: Deps, private readonly path: RecordWritePath) {}
  async handle(ctx: AuthenticatedContext, listId: string, keepId: string, otherId: string): Promise<Result<{ filled: string[]; clashes: string[]; repointed: number }, DomainError>> {
    if (!can(ctx, "list.design")) return fail(DomainError.forbidden("Only someone who designs lists can merge entries"));
    if (keepId === otherId) return fail(DomainError.validation("Choose two different entries."));
    const list = await loadList(this.deps, ctx, listId);
    if (!list.ok) return list;
    const t = ctx.tenant.tenantId;
    const [k, o] = await Promise.all([this.deps.entries.findById(t, keepId), this.deps.entries.findById(t, otherId)]);
    if (!k.ok) return k; if (!o.ok) return o;
    if (!k.value || !o.value || k.value.listId !== listId || o.value.listId !== listId) return fail(DomainError.notFound("Entry", !k.value ? keepId : otherId));
    const plan = mergePlan(k.value.values, o.value.values);
    const pointing = await this.deps.entries.referencing(t, otherId);
    if (!pointing.ok) return pointing;
    // The other entry gives up its answers first, so the kept one may take its place in any "no repeats" rule.
    const retired = await this.path.setRetired(ctx, list.value, o.value, true);
    if (!retired.ok) return retired;
    const merged = plan.filled.length ? await this.path.write(ctx, list.value, { entryId: keepId, answers: plan.values, expectedVersion: k.value.version, via: "CHANGE", skipGuards: true }) : ok(k.value);
    if (!merged.ok) { await this.path.setRetired(ctx, list.value, retired.value, false); return merged; }
    let repointed = 0;
    for (const e of pointing.value) {
      const owner = await loadList(this.deps, ctx, e.listId);
      if (!owner.ok) continue;
      const answers = Object.fromEntries(Object.entries(e.values).map(([key, v]) => [key, Array.isArray(v) ? [...new Set(v.map((x) => (x === otherId ? keepId : x)))] : v === otherId ? keepId : v]));
      const w = await this.path.write(ctx, owner.value, { entryId: e.id, answers, expectedVersion: e.version, via: "CHANGE", skipGuards: true });
      if (w.ok) repointed += 1;
    }
    return ok({ filled: plan.filled, clashes: plan.clashes, repointed });
  }
}
