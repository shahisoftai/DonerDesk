import { FIELD_TYPE_DEFS } from "./field-types/index.js";
import type { FormDefinition, FormField } from "./form-model.js";

/**
 * The answers the system writes itself (Phase 74.5): a serial number and facts about the record. One table row per kind of stamp, so a
 * new one is a row; nothing here knows how the number is counted (that is the store's job) or who the person is (the record says).
 */
export interface StampFacts { submittedById?: string | undefined; source: "USER" | "LINK" | "CONNECTOR"; reviewedById?: string | undefined }

/** The text a serial number takes: its prefix and the number padded to the question's digits. */
export function serialText(field: Pick<FormField, "serial">, n: number): string {
  return `${field.serial?.prefix ?? ""}${String(n).padStart(field.serial?.digits ?? 6, "0")}`;
}

/** What each metadata kind reads from the record. A person-less record (a link) has none, never a made-up one. */
export const METADATA_SOURCES: Readonly<Record<NonNullable<FormField["metadata"]>, (facts: StampFacts) => string | undefined>> = {
  ADDED_BY: (f) => (f.source === "LINK" || !f.submittedById || f.submittedById.startsWith("link:") ? undefined : f.submittedById),
  LAST_CHANGED_BY: (f) => f.reviewedById,
};

/** Questions of a form that are written by the system, by what writes them. */
export function stampedFields(def: Pick<FormDefinition, "fields">): { serial: FormField[]; metadata: FormField[] } {
  const stamped = (kind: "SERIAL" | "METADATA") => def.fields.filter((f) => FIELD_TYPE_DEFS[f.type].stamp === kind);
  return { serial: stamped("SERIAL"), metadata: stamped("METADATA") };
}

/** The metadata answers a record's facts give (only the ones that have a value). */
export function metadataAnswers(def: Pick<FormDefinition, "fields">, facts: StampFacts, kinds?: ReadonlyArray<NonNullable<FormField["metadata"]>>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const f of stampedFields(def).metadata) {
    if (!f.metadata || (kinds && !kinds.includes(f.metadata))) continue;
    const v = METADATA_SOURCES[f.metadata](facts);
    if (v !== undefined) out[f.key] = v;
  }
  return out;
}
