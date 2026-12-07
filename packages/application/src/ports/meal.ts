import type { Result, TenantId } from "@donordesk/domain";

/**
 * One tenant-scoped record of the MEAL modules (Phase 70). Each kind has its own rules in the domain; storage is shared and narrow, so a new
 * kind needs no new table and the adapters never learn what a kind means.
 */
export const MEAL_KINDS = [
  "FEEDBACK", "FEEDBACK_LINK", "EVALUATION", "LEARNING", "QUAL_CODEBOOK", "QUAL_SOURCE", "DQA_CYCLE", "COHORT", "TRACKED_PERSON", "VISIT", "MAPPING",
] as const;
export type MealKind = (typeof MEAL_KINDS)[number];

export interface MealRecord {
  id: string;
  tenantId: TenantId;
  projectId: string;
  kind: MealKind;
  /** A short value the record can be filtered by (a case's state). */
  state: string | null;
  /** A lookup key that is not the id (the hash of a follow-up code or a link token). Unique per kind when set. */
  refKey: string | null;
  ownerId: string | null;
  doc: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

/** Reading. Narrow on purpose: a handler that only lists is given only this. */
export interface IMealRecordReader {
  get(tenantId: TenantId, id: string, kind: MealKind): Promise<Result<MealRecord | null>>;
  list(tenantId: TenantId, projectId: string, kind: MealKind): Promise<Result<MealRecord[]>>;
  /** Every record of a kind across the organisation: for the hourly reminders, which work through all projects at once. */
  listByKind(tenantId: TenantId, kind: MealKind): Promise<Result<MealRecord[]>>;
  /** Used by the public pages, where the organisation is not yet known: the key (a hash) is the only thing the visitor holds. */
  findByRefAnyTenant(kind: MealKind, refKey: string): Promise<Result<MealRecord | null>>;
}

export interface IMealRecordWriter {
  insert(r: MealRecord): Promise<Result<void>>;
  /** With an expected version the write happens only if nobody saved in between, else `false`. */
  update(r: MealRecord, expectedUpdatedAt?: Date): Promise<Result<boolean>>;
  remove(tenantId: TenantId, id: string, kind: MealKind): Promise<Result<void>>;
}

/** The role of a person in the organisation, so a case is assigned only to someone who may read it. */
export interface IPeopleRoles {
  roleOf(tenantId: TenantId, userId: string): Promise<Result<string | null>>;
}
