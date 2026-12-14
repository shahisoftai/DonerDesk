/** An in-memory `IFormUniqueKeys` that behaves like the database one (the same contract file runs against both). */
export class InMemoryFormUniqueKeys {
  held = new Map();
  async claim(tenantId, formId, recordId, keys) {
    const id = (k) => `${tenantId}|${formId}|${k.ruleId}|${k.key}`;
    for (const k of keys) { const h = this.held.get(id(k)); if (h && h !== recordId) return { ok: true, value: { conflict: { ruleId: k.ruleId, otherRecordId: h } } }; }
    for (const [k, v] of [...this.held]) if (v === recordId && k.startsWith(`${tenantId}|${formId}|`)) this.held.delete(k);
    for (const k of keys) this.held.set(id(k), recordId);
    return { ok: true, value: {} };
  }
  async release(tenantId, recordId) { for (const [k, v] of [...this.held]) if (v === recordId && k.startsWith(`${tenantId}|`)) this.held.delete(k); return { ok: true, value: undefined }; }
}
