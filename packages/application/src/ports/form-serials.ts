import type { Result, TenantId } from "@donordesk/domain";

/** The next serial number of a question on a form (Phase 74.5): atomic, so two writers never get the same one. */
export interface IFormSerials {
  next(tenantId: TenantId, formId: string, fieldKey: string): Promise<Result<number>>;
}
