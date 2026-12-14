import type { PrismaClient } from "@prisma/client";
import type { IMemberParameters } from "@donordesk/application";
import type { Result, TenantId } from "@donordesk/domain";

const ok = <T>(value: T): Result<T> => ({ ok: true, value } as Result<T>);

/** Per-person project values (Phase 74.2): one row per person and key, replaced when set again. */
export class PrismaMemberParameters implements IMemberParameters {
  constructor(private readonly prisma: PrismaClient) {}

  async valuesFor(tenantId: TenantId, projectId: string, userId: string) {
    const rows = await this.prisma.memberParameter.findMany({ where: { tenantId: tenantId.toString(), projectId, userId } });
    return ok(Object.fromEntries(rows.map((r) => [r.key, r.value])));
  }

  async listByProject(tenantId: TenantId, projectId: string) {
    const rows = await this.prisma.memberParameter.findMany({ where: { tenantId: tenantId.toString(), projectId }, orderBy: [{ userId: "asc" }, { key: "asc" }] });
    const byUser = new Map<string, Record<string, string>>();
    for (const r of rows) byUser.set(r.userId, { ...(byUser.get(r.userId) ?? {}), [r.key]: r.value });
    return ok([...byUser].map(([userId, parameters]) => ({ userId, parameters })));
  }

  async set(tenantId: TenantId, projectId: string, userId: string, key: string, value: string) {
    const where = { tenantId_projectId_userId_key: { tenantId: tenantId.toString(), projectId, userId, key } };
    await this.prisma.memberParameter.upsert({ where, create: { tenantId: tenantId.toString(), projectId, userId, key, value }, update: { value } });
    return ok(undefined);
  }

  async remove(tenantId: TenantId, projectId: string, userId: string, key: string) {
    await this.prisma.memberParameter.deleteMany({ where: { tenantId: tenantId.toString(), projectId, userId, key } });
    return ok(undefined);
  }
}
