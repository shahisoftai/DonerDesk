import { DomainError, checkListSchema, mayUseList, type RecordList, type Result } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { StoredList } from "../../ports/records.js";
import { actorOf, can, fail, loadList, ok, rulesOf, type ListDeps } from "./records-shared.js";

export type ListDesignInput = Omit<RecordList, "id">;

const designProblems = (list: RecordList): DomainError | null => {
  const problems = checkListSchema(list);
  return problems.length ? DomainError.validation(problems.map((p) => p.message).join(" "), { problems }) : null;
};

/** Makes a list. Designing lists needs `list.design`. */
export class CreateListHandler {
  constructor(private readonly deps: ListDeps) {}
  async handle(ctx: AuthenticatedContext, input: ListDesignInput): Promise<Result<StoredList, DomainError>> {
    if (!can(ctx, "list.design")) return fail(DomainError.forbidden("You cannot design lists"));
    const id = this.deps.ids.generate();
    const problem = designProblems({ ...input, id });
    if (problem) return fail(problem);
    const now = this.deps.clock.now();
    const list: StoredList = { ...input, name: input.name.trim(), id, tenantId: ctx.tenant.tenantId, version: 1, createdById: ctx.tenant.userId, createdAt: now, updatedAt: now };
    const saved = await this.deps.listWriter.create(list);
    if (!saved.ok) return saved;
    await this.deps.audit.record({ tenantId: list.tenantId, actorId: ctx.tenant.userId, eventType: "list.created", entityType: "list", entityId: id, newValue: JSON.stringify({ fields: input.definition.fields.length }) });
    return ok(list);
  }
}

/** Changes a list's design against the version the person started from. The impact preview (72.2) runs before this. */
export class UpdateListHandler {
  constructor(private readonly deps: ListDeps) {}
  async handle(ctx: AuthenticatedContext, id: string, input: ListDesignInput & { expectedVersion: number }): Promise<Result<StoredList, DomainError>> {
    if (!can(ctx, "list.design")) return fail(DomainError.forbidden("You cannot design lists"));
    const loaded = await loadList(this.deps, ctx, id);
    if (!loaded.ok) return loaded;
    const { expectedVersion, ...design } = input;
    const problem = designProblems({ ...design, id });
    if (problem) return fail(problem);
    const changedTargets = retargeted(loaded.value, design);
    if (changedTargets.length) return fail(DomainError.validation(`${changedTargets.join(", ")}: the list a question chooses from can only be changed through a guided change.`));
    const list: StoredList = { ...loaded.value, ...design, name: design.name.trim(), version: loaded.value.version + 1, updatedAt: this.deps.clock.now() };
    const saved = await this.deps.listWriter.update(list, expectedVersion);
    if (!saved.ok) return saved;
    await this.deps.audit.record({ tenantId: list.tenantId, actorId: ctx.tenant.userId, eventType: "list.changed", entityType: "list", entityId: id, newValue: JSON.stringify({ version: list.version }) });
    return ok(list);
  }
}

/** Questions whose list changed (a choose-from-list keeps its target; the guided change of 72.9 is the only way to move it). */
function retargeted(before: RecordList, after: ListDesignInput): string[] {
  const old = new Map(before.definition.fields.map((f) => [f.key, f]));
  return after.definition.fields.filter((f) => { const o = old.get(f.key); return o?.list && f.list !== o.list; }).map((f) => f.label);
}

export class ListListsHandler {
  constructor(private readonly deps: Pick<ListDeps, "lists" | "rules">) {}
  async handle(ctx: AuthenticatedContext): Promise<Result<StoredList[], DomainError>> {
    if (!can(ctx, "project.view")) return fail(DomainError.forbidden("You cannot see lists"));
    const all = await this.deps.lists.listAll(ctx.tenant.tenantId);
    if (!all.ok) return all;
    // A list no rule gives a field officer or a partner is not in their list at all.
    const actor = actorOf(ctx);
    const shown: StoredList[] = [];
    for (const l of all.value.filter((x) => !x.retiredAt)) {
      const rules = await rulesOf(this.deps, ctx, l.id);
      if (!rules.ok) return rules;
      if (mayUseList(rules.value, actor)) shown.push(l);
    }
    return ok(shown);
  }
}

export class GetListHandler {
  constructor(private readonly deps: Pick<ListDeps, "lists" | "rules">) {}
  handle(ctx: AuthenticatedContext, id: string): Promise<Result<StoredList, DomainError>> { return loadList(this.deps, ctx, id); }
}
