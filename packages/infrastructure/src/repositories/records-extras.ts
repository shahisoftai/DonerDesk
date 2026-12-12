import type { PrismaClient } from "@prisma/client";
import { DomainError, TenantId, type AccessRule, type EntryLock, type Result } from "@donordesk/domain";
import type { AutomationRunRow, IAccessRuleStore, IAutomationStore, IEntryLinkStore, ILockStore, StoredAutomation, StoredEntryLink } from "@donordesk/application";

const fail = (e: unknown): { ok: false; error: DomainError } => ({ ok: false, error: DomainError.validation(e instanceof Error ? e.message : "It could not be saved.") });
const okv = <T>(value: T): Result<T, DomainError> => ({ ok: true, value });

/** Access rules and closed periods: one document per list and kind, replaced whole. */
/** Hands out the two small ports (access rules, closed periods) over one table. */
export class PrismaListSettings {
  constructor(private readonly prisma: PrismaClient) {}
  private async read<T>(tenantId: TenantId, listId: string, kind: "ACCESS" | "LOCKS"): Promise<Result<T[], DomainError>> {
    try { const r = await this.prisma.listSetting.findFirst({ where: { listId, kind, tenantId: tenantId.toString() } }); return okv(r ? (JSON.parse(r.docJson) as T[]) : []); } catch (e) { return fail(e); }
  }
  private async write(tenantId: TenantId, listId: string, kind: "ACCESS" | "LOCKS", doc: unknown): Promise<Result<void, DomainError>> {
    try {
      await this.prisma.listSetting.upsert({ where: { tenantId_listId_kind: { tenantId: tenantId.toString(), listId, kind } }, create: { tenantId: tenantId.toString(), listId, kind, docJson: JSON.stringify(doc) }, update: { docJson: JSON.stringify(doc) } });
      return okv(undefined);
    } catch (e) { return fail(e); }
  }
  accessRules(): IAccessRuleStore { return { forList: (t, l) => this.read<AccessRule>(t, l, "ACCESS"), replace: (t, l, r) => this.write(t, l, "ACCESS", r) }; }
  locks(): ILockStore { return { forList: (t, l) => this.read<EntryLock>(t, l, "LOCKS"), replace: (t, l, r) => this.write(t, l, "LOCKS", r) }; }
}

export class PrismaAutomationStore implements IAutomationStore {
  constructor(private readonly prisma: PrismaClient) {}
  private toStored(r: { id: string; tenantId: string; listId: string; docJson: string; createdById: string; createdAt: Date; lastRunAt: Date | null }): StoredAutomation {
    return { ...(JSON.parse(r.docJson) as StoredAutomation), id: r.id, tenantId: TenantId.create(r.tenantId), listId: r.listId, createdById: r.createdById, createdAt: r.createdAt, lastRunAt: r.lastRunAt ?? undefined };
  }
  async forList(tenantId: TenantId, listId: string): Promise<Result<StoredAutomation[], DomainError>> {
    try { return okv((await this.prisma.listAutomation.findMany({ where: { tenantId: tenantId.toString(), listId }, orderBy: { createdAt: "asc" } })).map((r) => this.toStored(r))); } catch (e) { return fail(e); }
  }
  async all(tenantId: TenantId): Promise<Result<StoredAutomation[], DomainError>> {
    try { return okv((await this.prisma.listAutomation.findMany({ where: { tenantId: tenantId.toString() } })).map((r) => this.toStored(r))); } catch (e) { return fail(e); }
  }
  async save(a: StoredAutomation): Promise<Result<void, DomainError>> {
    const { id, tenantId, listId, createdById, createdAt, lastRunAt: _l, lastError: _e, ...doc } = a;
    try {
      await this.prisma.listAutomation.upsert({ where: { id }, create: { id, tenantId: tenantId.toString(), listId, docJson: JSON.stringify(doc), createdById, createdAt }, update: { docJson: JSON.stringify(doc) } });
      return okv(undefined);
    } catch (e) { return fail(e); }
  }
  async remove(tenantId: TenantId, id: string): Promise<Result<void, DomainError>> {
    try { await this.prisma.listAutomation.deleteMany({ where: { id, tenantId: tenantId.toString() } }); return okv(undefined); } catch (e) { return fail(e); }
  }
  async log(tenantId: TenantId, row: AutomationRunRow): Promise<Result<void, DomainError>> {
    try {
      await this.prisma.listAutomationRun.create({ data: { id: `${row.automationId}-${row.at.getTime()}-${Math.random().toString(36).slice(2, 8)}`, tenantId: tenantId.toString(), automationId: row.automationId, entryId: row.entryId, day: row.at.toISOString().slice(0, 10), at: row.at, ok: row.ok, note: row.note.slice(0, 500) } });
      await this.prisma.listAutomation.updateMany({ where: { id: row.automationId, tenantId: tenantId.toString() }, data: { lastRunAt: row.at } });
      return okv(undefined);
    } catch (e) { return fail(e); }
  }
  async runs(tenantId: TenantId, automationId: string, limit: number): Promise<Result<AutomationRunRow[], DomainError>> {
    try { return okv((await this.prisma.listAutomationRun.findMany({ where: { tenantId: tenantId.toString(), automationId }, orderBy: { at: "desc" }, take: limit })).map((r) => ({ automationId: r.automationId, entryId: r.entryId, at: r.at, ok: r.ok, note: r.note }))); } catch (e) { return fail(e); }
  }
  async ranToday(tenantId: TenantId, automationId: string, entryId: string, day: string): Promise<Result<boolean, DomainError>> {
    try { return okv((await this.prisma.listAutomationRun.count({ where: { tenantId: tenantId.toString(), automationId, entryId, day } })) > 0); } catch (e) { return fail(e); }
  }
}

export class PrismaEntryLinkStore implements IEntryLinkStore {
  constructor(private readonly prisma: PrismaClient) {}
  private toLink(r: NonNullable<Awaited<ReturnType<PrismaClient["recordFormLink"]["findFirst"]>>>): StoredEntryLink {
    return { id: r.id, tenantId: TenantId.create(r.tenantId), listId: r.listId, label: r.label, tokenHash: r.tokenHash, createdById: r.createdById, createdAt: r.createdAt, expiresAt: r.expiresAt, revokedAt: r.revokedAt ?? undefined };
  }
  async create(l: StoredEntryLink): Promise<Result<void, DomainError>> {
    try { await this.prisma.recordFormLink.create({ data: { id: l.id, tenantId: l.tenantId.toString(), listId: l.listId, label: l.label, tokenHash: l.tokenHash, createdById: l.createdById, createdAt: l.createdAt, expiresAt: l.expiresAt } }); return okv(undefined); } catch (e) { return fail(e); }
  }
  async findByTokenHash(hash: string): Promise<Result<StoredEntryLink | null, DomainError>> {
    try { const r = await this.prisma.recordFormLink.findUnique({ where: { tokenHash: hash } }); return okv(r ? this.toLink(r) : null); } catch (e) { return fail(e); }
  }
  async forList(tenantId: TenantId, listId: string): Promise<Result<StoredEntryLink[], DomainError>> {
    try { return okv((await this.prisma.recordFormLink.findMany({ where: { tenantId: tenantId.toString(), listId }, orderBy: { createdAt: "desc" } })).map((r) => this.toLink(r))); } catch (e) { return fail(e); }
  }
  async revoke(tenantId: TenantId, id: string, at: Date): Promise<Result<void, DomainError>> {
    try { await this.prisma.recordFormLink.updateMany({ where: { id, tenantId: tenantId.toString() }, data: { revokedAt: at } }); return okv(undefined); } catch (e) { return fail(e); }
  }
}
