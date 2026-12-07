import { DomainError, type Result, type TenantId } from "@donordesk/domain";
import type { IClock, IIdGenerator } from "../ports/core.js";
import type { IMealRecordReader, IMealRecordWriter, MealKind, MealRecord } from "../ports/meal.js";

const fail = <T>(error: DomainError): Result<T, DomainError> => ({ ok: false, error });
export const CONFLICT = "Someone else has changed this since you opened it. Nothing was saved. Reload to see their version, then make your change again.";

/** Typed documents over the narrow MEAL ports: creates, loads (checking the project) and saves with the version that was read. */
export class MealDocs<T extends object> {
  constructor(readonly kind: MealKind, private readonly reader: IMealRecordReader, private readonly writer: IMealRecordWriter, private readonly ids: IIdGenerator, private readonly clock: IClock) {}

  async create(tenantId: TenantId, projectId: string, doc: T, extra: { id?: string; state?: string | null; refKey?: string | null; ownerId?: string | null } = {}): Promise<Result<MealRecord, DomainError>> {
    const now = this.clock.now();
    const rec: MealRecord = { id: extra.id ?? this.ids.generate(), tenantId, projectId, kind: this.kind, state: extra.state ?? null, refKey: extra.refKey ?? null, ownerId: extra.ownerId ?? null, doc: doc as Record<string, unknown>, createdAt: now, updatedAt: now };
    const done = await this.writer.insert(rec);
    return done.ok ? { ok: true, value: rec } : done;
  }

  async load(tenantId: TenantId, projectId: string, id: string): Promise<Result<MealRecord, DomainError>> {
    const found = await this.reader.get(tenantId, id, this.kind);
    if (!found.ok) return found;
    return found.value && found.value.projectId === projectId ? { ok: true, value: found.value } : fail(DomainError.notFound("Record", id));
  }

  async list(tenantId: TenantId, projectId: string): Promise<Result<MealRecord[], DomainError>> { return this.reader.list(tenantId, projectId, this.kind); }

  /** Saves a changed document against the version that was read. A save over someone else's change is refused, nothing merged. */
  async save(rec: MealRecord, doc: T, extra: { state?: string | null } = {}): Promise<Result<MealRecord, DomainError>> {
    const next: MealRecord = { ...rec, doc: doc as Record<string, unknown>, state: extra.state === undefined ? rec.state : extra.state, updatedAt: this.clock.now() };
    const done = await this.writer.update(next, rec.updatedAt);
    if (!done.ok) return done;
    return done.value ? { ok: true, value: next } : fail(DomainError.conflict(CONFLICT));
  }

  async remove(tenantId: TenantId, id: string) { return this.writer.remove(tenantId, id, this.kind); }
  docOf(rec: MealRecord): T { return rec.doc as T; }
}
