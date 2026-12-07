import { Permissions, type Permission, type TenantId } from "@donordesk/domain";
import type { IProjectMemberRepository } from "../ports/project-members.js";
import type { IUserRepository } from "../ports/identity.js";

/** Who should hear about a case: people who may handle it, or (for a sensitive case) only people named for those. */
export interface IFeedbackAudience {
  /** User ids, never the person who caused the change. Administrators are included without being members: they see every project. */
  recipients(tenantId: TenantId, projectId: string, permission: Extract<Permission, "feedback.handle" | "feedback.sensitive">, except?: string): Promise<string[]>;
}

export class FeedbackAudience implements IFeedbackAudience {
  constructor(private readonly members: IProjectMemberRepository, private readonly users: IUserRepository) {}

  async recipients(tenantId: TenantId, projectId: string, permission: "feedback.handle" | "feedback.sensitive", except?: string): Promise<string[]> {
    const [members, users] = await Promise.all([this.members.findByProject(projectId, tenantId), this.users.listByTenant(tenantId)]);
    if (!members.ok || !users.ok) return [];
    const onProject = new Set(members.value.filter((m) => m.status === "ACTIVE").map((m) => m.userId));
    return users.value
      .filter((u) => u.status === "ACTIVE" && (onProject.has(u.id.toString()) || u.role === "ADMIN") && Permissions.can(u.role, permission) && u.id.toString() !== except)
      .map((u) => u.id.toString());
  }
}
