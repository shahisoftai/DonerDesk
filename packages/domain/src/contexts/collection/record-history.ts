/**
 * The history of one form record (Phase 74.3c), read from the audit trail: who sent it, who accepted, returned, reopened or merged it,
 * and when. Pure: the screen gets plain words, never an event code. The history never holds answers (the audit rows do not), so it
 * can be shown to anyone who may see the record. A submitted record is not edited in place, so "what changed" is a merge, shown as such.
 */
export interface RecordAuditEvent { eventType: string; actorId: string; actorName?: string | undefined; at: Date; note?: string | undefined }
export interface RecordHistoryEntry { at: string; by: string; what: string }

/** One row per event that is part of a record's life. An unlisted event is not part of the history. */
export const RECORD_EVENT_WORDS: Readonly<Record<string, string>> = {
  "collection.record.submitted": "Sent",
  "collection.record.accepted": "Accepted",
  "collection.record.rejected": "Rejected",
  "collection.record.reopened": "Sent back to waiting",
  "collection.record.merged": "Combined with other records",
};

/** Newest first, at most `limit`. A link has no person: it reads "Someone on a link". */
export function describeRecordHistory(events: ReadonlyArray<RecordAuditEvent>, limit = 50): RecordHistoryEntry[] {
  return events
    .filter((e) => e.eventType in RECORD_EVENT_WORDS)
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, limit)
    .map((e) => ({ at: e.at.toISOString(), by: e.actorName ?? (e.actorId.startsWith("link:") ? "Someone on a link" : ""), what: RECORD_EVENT_WORDS[e.eventType]! }));
}
