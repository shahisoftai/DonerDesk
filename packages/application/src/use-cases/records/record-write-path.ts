import {
  DomainError, canAct, checkEntry, entryNoun, guardFields, lockedBy, repeatSentence, withDefaults, type EntryEvent, type EntryReviewState, type Result, type TenantId,
} from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { EntryVia, StoredEntry, StoredList } from "../../ports/records.js";
import { actorOf, can, fail, ok, rulesOf, type EntryDeps } from "./records-shared.js";

export interface EntryWriteInput {
  /** Absent for a new entry. A client may choose the id of a new entry (offline), so a repeated send is stored once. */
  entryId?: string | undefined;
  answers: Record<string, unknown>;
  expectedVersion?: number | undefined;
  via: EntryVia;
  note?: string | undefined;
  /** Automations passing a chain depth so a rule cannot set itself off again. */
  chain?: number | undefined;
  /** A guided change moves answers the guards would refuse (a "set once" answer); only a designer's guided change sets it, with via CHANGE. */
  skipGuards?: boolean | undefined;
}

const diff = (before: Record<string, unknown>, after: Record<string, unknown>) =>
  [...new Set([...Object.keys(before), ...Object.keys(after)])]
    .filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k]))
    .map((k) => ({ path: k, ...(k in before ? { from: before[k] } : {}), ...(k in after ? { to: after[k] } : {}) }));

/**
 * The one path every entry is written through (Phase 72 invariant). Order: permission → access rules → closed period → defaults and the
 * "set once" / "filled by the reviewer" guards → the list's own check → every chosen entry exists → the store (no-repeats keys, links and
 * history in one transaction) → audit → hooks (automations). Forms, tables, imports, public links, the API, offline sync, automations and
 * guided changes all call this; nothing else may call `IEntryWriter.save` (architecture test).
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
    if (before && input.expectedVersion !== undefined && before.version !== input.expectedVersion) return fail(this.stale(list, before));

    const rules = await rulesOf(this.deps, ctx, list.id);
    if (!rules.ok) return rules;
    const actor = actorOf(ctx);
    // A public link is an explicit grant by a designer, so it is not held to the add rule; everything else is.
    if (input.via !== "LINK" && !canAct(rules.value, actor, before ? "CHANGE" : "ADD", before ? { createdById: before.createdById, values: before.values } : null)) {
      return fail(before ? DomainError.notFound("Entry", before.id) : DomainError.forbidden(`You cannot add a ${entryNoun(list)} to this list`));
    }

    const guarded = input.skipGuards && input.via === "CHANGE" ? { problems: [] as string[], restore: {} } : guardFields(list, before?.values ?? null, input.answers, can(ctx, "list.review"));
    if (guarded.problems.length) return fail(DomainError.validation(guarded.problems.join(" "), { problems: guarded.problems }));
    const answers = before ? input.answers : withDefaults(list, input.answers);

    const checked = checkEntry(list, answers);
    if (checked.problems.length) return fail(DomainError.validation(checked.problems.map((p) => p.message).join(" "), { problems: checked.problems }));

    const closed = input.skipGuards ? null : await this.closedBy(ctx, list, before?.values, checked.values);
    if (closed) return fail(DomainError.validation(`This ${entryNoun(list)} is closed: ${closed}`, { closed: true }));

    const missing = await this.missingLinks(tenantId, checked.links);
    if (!missing.ok) return missing;
    if (missing.value.length) return fail(DomainError.validation(`${missing.value.join(", ")}: the chosen entry no longer exists. Choose another.`, { fields: missing.value }));

    const now = this.deps.clock.now();
    const changes = diff(before?.values ?? {}, checked.values);
    if (before && changes.length === 0) return ok(before);
    // Any change to an approved entry sends it back to draft; a new entry of a list with review starts as a draft.
    const reviewState: EntryReviewState | undefined = before ? (before.reviewState ? (before.reviewState === "APPROVED" ? "DRAFT" : before.reviewState) : undefined) : list.review ? "DRAFT" : undefined;
    const entry: StoredEntry = {
      id: before?.id ?? input.entryId ?? this.deps.ids.generate(), tenantId, listId: list.id, values: checked.values, state: "LIVE", ...(reviewState ? { reviewState } : {}),
      version: (before?.version ?? 0) + 1, createdById: before?.createdById ?? ctx.tenant.userId, createdAt: before?.createdAt ?? now, updatedAt: now,
    };
    const saved = await this.deps.writer.save({
      entry, repeatKeys: checked.repeatKeys, links: checked.links, expectedVersion: before?.version,
      history: { entryId: entry.id, version: entry.version, actorId: ctx.tenant.userId, via: input.via, at: now, changes, note: input.note },
    });
    if (!saved.ok) return saved;
    const conflict = saved.value.conflict;
    if (conflict?.kind === "STALE") return fail(this.stale(list, before));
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
    await this.runHooks(ctx, list, { kind: before ? "CHANGED" : "ADDED", before: before?.values ?? null, after: entry.values }, entry, input.chain ?? 0);
    return ok(entry);
  }

  /** Retires or restores an entry. Retiring keeps its keys and links; restoring is refused when a live entry took one of its answers meanwhile. */
  async setRetired(ctx: AuthenticatedContext, list: StoredList, before: StoredEntry, retire: boolean): Promise<Result<StoredEntry, DomainError>> {
    if (!can(ctx, "list.enter")) return fail(DomainError.forbidden("You cannot change entries"));
    const rules = await rulesOf(this.deps, ctx, list.id);
    if (!rules.ok) return rules;
    if (!canAct(rules.value, actorOf(ctx), "RETIRE", { createdById: before.createdById, values: before.values })) return fail(DomainError.notFound("Entry", before.id));
    const closed = await this.closedBy(ctx, list, before.values, before.values);
    if (closed) return fail(DomainError.validation(`This ${entryNoun(list)} is closed: ${closed}`, { closed: true }));
    const want = retire ? "RETIRED" : "LIVE";
    if (before.state === want) return ok(before);
    const now = this.deps.clock.now();
    const entry: StoredEntry = { ...before, state: want, version: before.version + 1, updatedAt: now };
    const checked = checkEntry(list, before.values);
    const saved = await this.deps.writer.save({
      entry, repeatKeys: retire ? [] : checked.repeatKeys, links: retire ? [] : checked.links, expectedVersion: before.version,
      history: { entryId: entry.id, version: entry.version, actorId: ctx.tenant.userId, via: "TABLE", at: now, changes: [{ path: "_state", from: before.state, to: want }] },
    });
    if (!saved.ok) return saved;
    const conflict = saved.value.conflict;
    if (conflict?.kind === "STALE") return fail(this.stale(list, before));
    if (conflict?.kind === "REPEAT") return fail(DomainError.conflict(`This ${entryNoun(list)} cannot be restored: another ${entryNoun(list)} now has the same answers.`, { otherEntryId: conflict.otherEntryId }));
    await this.deps.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: retire ? "list.entry.retired" : "list.entry.restored", entityType: "list_entry", entityId: entry.id });
    if (retire) await this.runHooks(ctx, list, { kind: "RETIRED", before: before.values, after: before.values }, entry, 0);
    return ok(entry);
  }

  /** Review moves keep the answers; only the state and the history change. */
  async setReview(ctx: AuthenticatedContext, list: StoredList, before: StoredEntry, to: EntryReviewState, note: string | undefined): Promise<Result<StoredEntry, DomainError>> {
    const now = this.deps.clock.now();
    const entry: StoredEntry = { ...before, reviewState: to, version: before.version + 1, updatedAt: now };
    const saved = await this.deps.writer.save({
      entry, repeatKeys: [], links: [], expectedVersion: before.version,
      history: { entryId: entry.id, version: entry.version, actorId: ctx.tenant.userId, via: "TABLE", at: now, changes: [{ path: "_review", from: before.reviewState, to }], note },
    });
    if (!saved.ok) return saved;
    if (saved.value.conflict) return fail(this.stale(list, before));
    await this.deps.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "list.entry.review", entityType: "list_entry", entityId: entry.id, newValue: JSON.stringify({ to }) });
    return ok(entry);
  }

  private async closedBy(ctx: AuthenticatedContext, list: StoredList, was: Readonly<Record<string, unknown>> | undefined, now: Readonly<Record<string, unknown>>): Promise<string | null> {
    if (!this.deps.locks || can(ctx, "list.review")) return null;
    const locks = await this.deps.locks.forList(ctx.tenant.tenantId, list.id);
    if (!locks.ok) return null;
    const hit = (was ? lockedBy(locks.value, was) : null) ?? lockedBy(locks.value, now);
    return hit ? `${hit.reason}. A reviewer can reopen it.` : null;
  }

  private async runHooks(ctx: AuthenticatedContext, list: StoredList, event: EntryEvent, entry: StoredEntry, chain: number): Promise<void> {
    for (const hook of this.deps.hooks ?? []) { try { await hook.after(ctx, list, event, entry, chain); } catch { /* telling or reacting never fails the change */ } }
  }

  private stale(list: StoredList, current: StoredEntry | null): DomainError {
    return DomainError.conflict(`Someone else changed this ${entryNoun(list)} since you opened it. Open it again to see their change.`, current ? { theirs: current.values, theirVersion: current.version } : {});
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
