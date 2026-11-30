import { ok, err, DomainError, type FacilityField, type Result, type TenantId } from "@donordesk/domain";
import type { IFacilityFieldRepository } from "@donordesk/application";
import type { PrismaClient } from "@prisma/client";

const KINDS = new Set(["TEXT", "NUMBER", "YES_NO", "CHOICE", "DATE"]);

/** The organisation's facility fields (Phase 67) on its own row. Found by `tenantId`, never by primary key; a malformed stored entry is skipped. */
export class PrismaFacilityFieldRepository implements IFacilityFieldRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async find(tenantId: TenantId): Promise<Result<FacilityField[]>> {
    const org = await this.prisma.organization.findFirst({ where: { tenantId: tenantId.toString() }, select: { facilityFieldsJson: true } });
    const raw = org?.facilityFieldsJson;
    if (!Array.isArray(raw)) return ok([]);
    return ok(raw.flatMap((x) => {
      const f = x as Partial<FacilityField> | null;
      if (!f || typeof f.key !== "string" || typeof f.label !== "string" || typeof f.kind !== "string" || !KINDS.has(f.kind)) return [];
      return [{ key: f.key, label: f.label, kind: f.kind as FacilityField["kind"], ...(Array.isArray(f.options) ? { options: f.options.filter((o): o is string => typeof o === "string") } : {}), ...(Array.isArray(f.types) ? { types: f.types.filter((o): o is string => typeof o === "string") } : {}), ...(typeof f.unit === "string" ? { unit: f.unit } : {}) }];
    }));
  }

  async save(tenantId: TenantId, fields: FacilityField[]): Promise<Result<void>> {
    const r = await this.prisma.organization.updateMany({ where: { tenantId: tenantId.toString() }, data: { facilityFieldsJson: fields as unknown as object } });
    return r.count === 1 ? ok(undefined) : err(DomainError.notFound("Organization", tenantId.toString()));
  }
}
