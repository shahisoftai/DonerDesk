import { DomainError, formRepeatKeys, formRepeatSentence, type Result, type TenantId } from "@donordesk/domain";
import type { CollectionRecordStatus, ICollectionFormRepository, ICollectionRecordRepository, IFormUniqueKeys, StoredCollectionRecord } from "../../ports/collection.js";

/**
 * The one place a form record's "no repeats" keys are claimed (Phase 73.1). It wraps the record store, so the member route, the public
 * link, the record-sheet import, connectors, offline sync and the API are all held to it without each knowing. A form with no rule costs
 * one form read and nothing else. The database decides a race: exactly one of two writers claims a key.
 */
export class ClaimingCollectionRecords implements ICollectionRecordRepository {
  constructor(private readonly inner: ICollectionRecordRepository, private readonly forms: ICollectionFormRepository, private readonly keys: IFormUniqueKeys) {}

  private async claim(record: StoredCollectionRecord): Promise<Result<void, DomainError>> {
    const form = await this.forms.findById(record.formId, record.tenantId);
    if (!form.ok) return form;
    const wanted = form.value ? formRepeatKeys(form.value.definition, record.answers) : [];
    if (wanted.length === 0 && !(form.value?.definition.noRepeats?.length)) return { ok: true, value: undefined };
    const claimed = await this.keys.claim(record.tenantId, record.formId, record.id, wanted);
    if (!claimed.ok) return claimed;
    if (claimed.value.conflict) return { ok: false, error: DomainError.conflict(formRepeatSentence(form.value!.definition, claimed.value.conflict.ruleId), { code: "FORM_REPEAT", ruleId: claimed.value.conflict.ruleId }) };
    return { ok: true, value: undefined };
  }

  async createOnce(record: StoredCollectionRecord): Promise<Result<{ record: StoredCollectionRecord; created: boolean }>> {
    if (record.status !== "REJECTED") {
      const claimed = await this.claim(record);
      if (!claimed.ok) return claimed;
    }
    const stored = await this.inner.createOnce(record);
    // A write that failed must not leave a claim behind; an id that already existed keeps the claims it made the first time.
    if (!stored.ok) await this.keys.release(record.tenantId, record.id);
    return stored;
  }

  async update(record: StoredCollectionRecord): Promise<Result<void>> {
    if (record.status === "REJECTED") {
      const written = await this.inner.update(record);
      if (written.ok) await this.keys.release(record.tenantId, record.id);
      return written;
    }
    // Reopening a rejected record claims again; it is refused with the sentence if a live record took the answers meanwhile.
    const claimed = await this.claim(record);
    if (!claimed.ok) return claimed;
    return this.inner.update(record);
  }

  findById(id: string, tenantId: TenantId) { return this.inner.findById(id, tenantId); }
  listByForm(formId: string, tenantId: TenantId, status?: CollectionRecordStatus) { return this.inner.listByForm(formId, tenantId, status); }
  countByStatus(formId: string, tenantId: TenantId) { return this.inner.countByStatus(formId, tenantId); }
  listByPlace(formId: string, placeId: string, tenantId: TenantId) { return this.inner.listByPlace(formId, placeId, tenantId); }
}
