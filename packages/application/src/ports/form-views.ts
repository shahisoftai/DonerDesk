import type { FormView, Result, TenantId } from "@donordesk/domain";

/** Saved views of a form's records (Phase 74.7). */
export interface IFormViews {
  /** Every view of the form; who may see which is decided by the handler. */
  listByForm(tenantId: TenantId, formId: string): Promise<Result<FormView[]>>;
  findById(tenantId: TenantId, id: string): Promise<Result<FormView | null>>;
  save(tenantId: TenantId, view: FormView): Promise<Result<void>>;
  remove(tenantId: TenantId, id: string): Promise<Result<void>>;
}
