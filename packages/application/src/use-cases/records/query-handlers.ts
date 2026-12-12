import { DomainError, combineLists, entryLabel, workOut, workOutProblems, type CombinePart, type Result, type WorkOutQuery, type WorkOutResult } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import { allLiveEntries } from "./bulk-read.js";
import { actorOf, fail, loadList, ok, rulesOf, type EntryDeps } from "./records-shared.js";
import { readClauses } from "@donordesk/domain";

type Deps = Pick<EntryDeps, "lists" | "entries" | "rules">;

/** Entries the person may see, as plain answers: the one place "work out" and "combine" read from. */
async function visibleEntries(deps: Deps, ctx: AuthenticatedContext, listId: string) {
  const rules = await rulesOf(deps, ctx, listId);
  if (!rules.ok) return rules;
  const all = await allLiveEntries(deps, ctx.tenant.tenantId, listId);
  if (!all.ok) return all;
  const clauses = readClauses(rules.value, actorOf(ctx));
  if (!clauses) return ok(all.value);
  return ok(all.value.filter((e) => clauses.some((c) => ("createdById" in c ? e.createdById === c.createdById : String(e.values[c.field] ?? "") === c.equals))));
}

/** Counts, totals and averages of a list, by what people choose; a gap is a gap, never 0. */
export class WorkOutHandler {
  constructor(private readonly deps: Deps) {}
  async handle(ctx: AuthenticatedContext, listId: string, q: WorkOutQuery): Promise<Result<WorkOutResult, DomainError>> {
    const list = await loadList(this.deps, ctx, listId);
    if (!list.ok) return list;
    const problems = workOutProblems(list.value.definition, q);
    if (problems.length) return fail(DomainError.validation(problems.join(" ")));
    const entries = await visibleEntries(this.deps, ctx, listId);
    if (!entries.ok) return entries;
    const result = workOut(list.value.definition, entries.value.map((e) => e.values), q);
    // A group by a chosen entry shows its name, never its id.
    for (const [i, g] of q.groupBy.entries()) {
      const f = list.value.definition.fields.find((x) => x.key === g);
      if (f?.type !== "REFERENCE" || !f.list) continue;
      const target = await loadList(this.deps, ctx, f.list);
      const names = await allLiveEntries(this.deps, ctx.tenant.tenantId, f.list);
      if (!target.ok || !names.ok) continue;
      const byId = new Map(names.value.map((e) => [e.id, entryLabel(target.value, e)]));
      for (const row of result.rows) if (row.group[i]) row.group[i] = byId.get(row.group[i]!) ?? "Chosen entry";
    }
    return ok(result);
  }
}

/** Stacks lists of the same shape into one table. Each part reads only what the person may see. */
export class CombineHandler {
  constructor(private readonly deps: Deps) {}
  async handle(ctx: AuthenticatedContext, parts: ReadonlyArray<{ listId: string; columns: Record<string, string> }>): Promise<Result<{ columns: string[]; rows: Array<Record<string, unknown>> }, DomainError>> {
    if (parts.length < 2 || parts.length > 8) return fail(DomainError.validation("Choose between two and eight lists to combine."));
    const built: CombinePart[] = [];
    for (const p of parts) {
      const list = await loadList(this.deps, ctx, p.listId);
      if (!list.ok) return list;
      const keys = new Set(list.value.definition.fields.map((f) => f.key));
      if (Object.values(p.columns).some((k) => !keys.has(k))) return fail(DomainError.validation(`A column does not match a question of ${list.value.name}.`));
      const entries = await visibleEntries(this.deps, ctx, p.listId);
      if (!entries.ok) return entries;
      built.push({ name: list.value.name, rows: entries.value.map((e) => e.values), columns: p.columns });
    }
    return ok(combineLists(built));
  }
}
