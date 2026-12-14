import { DomainError, checkParameter, type Result } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { IAuditLogger } from "../../ports/core.js";
import type { IMemberParameters } from "../../ports/member-parameters.js";
import type { IProjectMemberRepository } from "../../ports/project-members.js";
import { can, fail, ok } from "./assessment-common.js";

export class RemoveMemberParameterHandler {
  constructor(private readonly store: IMemberParameters, private readonly audit: IAuditLogger) {}
  async handle(ctx: AuthenticatedContext, projectId: string, userId: string, key: string): Promise<Result<void, DomainError>> {
    if (!can(ctx, "project.edit")) return fail(DomainError.forbidden("You cannot remove values set for people"));
    const gone = await this.store.remove(ctx.tenant.tenantId, projectId, userId, key);
    if (!gone.ok) return gone;
    await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "project.member_parameter_removed", entityType: "project_member", entityId: userId, projectId, systemNote: `value of "${key}"` });
    return ok(undefined);
  }
}
