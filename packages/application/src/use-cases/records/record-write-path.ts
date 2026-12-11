import { DomainError, checkEntry, entryNoun, repeatSentence, type Result, type TenantId } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { EntryVia, StoredEntry, StoredList } from "../../ports/records.js";
import { can, fail, ok, type EntryDeps } from "./records-shared.js";

export interface EntryWriteInput {
  /** Absent for a new entry. A client may choose the id of a new entry (offline), so a repeated send is stored once. */
  entryId?: string | undefined;
  answers: Record<string, unknown>;
  expectedVersion?: number | undefined;
  via: EntryVia;
  note?: string | undefined;
}

const diff = (before: Record<string, unknown>, after: Record<string, unknown>) =>
  [...new Set([...Object.keys(before), ...Object.keys(after)])]
    .filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k]))
    .map((k) => ({ path: k, ...(k in before ? { from: before[k] } : {}), ...(k in after ? { to: after[k] } : {}) }));

/**
 * The one path every entry is written through (Phase 72 invariant). Order: permission → the list's own check → every chosen entry
 * exists → the store (no-repeats keys, links and history in one transaction) → audit. Forms, tables, imports, public links, the API,
 * offline sync, automations and guided changes all call this; nothing else may call `IEntryWriter.save` (architecture test).
 */
export class RecordWritePath {
  constructor(private readonly deps: EntryDeps) {}

  async write(ctx: AuthenticatedContext, list: StoredList, input: EntryWriteInput): Promise<Result<StoredEntry, DomainError>> {
    if (!can(ctx, "list.enter")) return fail(DomainError.forbidden("You cannot add or change entries"));
    const tenantId = ctx.tenant.tenantId;
    let before: StoredEntry | null = null;
    if (input.entryId) {
      const found = await this.deps.entries.findById(tenantId, input.entryId);
      if (!found.ok) return found;
      before = found.value && found.value.listId === list.id ? found.value : null;
      if (found.value && !before) return fail(DomainError.notFound("Entry", input.entryId));
    }
    if (before && before.state === "RETIRED") return fail(DomainError.validation(`This ${entryNoun(list)} was retired. Restore it before changing it.`));
    if (before && input.expectedVersion !== undefined && before.version !== input.expectedVersion) return fail(this.stale(list));

    const checked = checkEntry(list, input.answers);
    if (checked.problems.length) return fail(DomainError.validation(checked.problems.map((p) => p.message).join(" "), { problems: checked.problems }));

    const missing = await this.missingLinks(tenantId, checked.links);
    if (!missing.ok) return missing;
    if (missing.value.length) return fail(DomainError.validation(`${missing.value.join(", ")}: the chosen entry no longer exists. Choose another.`, { fields: missing.value }));

    const now = this.deps.clock.now();
    const entry: StoredEntry = {
      id: before?.id ?? input.entryId ?? this.deps.ids.generate(), tenantId, listId: list.id, values: checked.values, state: "LIVE",
      version: (before?.version ?? 0) + 1, createdById: before?.createdById ?? ctx.tenant.userId, createdAt: before?.createdAt ?? now, updatedAt: now,
    };
    const changes = diff(before?.values ?? {}, entry.values);
    if (before && changes.length === 0) return ok(before);
    const saved = await this.deps.writer.save({
      entry, repeatKeys: checked.repeatKeys, links: checked.links, expectedVersion: before?.version,
      history: { entryId: entry.id, version: entry.version, actorId: ctx.tenant.userId, via: input.via, at: now, changes, note: input.note },
    });
    if (!saved.ok) return saved;
    const conflict = saved.value.conflict;
    if (conflict?.kind === "STALE") return fail(this.stale(list));
    if (conflict?.kind === "REPEAT") {
      const rule = (list.noRepeats ?? []).find((r) => r.id === conflict.ruleId);
      const labels = Object.fromEntries(list.definition.fields.map((f) => [f.key, f.label]));
      const sentence = rule ? repeatSentence(rule, labels, entryNoun(list)) : `Another ${entryNoun(list)} already has these answers.`;
      return fail(DomainError.conflict(sentence, { otherEntryId: conflict.otherEntryId, ruleId: conflict.ruleId }));
    }
    await this.deps.audit.record({
      tenantId, actorId: ctx.tenant.userId, eventType: before ? "list.entry.changed" : "list.entry.added", entityType: "list_entry", entityId: entry.id,
      newValue: JSON.stringify({ listId: list.id, version: entry.version, fields: changes.length, via: input.via }),
    });
    return ok(entry);
  }

  /**
   * Retires or restores an entry. Retiring keeps its keys and links (history and everything pointing at it stay); restoring is refused
   * when a live entry took one of its "no repeats" answers meanwhile.
   */
  async setRetired(ctx: AuthenticatedContext, list: StoredList, before: StoredEntry, retire: boolean): Promise<Result<StoredEntry, DomainError>> {
    if (!can(ctx, "list.enter")) return fail(DomainError.forbidden("You cannot change entries"));
    const want = retire ? "RETIRED" : "LIVE";
    if (before.state === want) return ok(before);
    const now = this.deps.clock.now();
    const entry: StoredEntry = { ...before, state: want, version: before.version + 1, updatedAt: now };
    const keys = retire ? [] : checkEntry(list, before.values).repeatKeys;
    const saved = await this.deps.writer.save({
      entry, repeatKeys: keys, links: retire ? [] : checkEntry(list, before.values).links, expectedVersion: before.version,
      history: { entryId: entry.id, version: entry.version, actorId: ctx.tenant.userId, via: "TABLE", at: now, changes: [{ path: "_state", from: before.state, to: want }] },
    });
    if (!saved.ok) return saved;
    const conflict = saved.value.conflict;
    if (conflict?.kind === "STALE") return fail(this.stale(list));
    if (conflict?.kind === "REPEAT") return fail(DomainError.conflict(`This ${entryNoun(list)} cannot be restored: another ${entryNoun(list)} now has the same answers.`, { otherEntryId: conflict.otherEntryId }));
    await this.deps.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: retire ? "list.entry.retired" : "list.entry.restored", entityType: "list_entry", entityId: entry.id });
    return ok(entry);
  }

  private stale(list: StoredList): DomainError {
    return DomainError.conflict(`Someone else changed this ${entryNoun(list)} since you opened it. Open it again to see their change.`);
  }

  private async missingLinks(tenantId: TenantId, links: ReadonlyArray<{ path: string; list: string; entryId: string }>): Promise<Result<string[], DomainError>> {
    const byList = new Map<string, typeof links[number][]>();
    for (const l of links) byList.set(l.list, [...(byList.get(l.list) ?? []), l]);
    const out: string[] = [];
    for (const [listId, group] of byList) {
      const found = await this.deps.entries.existing(tenantId, listId, group.map((l) => l.entryId));
      if (!found.ok) return found;
      for (const l of group) if (!found.value.has(l.entryId)) out.push(l.path);
    }
    return ok(out);
  }
}
