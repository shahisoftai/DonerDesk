import { DomainError, type Result } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { IMemberParameters } from "../../ports/member-parameters.js";
import { can, fail } from "./assessment-common.js";

/** The person's own parameter values on a project, or none when the store is absent or fails (a rule that needs one then gives nothing). */
export async function parametersOf(store: IMemberParameters | undefined, ctx: AuthenticatedContext, projectId: string): Promise<Record<string, string> | undefined> {
  if (!store) return undefined;
  const read = await store.valuesFor(ctx.tenant.tenantId, projectId, ctx.tenant.userId);
  return read.ok ? read.value : {};
}

/** The people of a project and the values they carry, for the people screen. Needs the right to change the project. */
export class ListMemberParametersHandler {
  constructor(private readonly store: IMemberParameters) {}
  async handle(ctx: AuthenticatedContext, projectId: string): Promise<Result<Array<{ userId: string; parameters: Record<string, string> }>, DomainError>> {
    if (!can(ctx, "project.edit")) return fail(DomainError.forbidden("You cannot see the values set for people"));
    return this.store.listByProject(ctx.tenant.tenantId, projectId);
  }
}
