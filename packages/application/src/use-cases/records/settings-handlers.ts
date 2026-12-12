import { DomainError, accessRuleProblems, lockProblems, type AccessRule, type EntryLock, type Result } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { IAccessRuleStore, ILockStore } from "../../ports/records-extras.js";
import { can, fail, loadList, ok, type ListDeps } from "./records-shared.js";

type Deps = Pick<ListDeps, "lists" | "audit" | "ids" | "rules">;
const keysOf = async (deps: Deps, ctx: AuthenticatedContext, listId: string) => {
  const l = await loadList(deps, ctx, listId);
  return l.ok ? ok(new Set(l.value.definition.fields.map((f) => f.key))) : l;
};

/** Who can see what on a list, read and replaced as a whole by someone who designs lists. */
export class ListAccessRulesHandler {
  constructor(private readonly deps: Deps & { rules: IAccessRuleStore }) {}
  async handle(ctx: AuthenticatedContext, listId: string): Promise<Result<AccessRule[], DomainError>> {
    if (!can(ctx, "list.design")) return fail(DomainError.forbidden("Only someone who designs lists can see the access rules"));
    const l = await loadList(this.deps, ctx, listId);
    return l.ok ? this.deps.rules.forList(ctx.tenant.tenantId, listId) : l;
  }
}

export class SaveAccessRulesHandler {
  constructor(private readonly deps: Deps & { rules: IAccessRuleStore }) {}
  async handle(ctx: AuthenticatedContext, listId: string, rules: ReadonlyArray<Omit<AccessRule, "id"> & { id?: string }>): Promise<Result<AccessRule[], DomainError>> {
    if (!can(ctx, "list.design")) return fail(DomainError.forbidden("Only someone who designs lists can change the access rules"));
    const keys = await keysOf(this.deps, ctx, listId);
    if (!keys.ok) return keys;
    const full = rules.map((r) => ({ ...r, id: r.id ?? this.deps.ids.generate() }) as AccessRule);
    const problems = full.flatMap((r) => accessRuleProblems(r, keys.value));
    if (problems.length) return fail(DomainError.validation(problems.join(" ")));
    const saved = await this.deps.rules.replace(ctx.tenant.tenantId, listId, full);
    if (!saved.ok) return saved;
    await this.deps.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "list.access.changed", entityType: "list", entityId: listId, newValue: JSON.stringify({ rules: full.length }) });
    return ok(full);
  }
}

export class ListLocksHandler {
  constructor(private readonly deps: Deps & { locks: ILockStore }) {}
  async handle(ctx: AuthenticatedContext, listId: string): Promise<Result<EntryLock[], DomainError>> {
    const l = await loadList(this.deps, ctx, listId);
    return l.ok ? this.deps.locks.forList(ctx.tenant.tenantId, listId) : l;
  }
}

/** Closes and reopens periods and rules. Closing needs the right to design lists; the entries stay readable. */
export class SaveLocksHandler {
  constructor(private readonly deps: Deps & { locks: ILockStore }) {}
  async handle(ctx: AuthenticatedContext, listId: string, locks: ReadonlyArray<Omit<EntryLock, "id"> & { id?: string }>): Promise<Result<EntryLock[], DomainError>> {
    if (!can(ctx, "list.design") && !can(ctx, "list.review")) return fail(DomainError.forbidden("Only a manager can close or reopen entries"));
    const keys = await keysOf(this.deps, ctx, listId);
    if (!keys.ok) return keys;
    const full = locks.map((l) => ({ ...l, id: l.id ?? this.deps.ids.generate() }) as EntryLock);
    const problems = full.flatMap((l) => lockProblems(l, keys.value));
    if (problems.length) return fail(DomainError.validation(problems.join(" ")));
    const saved = await this.deps.locks.replace(ctx.tenant.tenantId, listId, full);
    if (!saved.ok) return saved;
    await this.deps.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "list.locks.changed", entityType: "list", entityId: listId, newValue: JSON.stringify({ locks: full.length, open: full.filter((x) => x.active).length }) });
    return ok(full);
  }
}
