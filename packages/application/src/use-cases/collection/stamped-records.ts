import { DomainError, metadataAnswers, serialText, stampedFields, type Result, type TenantId } from "@donordesk/domain";
import type { CollectionRecordStatus, ICollectionFormRepository, ICollectionRecordRepository, StoredCollectionRecord } from "../../ports/collection.js";
import type { IFormSerials } from "../../ports/form-serials.js";

/**
 * Answers the system writes (Phase 74.5): a serial number and who added or last reviewed a record. It wraps the record store, so every
 * path that stores a record (member route, link, import, connector, offline sync) gets them without knowing. A serial number is given
 * once, when the record is first stored (a repeat of an id already stored keeps its number); numbers may have gaps (a record that is
 * then refused keeps no number, and the next gets the next), but never repeat. Nothing a person sent for these questions is kept.
 */
export class StampedCollectionRecords implements ICollectionRecordRepository {
  constructor(private readonly inner: ICollectionRecordRepository, private readonly forms: Pick<ICollectionFormRepository, "findById">, private readonly serials: IFormSerials) {}

  async createOnce(record: StoredCollectionRecord): Promise<Result<{ record: StoredCollectionRecord; created: boolean }>> {
    const form = await this.forms.findById(record.formId, record.tenantId);
    if (!form.ok) return form;
    if (!form.value) return this.inner.createOnce(record);
    const { serial, metadata } = stampedFields(form.value.definition);
    if (serial.length === 0 && metadata.length === 0) return this.inner.createOnce(record);
    const existing = await this.inner.findById(record.id, record.tenantId);
    if (existing.ok && existing.value) return this.inner.createOnce(record);
    const answers: Record<string, unknown> = { ...record.answers };
    for (const f of [...serial, ...metadata]) delete answers[f.key];
    for (const f of serial) {
      const next = await this.serials.next(record.tenantId, record.formId, f.key);
      if (!next.ok) return { ok: false, error: DomainError.conflict("The next number could not be given. Try again.") };
      answers[f.key] = serialText(f, next.value);
    }
    Object.assign(answers, metadataAnswers(form.value.definition, { source: record.source, submittedById: record.submittedById, reviewedById: record.reviewedById }, ["ADDED_BY"]));
    return this.inner.createOnce({ ...record, answers });
  }

  async update(record: StoredCollectionRecord): Promise<Result<void>> {
    const form = await this.forms.findById(record.formId, record.tenantId);
    if (!form.ok || !form.value) return this.inner.update(record);
    const changed = metadataAnswers(form.value.definition, { source: record.source, submittedById: record.submittedById, reviewedById: record.reviewedById }, ["LAST_CHANGED_BY"]);
    return this.inner.update(Object.keys(changed).length > 0 ? { ...record, answers: { ...record.answers, ...changed } } : record);
  }

  findById(id: string, tenantId: TenantId) { return this.inner.findById(id, tenantId); }
  listByForm(formId: string, tenantId: TenantId, status?: CollectionRecordStatus) { return this.inner.listByForm(formId, tenantId, status); }
  countByStatus(formId: string, tenantId: TenantId) { return this.inner.countByStatus(formId, tenantId); }
  listByPlace(formId: string, placeId: string, tenantId: TenantId) { return this.inner.listByPlace(formId, placeId, tenantId); }
}
