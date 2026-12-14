import type { PrismaClient } from "@prisma/client";
import type { IFormSerials } from "@donordesk/application";
import type { Result, TenantId } from "@donordesk/domain";

/** One counter per serial-number question (Phase 74.5). The upsert increments inside the database, so two writers never read the same number. */
export class PrismaFormSerials implements IFormSerials {
  constructor(private readonly prisma: PrismaClient) {}

  async next(tenantId: TenantId, formId: string, fieldKey: string): Promise<Result<number>> {
    const row = await this.prisma.formSerial.upsert({
      where: { tenantId_formId_fieldKey: { tenantId: tenantId.toString(), formId, fieldKey } },
      create: { tenantId: tenantId.toString(), formId, fieldKey, last: 1 },
      update: { last: { increment: 1 } },
    });
    return { ok: true, value: row.last } as Result<number>;
  }
}
