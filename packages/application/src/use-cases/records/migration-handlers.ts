import { DomainError, MIGRATION_STEPS, checkEntry, checkListSchema, entryLabel, type MigrationKind, type MigrationPlan, type Result } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { StoredList } from "../../ports/records.js";
import { allLiveEntries } from "./bulk-read.js";
import type { RecordWritePath } from "./record-write-path.js";
import { can, fail, loadList, ok, type ListDeps, type EntryDeps } from "./records-shared.js";

type Deps = Pick<EntryDeps, "lists" | "entries" | "rules"> & Pick<ListDeps, "listWriter" | "audit" | "clock">;
export interface MigrationInput { field: string; kind: MigrationKind; targetListId?: string | undefined }

/** The list as it would be after the change, and the entries read the way the step needs them. */
async function prepare(deps: Deps, ctx: AuthenticatedContext, listId: string, input: MigrationInput) {
  if (!can(ctx, "list.design")) return fail<never>(DomainError.forbidden("Only someone who designs lists can make a guided change"));
  const list = await loadList(deps, ctx, listId);
  if (!list.ok) return list;
  const field = list.value.definition.fields.find((f) => f.key === input.field);
  if (!field) return fail<never>(DomainError.validation("That question is not in this list."));
  const needsTarget = input.kind === "TO_CHOICE_FROM_LIST" || input.kind === "RETARGET_LIST";
  if (needsTarget && !input.targetListId) return fail<never>(DomainError.validation("Choose the list to choose from."));
  if (input.kind === "RETARGET_LIST" && field.type !== "REFERENCE" && field.type !== "MULTI_REFERENCE") return fail<never>(DomainError.validation("Only a question that already chooses from a list can choose from a different one."));
  if ((input.kind === "TEXT_TO_NUMBER" || input.kind === "TEXT_TO_DATE" || input.kind === "TO_CHOICE_FROM_LIST") && field.type !== "TEXT") return fail<never>(DomainError.validation("Only a text question can be changed this way."));
  const entries = await allLiveEntries(deps, ctx.tenant.tenantId, listId);
  if (!entries.ok) return entries;
  let targets: Array<{ id: string; label: string }> | undefined;
  let currentLabels: Record<string, string> | undefined;
  if (needsTarget) {
    const target = await loadList(deps, ctx, input.targetListId!);
    const teNtries = target.ok ? await allLiveEntries(deps, ctx.tenant.tenantId, input.targetListId!) : null;
    if (!target.ok) return target;
    if (!teNtries?.ok) return fail<never>(DomainError.validation("The list to choose from could not be read."));
    targets = teNtries.value.map((e) => ({ id: e.id, label: entryLabel(target.value, e) }));
  }
  if (input.kind === "RETARGET_LIST" && field.list) {
    const old = await loadList(deps, ctx, field.list);
    const oe = old.ok ? await allLiveEntries(deps, ctx.tenant.tenantId, field.list) : null;
    if (old.ok && oe?.ok) currentLabels = Object.fromEntries(oe.value.map((e) => [e.id, entryLabel(old.value, e)]));
  }
  const kindType = { TO_CHOICE_FROM_LIST: "REFERENCE", RETARGET_LIST: field.type, TEXT_TO_NUMBER: "NUMBER", TEXT_TO_DATE: "DATE" }[input.kind];
  const changed = list.value.definition.fields.map((f) => (f.key === input.field ? { ...f, type: kindType as typeof f.type, ...(needsTarget ? { list: input.targetListId } : {}) } : f));
  const after: StoredList = { ...list.value, definition: { ...list.value.definition, fields: changed } };
  const plan = MIGRATION_STEPS[input.kind].plan({ field: input.field, entries: entries.value, ...(targets ? { targets } : {}), ...(currentLabels ? { currentLabels } : {}) });
  return ok({ list: list.value, after, plan, entries: entries.value, required: field.required === true });
}

/** What a guided change would do, entry by entry. Stores nothing. */
export class PlanMigrationHandler {
  constructor(private readonly deps: Deps) {}
  async handle(ctx: AuthenticatedContext, listId: string, input: MigrationInput): Promise<Result<MigrationPlan & { words: string }, DomainError>> {
    const p = await prepare(this.deps, ctx, listId, input);
    return p.ok ? ok({ ...p.value.plan, words: MIGRATION_STEPS[input.kind].words }) : p;
  }
}

/**
 * Applies a guided change: every entry is converted first and checked against the new design; nothing is written if any would fail
 * (or if an answer is ambiguous, or a required one cannot be converted); then the entries are changed through the write path and, last, the
 * list's design. Run again after an interruption: entries already converted are left as they are.
 */
export class ApplyMigrationHandler {
  constructor(private readonly deps: Deps, private readonly path: RecordWritePath) {}
  async handle(ctx: AuthenticatedContext, listId: string, input: MigrationInput): Promise<Result<{ changed: number; cleared: number }, DomainError>> {
    const p = await prepare(this.deps, ctx, listId, input);
    if (!p.ok) return p;
    const { list, after, plan, entries, required } = p.value;
    if (plan.ambiguous.length) return fail(DomainError.validation(`${plan.ambiguous.length} answer(s) match more than one entry, for example "${plan.ambiguous[0]!.text}". Make the names different first.`));
    if (plan.unmatched.length && required) return fail(DomainError.validation(`${plan.unmatched.length} answer(s) cannot be converted and the question must be answered, for example "${plan.unmatched[0]!.text}". Add the missing entries or fix the answers first.`));
    const problems = checkListSchema(after);
    if (problems.length) return fail(DomainError.validation(problems.map((x) => x.message).join(" ")));
    const byId = new Map(entries.map((e) => [e.id, e]));
    const writes = [
      ...plan.changes.map((c) => ({ id: c.entryId, answers: { ...byId.get(c.entryId)!.values, [input.field]: c.to } })),
      ...plan.unmatched.map((u) => { const { [input.field]: _gone, ...rest } = byId.get(u.entryId)!.values; return { id: u.entryId, answers: rest }; }),
    ];
    for (const w of writes) { const c = checkEntry(after, w.answers); if (c.problems.length) return fail(DomainError.validation(`Nothing was changed. One entry would no longer be accepted: ${c.problems[0]!.message}`)); }
    for (const w of writes) {
      const r = await this.path.write(ctx, after, { entryId: w.id, answers: w.answers, expectedVersion: byId.get(w.id)!.version, via: "CHANGE", skipGuards: true, note: MIGRATION_STEPS[input.kind].words });
      if (!r.ok) return fail(DomainError.validation(`Stopped part way: ${r.error.message} Run the change again to finish; entries already changed are left as they are.`));
    }
    const saved = await this.deps.listWriter.update({ ...after, version: list.version + 1, updatedAt: this.deps.clock.now() }, list.version);
    if (!saved.ok) return saved;
    await this.deps.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "list.guided_change", entityType: "list", entityId: listId, newValue: JSON.stringify({ kind: input.kind, field: input.field, changed: plan.changes.length, cleared: plan.unmatched.length }) });
    return ok({ changed: plan.changes.length, cleared: plan.unmatched.length });
  }
}
