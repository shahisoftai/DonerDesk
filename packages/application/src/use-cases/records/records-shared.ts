import { DomainError, Permissions, type AccessRule, type Actor, type EntryEvent, type Result, type Role } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { IAuditLogger, IClock, IIdGenerator } from "../../ports/core.js";
import type { IEntryHistory, IEntryReader, IEntryWriter, IListReader, IListWriter, StoredEntry, StoredList } from "../../ports/records.js";
import type { IAccessRuleStore, ILockStore } from "../../ports/records-extras.js";

export const can = (ctx: AuthenticatedContext, p: Parameters<typeof Permissions.can>[1]): boolean => Permissions.can(ctx.tenant.role as Role, p);
export const fail = <T>(error: DomainError): Result<T, DomainError> => ({ ok: false, error });
export const ok = <T>(value: T): Result<T, DomainError> => ({ ok: true, value });

export interface ListDeps { lists: IListReader; listWriter: IListWriter; audit: IAuditLogger; clock: IClock; ids: IIdGenerator }
/** Something done after an entry was written (automations). It never fails the write. */
export interface EntryWriteHook { after(ctx: AuthenticatedContext, list: StoredList, event: EntryEvent, entry: StoredEntry, chain: number): Promise<void> }

export interface EntryDeps {
  lists: IListReader; entries: IEntryReader; writer: IEntryWriter; history: IEntryHistory; audit: IAuditLogger; clock: IClock; ids: IIdGenerator;
  /** Who can see what, and closed periods: absent = none are set up (as before Phase 72.4). */
  rules?: IAccessRuleStore | undefined; locks?: ILockStore | undefined; hooks?: ReadonlyArray<EntryWriteHook> | undefined;
}

/** The person as the access rules see them. An administrator is never held to a rule. */
export const actorOf = (ctx: AuthenticatedContext): Actor => ({ userId: ctx.tenant.userId, role: ctx.tenant.role as string, unrestricted: ctx.tenant.role === "ADMIN" });

/** A list's access rules; none when the store is not set up or the read fails (a failed read never opens a list wider: callers treat it as empty only for reads they would allow anyway). */
export async function rulesOf(deps: { rules?: IAccessRuleStore | undefined }, ctx: AuthenticatedContext, listId: string): Promise<Result<AccessRule[], DomainError>> {
  return deps.rules ? deps.rules.forList(ctx.tenant.tenantId, listId) : ok([]);
}

/** A live list the person may see, or "not found". Reading lists needs only `project.view`; who sees which entries is 72.5. */
export async function loadList(deps: { lists: IListReader }, ctx: AuthenticatedContext, id: string): Promise<Result<StoredList, DomainError>> {
  if (!can(ctx, "project.view")) return fail(DomainError.forbidden("You cannot see lists"));
  const found = await deps.lists.findById(ctx.tenant.tenantId, id);
  if (!found.ok) return found;
  if (!found.value || found.value.retiredAt) return fail(DomainError.notFound("List", id));
  return ok(found.value);
}
