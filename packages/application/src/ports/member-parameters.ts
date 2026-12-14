import type { Result, TenantId } from "@donordesk/domain";

/**
 * Per-person values for a project that access rules compare an answer with (Phase 74.2). One narrow port: reading a person's values,
 * listing a project's, setting one and removing one.
 */
export interface IMemberParameters {
  valuesFor(tenantId: TenantId, projectId: string, userId: string): Promise<Result<Record<string, string>>>;
  listByProject(tenantId: TenantId, projectId: string): Promise<Result<Array<{ userId: string; parameters: Record<string, string> }>>>;
  set(tenantId: TenantId, projectId: string, userId: string, key: string, value: string): Promise<Result<void>>;
  remove(tenantId: TenantId, projectId: string, userId: string, key: string): Promise<Result<void>>;
}
