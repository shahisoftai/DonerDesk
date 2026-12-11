import { DomainError, Permissions, type Result, type Role } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { IAuditLogger, IClock, IIdGenerator } from "../../ports/core.js";
import type { IEntryHistory, IEntryReader, IEntryWriter, IListReader, IListWriter, StoredList } from "../../ports/records.js";

export const can = (ctx: AuthenticatedContext, p: Parameters<typeof Permissions.can>[1]): boolean => Permissions.can(ctx.tenant.role as Role, p);
export const fail = <T>(error: DomainError): Result<T, DomainError> => ({ ok: false, error });
export const ok = <T>(value: T): Result<T, DomainError> => ({ ok: true, value });

export interface ListDeps { lists: IListReader; listWriter: IListWriter; audit: IAuditLogger; clock: IClock; ids: IIdGenerator }
export interface EntryDeps { lists: IListReader; entries: IEntryReader; writer: IEntryWriter; history: IEntryHistory; audit: IAuditLogger; clock: IClock; ids: IIdGenerator }

/** A live list the person may see, or "not found". Reading lists needs only `project.view`; who sees which entries is 72.5. */
export async function loadList(deps: { lists: IListReader }, ctx: AuthenticatedContext, id: string): Promise<Result<StoredList, DomainError>> {
  if (!can(ctx, "project.view")) return fail(DomainError.forbidden("You cannot see lists"));
  const found = await deps.lists.findById(ctx.tenant.tenantId, id);
  if (!found.ok) return found;
  if (!found.value || found.value.retiredAt) return fail(DomainError.notFound("List", id));
  return ok(found.value);
}
