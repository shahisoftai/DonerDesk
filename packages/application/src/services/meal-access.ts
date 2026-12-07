import { DomainError, Permissions, type Permission, type Result, type Role } from "@donordesk/domain";
import type { AuthenticatedContext } from "../context.js";
import type { VisibleProjects } from "./visible-projects.js";

const fail = <T>(error: DomainError): Result<T, DomainError> => ({ ok: false, error });

/** The one check every MEAL handler starts with: the person holds the permission and can see the project. A project they cannot see is "not found". */
export class MealAccess {
  constructor(private readonly visible: Pick<VisibleProjects, "for">) {}

  static can(ctx: AuthenticatedContext, permission: Permission): boolean { return Permissions.can(ctx.tenant.role as Role, permission); }

  async require(ctx: AuthenticatedContext, projectId: string, permission: Permission, deny: string): Promise<Result<true, DomainError>> {
    if (!MealAccess.can(ctx, permission)) return fail(DomainError.forbidden(deny));
    const mine = await this.visible.for(ctx);
    if (!mine.ok) return mine;
    return mine.value.some((p) => p.id === projectId) ? { ok: true, value: true } : fail(DomainError.notFound("Project", projectId));
  }
}
