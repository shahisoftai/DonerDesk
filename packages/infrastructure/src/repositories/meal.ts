import type { PrismaClient } from "@prisma/client";
import { DomainError, TenantId, type Result } from "@donordesk/domain";
import type { IMealRecordReader, IMealRecordWriter, IPeopleRoles, MealKind, MealRecord } from "@donordesk/application";

type Row = NonNullable<Awaited<ReturnType<PrismaClient["mealRecord"]["findFirst"]>>>;
const fail = (e: unknown): { ok: false; error: DomainError } => ({ ok: false, error: DomainError.validation(e instanceof Error ? e.message : "The record could not be saved.") });
const toRecord = (r: Row): MealRecord => ({ id: r.id, tenantId: TenantId.create(r.tenantId), projectId: r.projectId, kind: r.kind as MealKind, state: r.state, refKey: r.refKey, ownerId: r.ownerId, doc: JSON.parse(r.docJson) as Record<string, unknown>, createdAt: r.createdAt, updatedAt: r.updatedAt });

/** The one adapter behind both narrow MEAL ports. It never reads a document's meaning: it stores and finds by tenant, project, kind and key. */
export class PrismaMealRecordRepository implements IMealRecordReader, IMealRecordWriter {
  constructor(private readonly prisma: PrismaClient) {}

  async get(tenantId: TenantId, id: string, kind: MealKind): Promise<Result<MealRecord | null>> {
    try { const r = await this.prisma.mealRecord.findFirst({ where: { id, kind, tenantId: tenantId.toString() } }); return { ok: true, value: r ? toRecord(r) : null }; } catch (e) { return fail(e); }
  }
  async list(tenantId: TenantId, projectId: string, kind: MealKind): Promise<Result<MealRecord[]>> {
    try { const rows = await this.prisma.mealRecord.findMany({ where: { tenantId: tenantId.toString(), projectId, kind }, orderBy: { createdAt: "asc" } }); return { ok: true, value: rows.map(toRecord) }; } catch (e) { return fail(e); }
  }
  async listByKind(tenantId: TenantId, kind: MealKind): Promise<Result<MealRecord[]>> {
    try { const rows = await this.prisma.mealRecord.findMany({ where: { tenantId: tenantId.toString(), kind }, orderBy: { createdAt: "asc" } }); return { ok: true, value: rows.map(toRecord) }; } catch (e) { return fail(e); }
  }
  /** Only the public pages call this, on the admin connection: the visitor holds a hash and no organisation. */
  async findByRefAnyTenant(kind: MealKind, refKey: string): Promise<Result<MealRecord | null>> {
    try { const r = await this.prisma.mealRecord.findFirst({ where: { kind, refKey } }); return { ok: true, value: r ? toRecord(r) : null }; } catch (e) { return fail(e); }
  }
  async insert(r: MealRecord): Promise<Result<void>> {
    try {
      await this.prisma.mealRecord.create({ data: { id: r.id, tenantId: r.tenantId.toString(), projectId: r.projectId, kind: r.kind, state: r.state, refKey: r.refKey, ownerId: r.ownerId, docJson: JSON.stringify(r.doc), createdAt: r.createdAt, updatedAt: r.updatedAt } });
      return { ok: true, value: undefined };
    } catch (e) { return fail(e); }
  }
  async update(r: MealRecord, expectedUpdatedAt?: Date): Promise<Result<boolean>> {
    try {
      const done = await this.prisma.mealRecord.updateMany({ where: { id: r.id, kind: r.kind, tenantId: r.tenantId.toString(), ...(expectedUpdatedAt ? { updatedAt: expectedUpdatedAt } : {}) }, data: { state: r.state, ownerId: r.ownerId, docJson: JSON.stringify(r.doc), updatedAt: r.updatedAt } });
      return { ok: true, value: done.count > 0 };
    } catch (e) { return fail(e); }
  }
  async remove(tenantId: TenantId, id: string, kind: MealKind): Promise<Result<void>> {
    try { await this.prisma.mealRecord.deleteMany({ where: { id, kind, tenantId: tenantId.toString() } }); return { ok: true, value: undefined }; } catch (e) { return fail(e); }
  }
}

/** A person's role, read from the organisation's user list. */
export class PrismaPeopleRoles implements IPeopleRoles {
  constructor(private readonly prisma: PrismaClient) {}
  async roleOf(tenantId: TenantId, userId: string): Promise<Result<string | null>> {
    try { const u = await this.prisma.user.findFirst({ where: { id: userId, tenantId: tenantId.toString(), status: "ACTIVE" }, select: { role: true } }); return { ok: true, value: u?.role ?? null }; } catch (e) { return fail(e); }
  }
}
