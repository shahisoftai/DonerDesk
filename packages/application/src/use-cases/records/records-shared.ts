import { DomainError, Permissions, mayUseList, type AccessRule, type Actor, type EntryEvent, type Result, type Role } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { IAuditLogger, IClock, IIdGenerator } from "../../ports/core.js";
import type { IEntryHistory, IEntryReader, IEntryWriter, IListReader, IListWriter, StoredEntry, StoredList } from "../../ports/records.js";
import type { IAccessRuleStore, ILockStore } from "../../ports/records-extras.js";

export const can = (ctx: AuthenticatedContext, p: Parameters<typeof Permissions.can>[1]): boolean => Permissions.can(ctx.tenant.role as Role, p);
export const fail = <T>(error: DomainError): Result<T, DomainError> => ({ ok: false, error });
export const ok = <T>(value: T): Result<T, DomainError> => ({ ok: true, value });

export interface ListDeps { lists: IListReader; listWriter: IListWriter; audit: IAuditLogger; clock: IClock; ids: IIdGenerator; rules: IAccessRuleStore }
/** Something done after an entry was written (automations). It never fails the write. */
export interface EntryWriteHook { after(ctx: AuthenticatedContext, list: StoredList, event: EntryEvent, entry: StoredEntry, chain: number): Promise<void> }

export interface EntryDeps {
  lists: IListReader; entries: IEntryReader; writer: IEntryWriter; history: IEntryHistory; audit: IAuditLogger; clock: IClock; ids: IIdGenerator;
  /** Who can see what (always asked: a field officer or partner needs a rule), and closed periods and hooks (absent = none). */
  rules: IAccessRuleStore; locks?: ILockStore | undefined; hooks?: ReadonlyArray<EntryWriteHook> | undefined;
}

/** The person as the access rules see them. An administrator is never held to a rule; an outside partner is "PARTNER"; a public link is "LINK". */
export function actorOf(ctx: AuthenticatedContext): Actor {
  const t = ctx.tenant;
  if (t.userId.startsWith("link:")) return { userId: t.userId, role: "LINK", unrestricted: false, needsGrant: false };
  const external = t.external === true;
  return { userId: t.userId, role: external ? "PARTNER" : t.role, unrestricted: t.role === "ADMIN" && !external, needsGrant: external || t.role === "FIELD_OFFICER" };
}

/** A list's access rules. A failed read fails the request: it never opens a list wider. */
export async function rulesOf(deps: { rules: IAccessRuleStore }, ctx: AuthenticatedContext, listId: string): Promise<Result<AccessRule[], DomainError>> {
  return deps.rules.forList(ctx.tenant.tenantId, listId);
}

/** A live list the person may use, or "not found": a list no rule gives them does not exist for them (a field officer or partner needs a rule). */
export async function loadList(deps: { lists: IListReader; rules: IAccessRuleStore }, ctx: AuthenticatedContext, id: string): Promise<Result<StoredList, DomainError>> {
  if (!can(ctx, "project.view")) return fail(DomainError.forbidden("You cannot see lists"));
  const found = await deps.lists.findById(ctx.tenant.tenantId, id);
  if (!found.ok) return found;
  if (!found.value || found.value.retiredAt) return fail(DomainError.notFound("List", id));
  const rules = await rulesOf(deps, ctx, id);
  if (!rules.ok) return rules;
  if (!mayUseList(rules.value, actorOf(ctx))) return fail(DomainError.notFound("List", id));
  return ok(found.value);
}
