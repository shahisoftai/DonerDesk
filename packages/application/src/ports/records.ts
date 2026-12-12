import type { DomainError, EntryReviewState, ReadClause, RecordList, RepeatKey, Result, TenantId } from "@donordesk/domain";
import type { EntryLink } from "@donordesk/domain";

/** A list as stored: the design plus who made it and its version (a save quotes the version it started from). */
export interface StoredList extends RecordList {
  tenantId: TenantId;
  version: number;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
  retiredAt?: Date | undefined;
}

export type EntryState = "LIVE" | "RETIRED";

export interface StoredEntry {
  id: string;
  tenantId: TenantId;
  listId: string;
  values: Record<string, unknown>;
  state: EntryState;
  /** Set only for a list with review; absent otherwise. */
  reviewState?: EntryReviewState | undefined;
  version: number;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}

/** How an entry arrived, recorded in its history ("Added in the form", "Imported"). One word per path; nothing branches on it. */
export type EntryVia = "FORM" | "TABLE" | "IMPORT" | "LINK" | "API" | "OFFLINE" | "AUTOMATION" | "CHANGE";

export interface EntryHistoryRow {
  entryId: string;
  version: number;
  actorId: string;
  via: EntryVia;
  at: Date;
  /** Field by field: what it was and what it became (absent = not set). */
  changes: ReadonlyArray<{ path: string; from?: unknown; to?: unknown }>;
  note?: string | undefined;
}

/** Interface segregation: a handler that only reads lists never receives a writer. */
export interface IListReader {
  findById(tenantId: TenantId, id: string): Promise<Result<StoredList | null, DomainError>>;
  listAll(tenantId: TenantId): Promise<Result<StoredList[], DomainError>>;
}

export interface IListWriter {
  create(list: StoredList): Promise<Result<void, DomainError>>;
  /** Refused as a conflict when the stored version is not `expectedVersion`. */
  update(list: StoredList, expectedVersion: number): Promise<Result<void, DomainError>>;
}

export interface EntryQuery {
  search?: string | undefined;
  state?: EntryState | "ALL" | undefined;
  /** Only entries whose answer to `field` is `equals` (narrowing a picker, or a linked-entries view). */
  where?: { field: string; equals: unknown } | undefined;
  /** Who may see which entries (Phase 72.5): an entry matching any clause is shown; absent = no restriction; `[]` = none. */
  restrict?: ReadonlyArray<ReadClause> | undefined;
  limit: number;
  offset: number;
}

export interface IEntryReader {
  findById(tenantId: TenantId, id: string): Promise<Result<StoredEntry | null, DomainError>>;
  query(tenantId: TenantId, listId: string, q: EntryQuery): Promise<Result<{ entries: StoredEntry[]; total: number }, DomainError>>;
  /** Of these ids, the ones that are entries of `listId` (live or retired). */
  existing(tenantId: TenantId, listId: string, ids: ReadonlyArray<string>): Promise<Result<Set<string>, DomainError>>;
  /** Entries pointing at this one, counted per pointing list and question ("12 visits"). */
  /** Live entries whose answers point at this entry (to re-point them when two entries are merged). */
  referencing(tenantId: TenantId, entryId: string): Promise<Result<StoredEntry[], DomainError>>;
  linkedCounts(tenantId: TenantId, entryId: string): Promise<Result<Array<{ listId: string; path: string; count: number }>, DomainError>>;
}

/** Why a save was refused by the store: another entry holds a "no repeats" key, or the entry changed since it was read. */
export type EntrySaveConflict = { kind: "REPEAT"; ruleId: string; otherEntryId: string } | { kind: "STALE" };

export interface EntryWrite {
  entry: StoredEntry;
  repeatKeys: ReadonlyArray<RepeatKey>;
  links: ReadonlyArray<EntryLink>;
  history: EntryHistoryRow;
  /** Absent for a new entry. */
  expectedVersion?: number | undefined;
}

/** The store writes the entry, its "no repeats" keys, its links and its history in one transaction, or nothing. */
export interface IEntryWriter {
  save(write: EntryWrite): Promise<Result<{ conflict?: EntrySaveConflict }, DomainError>>;
}

export interface IEntryHistory {
  forEntry(tenantId: TenantId, entryId: string): Promise<Result<EntryHistoryRow[], DomainError>>;
}
