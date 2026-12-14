import { DomainError, checkParameter, type Result } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { IAuditLogger } from "../../ports/core.js";
import type { IMemberParameters } from "../../ports/member-parameters.js";
import type { IProjectMemberRepository } from "../../ports/project-members.js";
import { can, fail, ok } from "./assessment-common.js";

/** Sets one value for one member of the project. Only an active member can carry a value. Audited with the key, never the value. */
export class SetMemberParameterHandler {
  constructor(private readonly store: IMemberParameters, private readonly members: IProjectMemberRepository, private readonly audit: IAuditLogger) {}
  async handle(ctx: AuthenticatedContext, projectId: string, userId: string, key: string, value: string): Promise<Result<void, DomainError>> {
    if (!can(ctx, "project.edit")) return fail(DomainError.forbidden("You cannot set values for people"));
    const member = await this.members.findByUserAndProject(projectId, userId, ctx.tenant.tenantId);
    if (!member.ok) return member;
    if (!member.value) return fail(DomainError.notFound("Member", userId));
    const current = await this.store.valuesFor(ctx.tenant.tenantId, projectId, userId);
    if (!current.ok) return current;
    const problem = checkParameter(key, value, Object.keys(current.value));
    if (problem) return fail(DomainError.validation(problem.message));
    const saved = await this.store.set(ctx.tenant.tenantId, projectId, userId, key, value.trim());
    if (!saved.ok) return saved;
    await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "project.member_parameter_set", entityType: "project_member", entityId: userId, projectId, systemNote: `value of "${key}"` });
    return ok(undefined);
  }
}
