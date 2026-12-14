import { ENTRY_ID, type FormField } from "../form-model.js";
import { bad, ok, type FieldCtx, type FieldTypeDef } from "./contract.js";

const at = (f: FormField, ctx: FieldCtx): string => ctx.prefix + f.key;

/**
 * A number the server gives each record when it is stored (Phase 74.5): "VIS-000041". Nothing a client sends is kept. The number is
 * written by the stamping store (`StampedCollectionRecords`), never by the form engine, so two people sending at once never share one.
 */
const SERIAL_NUMBER: FieldTypeDef = {
  asks: true, computed: true, stamp: "SERIAL", onePerForm: true,
  validate: () => ok(undefined),
  checkDefinition(f) {
    const out: string[] = [];
    const s = f.serial;
    if (s?.prefix !== undefined && (s.prefix.length > 20 || /[\r\n]/.test(s.prefix))) out.push(`"${f.label}": the text before the number can be up to 20 characters on one line.`);
    if (s?.digits !== undefined && (!Number.isInteger(s.digits) || s.digits < 1 || s.digits > 12)) out.push(`"${f.label}": the number can have 1 to 12 digits.`);
    if (f.required) out.push(`"${f.label}": a serial number is given by the system, so it is never required of the person.`);
    return out;
  },
};

/** A fact about the record the server writes: who added it, or who last reviewed it. Read only; a link has no person. */
const METADATA: FieldTypeDef = {
  asks: true, computed: true, stamp: "METADATA",
  validate: () => ok(undefined),
  checkDefinition: (f) => (f.metadata === "ADDED_BY" || f.metadata === "LAST_CHANGED_BY" ? [] : [`"${f.label}": choose which fact about the record this shows.`]),
};

/** A person of the organisation (the answer is their id; the screen shows their name). That they belong to the organisation is the write path's check. */
const USER: FieldTypeDef = {
  asks: true,
  validate(f, raw, ctx) {
    const id = String(raw).trim();
    return ENTRY_ID.test(id) ? ok(id) : bad(at(f, ctx), `${f.label}: choose a person.`, "REFERENCE", { label: f.label });
  },
};

export const SYSTEM_FIELD_TYPES = { SERIAL_NUMBER, METADATA, USER } as const;
