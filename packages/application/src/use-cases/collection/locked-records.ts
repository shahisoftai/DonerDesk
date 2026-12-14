import { DomainError, lockedBy, type Result, type TenantId } from "@donordesk/domain";
import type { CollectionRecordStatus, ICollectionFormRepository, ICollectionRecordRepository, StoredCollectionRecord } from "../../ports/collection.js";

/**
 * Closed periods for forms (Phase 74.3a). It wraps the record store, so the member route, the public link, the record-sheet import,
 * connectors, offline sync and the API are all held to it without each knowing. A record whose answers fall under an active lock is not
 * added; a manager reopens the period (turns the lock off, audited) and the same record is then accepted. Reviewing a record already in
 * is never blocked, so a reviewer can still accept or return what arrived before the close.
 */
export class LockedCollectionRecords implements ICollectionRecordRepository {
  constructor(private readonly inner: ICollectionRecordRepository, private readonly forms: Pick<ICollectionFormRepository, "findById">) {}

  async createOnce(record: StoredCollectionRecord): Promise<Result<{ record: StoredCollectionRecord; created: boolean }>> {
    if (record.status !== "REJECTED") {
      const form = await this.forms.findById(record.formId, record.tenantId);
      if (!form.ok) return form;
      const lock = form.value?.definition.locks ? lockedBy(form.value.definition.locks, record.answers) : null;
      if (lock) {
        // A repeat of an id that is already stored is still a repeat, not a new record into a closed period.
        const existing = await this.inner.findById(record.id, record.tenantId);
        if (existing.ok && existing.value) return this.inner.createOnce(record);
        return { ok: false, error: DomainError.conflict(`This record falls in a closed period: ${lock.reason}`, { code: "FORM_LOCKED", lockId: lock.id }) };
      }
    }
    return this.inner.createOnce(record);
  }

  update(record: StoredCollectionRecord) { return this.inner.update(record); }
  findById(id: string, tenantId: TenantId) { return this.inner.findById(id, tenantId); }
  listByForm(formId: string, tenantId: TenantId, status?: CollectionRecordStatus) { return this.inner.listByForm(formId, tenantId, status); }
  countByStatus(formId: string, tenantId: TenantId) { return this.inner.countByStatus(formId, tenantId); }
  listByPlace(formId: string, placeId: string, tenantId: TenantId) { return this.inner.listByPlace(formId, placeId, tenantId); }
}
