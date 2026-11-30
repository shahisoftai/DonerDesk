import type { FacilityField, Result, TenantId } from "@donordesk/domain";

/** An organisation's own facility fields (Phase 67), kept on the organisation row beside its facility types. */
export interface IFacilityFieldRepository {
  find(tenantId: TenantId): Promise<Result<FacilityField[]>>;
  save(tenantId: TenantId, fields: FacilityField[]): Promise<Result<void>>;
}
