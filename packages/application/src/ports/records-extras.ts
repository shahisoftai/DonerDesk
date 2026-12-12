import type { AccessRule, Automation, DomainError, EntryLock, Result, TenantId } from "@donordesk/domain";

/** Who can see what, per list (Phase 72.5). Replaced as a whole by a designer. */
export interface IAccessRuleStore {
  forList(tenantId: TenantId, listId: string): Promise<Result<AccessRule[], DomainError>>;
  replace(tenantId: TenantId, listId: string, rules: ReadonlyArray<AccessRule>): Promise<Result<void, DomainError>>;
}

/** Closed periods and rules, per list (Phase 72.4). */
export interface ILockStore {
  forList(tenantId: TenantId, listId: string): Promise<Result<EntryLock[], DomainError>>;
  replace(tenantId: TenantId, listId: string, locks: ReadonlyArray<EntryLock>): Promise<Result<void, DomainError>>;
}

export interface StoredAutomation extends Automation { tenantId: TenantId; createdById: string; createdAt: Date; lastRunAt?: Date | undefined; lastError?: string | undefined }
export interface AutomationRunRow { automationId: string; entryId: string; at: Date; ok: boolean; note: string }

/** "When ... then ..." rules and their run log (Phase 72.6). */
export interface IAutomationStore {
  forList(tenantId: TenantId, listId: string): Promise<Result<StoredAutomation[], DomainError>>;
  all(tenantId: TenantId): Promise<Result<StoredAutomation[], DomainError>>;
  save(a: StoredAutomation): Promise<Result<void, DomainError>>;
  remove(tenantId: TenantId, id: string): Promise<Result<void, DomainError>>;
  log(tenantId: TenantId, row: AutomationRunRow): Promise<Result<void, DomainError>>;
  runs(tenantId: TenantId, automationId: string, limit: number): Promise<Result<AutomationRunRow[], DomainError>>;
  /** A date rule that already ran for this entry on this day is never run twice. */
  ranToday(tenantId: TenantId, automationId: string, entryId: string, day: string): Promise<Result<boolean, DomainError>>;
}

export interface StoredEntryLink { id: string; tenantId: TenantId; listId: string; label: string; tokenHash: string; createdById: string; createdAt: Date; expiresAt: Date; revokedAt?: Date | undefined }

/** Public "add an entry" links (Phase 72.3): only a hash of the token is kept. */
export interface IEntryLinkStore {
  create(l: StoredEntryLink): Promise<Result<void, DomainError>>;
  findByTokenHash(hash: string): Promise<Result<StoredEntryLink | null, DomainError>>;
  forList(tenantId: TenantId, listId: string): Promise<Result<StoredEntryLink[], DomainError>>;
  revoke(tenantId: TenantId, id: string, at: Date): Promise<Result<void, DomainError>>;
}
