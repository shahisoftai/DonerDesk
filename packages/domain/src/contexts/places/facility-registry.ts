/**
 * The typed facility registry (Phase 67). A facility is a place people go for a service; an organisation describes what it wants to know
 * about each one with typed fields (beds, has a maternity ward, opened on, status). A field belongs to every facility or only to chosen
 * facility types; a facility holds a value per field. One table says how each kind of field reads and checks an answer, so a new kind is a
 * row. An empty answer removes the value (never 0, never a guess); a number must be written without a thousands separator.
 */
import { csvCell } from "../canvas/export-formats.js";
import { detectDelimiter, findHeaderRow, normalizeHeader, splitDelimited, withoutGuideSheet } from "../../core/delimited.js";
import { normalizeLocationKey } from "../workplan/location-key.js";
import { normalizeFacilityTypeKey, type FacilityType } from "./facility-types.js";

export const FACILITY_FIELD_KINDS = ["TEXT", "NUMBER", "YES_NO", "CHOICE", "DATE"] as const;
export type FacilityFieldKind = (typeof FACILITY_FIELD_KINDS)[number];
export type FacilityValue = string | number | boolean;
export type FacilityAttributes = Record<string, FacilityValue>;
export interface FacilityField { key: string; label: string; kind: FacilityFieldKind; options?: string[] | undefined; types?: string[] | undefined; unit?: string | undefined }

export const FACILITY_FIELDS_MAX = 40;
export const FACILITY_FIELD_OPTIONS_MAX = 20;
export const FACILITY_TEXT_MAX = 200;

type Checked = { value: FacilityValue } | { problem: string };
interface KindDef { label: string; check(raw: unknown, field: FacilityField): Checked; show(value: FacilityValue): string }

const YES = new Set(["yes", "y", "true", "1"]);
const NO = new Set(["no", "n", "false", "0"]);

export const FIELD_KIND_DEFS: Readonly<Record<FacilityFieldKind, KindDef>> = {
  TEXT: {
    label: "Text",
    check: (raw) => { const s = String(raw).trim(); return s.length > FACILITY_TEXT_MAX ? { problem: `Write at most ${FACILITY_TEXT_MAX} characters` } : { value: s }; },
    show: (v) => String(v),
  },
  NUMBER: {
    label: "Number",
    check: (raw) => {
      if (typeof raw === "number") return Number.isFinite(raw) ? { value: raw } : { problem: "Write a number" };
      const s = String(raw).trim();
      if (/^\d{1,3}([,.]\d{3})+$/.test(s)) return { problem: `"${s}" is unclear (1,250 could be 1.25); write it as 1250 or 1.25` };
      if (!/^-?\d+(\.\d+)?$/.test(s)) return { problem: `"${s}" is not a number` };
      return { value: Number(s) };
    },
    show: (v) => String(v),
  },
  YES_NO: {
    label: "Yes / No",
    check: (raw) => {
      if (typeof raw === "boolean") return { value: raw };
      const s = String(raw).trim().toLowerCase();
      return YES.has(s) ? { value: true } : NO.has(s) ? { value: false } : { problem: `"${String(raw).trim()}" is not Yes or No` };
    },
    show: (v) => (v === true ? "Yes" : v === false ? "No" : String(v)),
  },
  CHOICE: {
    label: "One of a list",
    check: (raw, f) => {
      const s = String(raw).trim().toLowerCase();
      const hit = (f.options ?? []).find((o) => o.toLowerCase() === s);
      return hit ? { value: hit } : { problem: `"${String(raw).trim()}" is not one of: ${(f.options ?? []).join(", ")}` };
    },
    show: (v) => String(v),
  },
  DATE: {
    label: "Date",
    check: (raw) => {
      const s = String(raw).trim();
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
      if (!m) return { problem: `"${s}" is not a date; write it as year-month-day, for example 2026-03-01` };
      const d = new Date(Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!));
      return d.getUTCFullYear() === +m[1]! && d.getUTCMonth() === +m[2]! - 1 && d.getUTCDate() === +m[3]! ? { value: s } : { problem: `"${s}" is not a real date` };
    },
    show: (v) => String(v),
  },
};

export const normalizeFieldKey = (label: string): string => label.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

/** Starting fields by sector (a person picks from these and may write their own; never imposed). */
export const SUGGESTED_FACILITY_FIELDS: Readonly<Record<string, readonly FacilityField[]>> = {
  HEALTH: [
    { key: "beds", label: "Beds", kind: "NUMBER" }, { key: "has_maternity", label: "Has a maternity ward", kind: "YES_NO" },
    { key: "has_lab", label: "Has a laboratory", kind: "YES_NO" }, { key: "opened_on", label: "Opened on", kind: "DATE" },
    { key: "status", label: "Status", kind: "CHOICE", options: ["Functional", "Partly functional", "Not functional"] },
  ],
  NUTRITION: [
    { key: "status", label: "Status", kind: "CHOICE", options: ["Functional", "Partly functional", "Not functional"] },
    { key: "catchment", label: "Catchment population", kind: "NUMBER" }, { key: "days_open", label: "Days open each week", kind: "NUMBER" },
  ],
  EDUCATION: [
    { key: "pupils", label: "Pupils enrolled", kind: "NUMBER" }, { key: "teachers", label: "Teachers", kind: "NUMBER" },
    { key: "has_toilets", label: "Has working toilets", kind: "YES_NO" }, { key: "status", label: "Status", kind: "CHOICE", options: ["Open", "Closed", "Damaged"] },
  ],
  WASH: [
    { key: "source", label: "Water source", kind: "CHOICE", options: ["Borehole", "Piped", "Well", "Spring", "Surface"] },
    { key: "users", label: "People served", kind: "NUMBER" }, { key: "status", label: "Status", kind: "CHOICE", options: ["Working", "Broken", "Under repair"] },
  ],
  PROTECTION: [{ key: "capacity", label: "Capacity", kind: "NUMBER" }, { key: "status", label: "Status", kind: "CHOICE", options: ["Open", "Closed"] }],
  FOOD_SECURITY: [{ key: "capacity", label: "People served per round", kind: "NUMBER" }, { key: "status", label: "Status", kind: "CHOICE", options: ["Open", "Closed"] }],
};

/** Problems with the organisation's list of fields, in plain sentences. Empty when it is fine. */
export function facilityFieldListProblems(list: readonly FacilityField[], types: readonly FacilityType[] = []): string[] {
  const out: string[] = [];
  if (list.length > FACILITY_FIELDS_MAX) out.push(`At most ${FACILITY_FIELDS_MAX} facility fields.`);
  const seen = new Set<string>();
  const typeKeys = new Set(types.map((t) => t.key));
  for (const f of list) {
    if (!f.label.trim() || f.label.length > 60) out.push("A field's name is 1 to 60 characters.");
    if (!f.key || f.key !== normalizeFieldKey(f.key)) out.push("A field's key is lower-case letters, digits and _.");
    if (seen.has(f.key)) out.push("Two fields share a key.");
    seen.add(f.key);
    if (!FACILITY_FIELD_KINDS.includes(f.kind)) out.push(`"${f.label}" has a kind that does not exist.`);
    if (f.kind === "CHOICE") {
      const opts = (f.options ?? []).map((o) => o.trim());
      if (opts.length < 2) out.push(`"${f.label}" needs at least two choices.`);
      if (opts.length > FACILITY_FIELD_OPTIONS_MAX) out.push(`"${f.label}" has more than ${FACILITY_FIELD_OPTIONS_MAX} choices.`);
      if (opts.some((o) => !o || o.length > 60)) out.push(`Each choice of "${f.label}" is 1 to 60 characters.`);
      if (new Set(opts.map((o) => o.toLowerCase())).size !== opts.length) out.push(`"${f.label}" lists a choice twice.`);
    } else if (f.options?.length) out.push(`Only a "one of a list" field has choices ("${f.label}").`);
    for (const t of f.types ?? []) if (types.length && !typeKeys.has(t)) out.push(`"${f.label}" names a facility type that does not exist (${t}).`);
  }
  return [...new Set(out)];
}

/** The fields that apply to a facility of this type: those for every facility and those naming its type. */
export function fieldsFor(typeKey: string | undefined, fields: readonly FacilityField[]): FacilityField[] {
  const t = typeKey ? normalizeFacilityTypeKey(typeKey) : undefined;
  return fields.filter((f) => !f.types?.length || (t !== undefined && f.types.includes(t)));
}

export interface AttributeCheck { values: FacilityAttributes; problems: string[] }

/**
 * Checks a facility's answers against the organisation's fields. `input` holds only what is being changed: an empty answer removes that
 * value; a value not mentioned stays as it was. Only a facility holds details; an unknown field, or one that does not apply to the
 * facility's type, is a problem naming the field (nothing is dropped silently).
 */
export function checkFacilityAttributes(place: { facility?: boolean | undefined; facilityType?: string | undefined; attributes?: FacilityAttributes | undefined }, input: Readonly<Record<string, unknown>>, fields: readonly FacilityField[]): AttributeCheck {
  const problems: string[] = [];
  const values: FacilityAttributes = { ...(place.attributes ?? {}) };
  if (!place.facility) return { values, problems: ["Only a place marked as a facility has facility details"] };
  const applies = new Map(fieldsFor(place.facilityType, fields).map((f) => [f.key, f]));
  const known = new Map(fields.map((f) => [f.key, f]));
  for (const [key, raw] of Object.entries(input)) {
    const f = known.get(key);
    if (!f) { problems.push(`"${key}" is not one of this organisation's facility fields`); continue; }
    if (!applies.has(key)) { problems.push(`"${f.label}" does not apply to this kind of facility`); continue; }
    if (raw === null || raw === undefined || (typeof raw === "string" && !raw.trim())) { delete values[key]; continue; }
    const c = FIELD_KIND_DEFS[f.kind].check(raw, f);
    if ("problem" in c) problems.push(`${f.label}: ${c.problem}`); else values[key] = c.value;
  }
  // A value whose field was removed, or no longer applies after a type change, is not kept.
  for (const key of Object.keys(values)) if (!applies.has(key)) delete values[key];
  return { values, problems };
}

export function showFacilityValue(field: FacilityField, value: FacilityValue | undefined): string {
  return value === undefined ? "" : FIELD_KIND_DEFS[field.kind].show(value) + (field.kind === "NUMBER" && field.unit ? ` ${field.unit}` : "");
}

export interface RegistryPlace { id: string; name: string; parentId?: string | undefined; code?: string | undefined; facility?: boolean | undefined; facilityType?: string | undefined; attributes?: FacilityAttributes | undefined; archived?: boolean | undefined; mergedIntoId?: string | undefined; latitude?: number | undefined; longitude?: number | undefined }
export interface RegistryRow { id: string; name: string; path: string; code: string; typeKey: string; typeLabel: string; pinned: boolean; values: FacilityAttributes; /** Each answered field as text, with its unit. */ shown: Record<string, string>; /** The keys of the fields that apply to this facility's type, in the organisation's order. */ fieldKeys: string[]; filled: number; applicable: number }

/** Every live facility, with where it is, its type and its details; `filled` of `applicable` says how complete its record is. */
export function facilityRegistry(places: readonly RegistryPlace[], fields: readonly FacilityField[], types: readonly FacilityType[]): RegistryRow[] {
  const byId = new Map(places.map((p) => [p.id, p]));
  const label = new Map(types.map((t) => [t.key, t.label]));
  const pathOf = (p: RegistryPlace): string => { const names: string[] = []; for (let up = p.parentId ? byId.get(p.parentId) : undefined, g = 0; up && g < 8; up = up.parentId ? byId.get(up.parentId) : undefined, g += 1) names.push(up.name); return names.join(" › "); };
  return places.filter((p) => p.facility && !p.archived && !p.mergedIntoId).map((p) => {
    const apply = fieldsFor(p.facilityType, fields);
    const values = p.attributes ?? {};
    return { id: p.id, name: p.name, path: pathOf(p), code: p.code ?? "", typeKey: p.facilityType ?? "", typeLabel: p.facilityType ? label.get(p.facilityType) ?? p.facilityType : "Not typed", pinned: p.latitude !== undefined && p.longitude !== undefined, values, shown: Object.fromEntries(apply.filter((f) => values[f.key] !== undefined).map((f) => [f.key, showFacilityValue(f, values[f.key])])), fieldKeys: apply.map((f) => f.key), filled: apply.filter((f) => values[f.key] !== undefined).length, applicable: apply.length };
  }).sort((a, b) => a.path.localeCompare(b.path) || a.name.localeCompare(b.name));
}

export const REGISTRY_FIXED_COLUMNS = ["Code", "Name", "Where", "Type"] as const;

/** The registry as a spreadsheet: the same columns `parseFacilitySheet` reads, so a download can be edited and sent back. */
export function facilityRegistryCsv(rows: readonly RegistryRow[], fields: readonly FacilityField[]): string {
  const head = [...REGISTRY_FIXED_COLUMNS, ...fields.map((f) => f.label)];
  const lines = rows.map((r) => [r.code, r.name, r.path, r.typeLabel, ...fields.map((f) => showFacilityValue({ ...f, unit: undefined }, r.values[f.key]))].map(csvCell).join(","));
  return [head.map(csvCell).join(","), ...lines].join("\r\n") + "\r\n";
}

export interface FacilitySheetUpdate { placeId: string; name: string; input: Record<string, string> }
export interface FacilitySheetResult { updates: FacilitySheetUpdate[]; problems: Array<{ row: number; message: string }>; notes: string[]; rows: number }

/**
 * Reads a facility sheet. A row is matched by Code, else by Name when exactly one facility has it (never guessed); a column is a field
 * by its name; an empty cell changes nothing (it never clears a value); an unknown column is named and left out. Any bad row blocks the
 * whole sheet and names its row, so a sheet is applied completely or not at all.
 */
export function parseFacilitySheet(textIn: string, places: readonly RegistryPlace[], fields: readonly FacilityField[]): FacilitySheetResult {
  const text = withoutGuideSheet(textIn);
  const lines = text.split(/\r?\n/);
  const out: FacilitySheetResult = { updates: [], problems: [], notes: [], rows: 0 };
  const header = findHeaderRow(lines, (h) => h.includes("name") || h.includes("code"));
  if (!header) { out.problems.push({ row: 0, message: "The sheet needs a header row with Code or Name, then one column per field" }); return out; }
  const heads = splitDelimited(lines[header.index]!, header.delimiter);
  const norm = heads.map(normalizeHeader);
  const codeAt = norm.indexOf("code"); const nameAt = norm.indexOf("name");
  const fixed = new Set(["code", "name", "where", "type"]);
  const colField = new Map<number, FacilityField>();
  norm.forEach((h, i) => { const f = fields.find((x) => normalizeHeader(x.label) === h || normalizeHeader(x.key) === h); if (f) colField.set(i, f); else if (!fixed.has(h) && h) out.notes.push(`The column "${heads[i]}" is not one of the facility fields and was left out.`); });
  const facilities = places.filter((p) => p.facility && !p.archived && !p.mergedIntoId);
  const byCode = new Map<string, RegistryPlace[]>(); const byName = new Map<string, RegistryPlace[]>();
  for (const p of facilities) { if (p.code) { const k = p.code.trim().toLowerCase(); byCode.set(k, [...(byCode.get(k) ?? []), p]); } const n = normalizeLocationKey(p.name); byName.set(n, [...(byName.get(n) ?? []), p]); }
  for (let i = header.index + 1; i < lines.length; i += 1) {
    const raw = lines[i] ?? "";
    if (!raw.trim() || raw.trim().startsWith("#")) continue;
    const cells = splitDelimited(raw, header.delimiter || detectDelimiter(raw));
    const row = i + 1; out.rows += 1;
    const code = codeAt >= 0 ? (cells[codeAt] ?? "").trim() : ""; const name = nameAt >= 0 ? (cells[nameAt] ?? "").trim() : "";
    let hit: RegistryPlace | undefined;
    if (code) { const m = byCode.get(code.toLowerCase()) ?? []; if (m.length === 1) hit = m[0]; else { out.problems.push({ row, message: m.length ? `The code ${code} belongs to more than one facility` : `No facility has the code ${code}` }); continue; } }
    else if (name) { const m = byName.get(normalizeLocationKey(name)) ?? []; if (m.length === 1) hit = m[0]; else { out.problems.push({ row, message: m.length ? `More than one facility is called ${name}; use its code` : `No facility is called ${name}` }); continue; } }
    else { out.problems.push({ row, message: "This row has neither a code nor a name" }); continue; }
    const input: Record<string, string> = {};
    for (const [col, f] of colField) { const c = (cells[col] ?? "").trim(); if (c) input[f.key] = c; }
    const chk = checkFacilityAttributes(hit!, input, fields);
    if (chk.problems.length) { for (const p of chk.problems) out.problems.push({ row, message: `${hit!.name}: ${p}` }); continue; }
    if (Object.keys(input).length) out.updates.push({ placeId: hit!.id, name: hit!.name, input });
  }
  return out;
}

export const FACILITY_SHEET_TEMPLATE = (fields: readonly FacilityField[]): string => [[...REGISTRY_FIXED_COLUMNS, ...fields.map((f) => f.label)].map(csvCell).join(",")].join("\r\n") + "\r\n";
