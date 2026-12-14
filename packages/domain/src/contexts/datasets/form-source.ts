import type { FormDefinition, FormField, FormFieldType, GridColumnType } from "../collection/form-rules.js";
import { computeScore } from "../collection/scoring.js";
import type { ColumnDef, DatasetRowValues, CellValue } from "./model.js";

/**
 * A collection form's accepted records as datasets (Phase 54 J6, widened in Phase 62): read-only, nothing copied, always current. The form
 * is one dataset (`form-<id>`) with a row per record; each repeat is a second dataset (`form-<id>--<repeatKey>`) with a row per repeated
 * item, so a ward or a staff list can be counted and mapped. Free text, GPS points, files and signatures are left out: they can
 * identify a person, and a dataset holds figures (§8.2). A grid becomes one column per row and column; a multi-select one yes/no
 * column per option. Which kind of column a field becomes is one table (`FLATTEN`); nothing branches on a type's name.
 */
export const FORM_DATASET_PREFIX = "form-";
const REPEAT_SEPARATOR = "--";
export const formDatasetId = (formId: string, repeatKey?: string): string => `${FORM_DATASET_PREFIX}${formId}${repeatKey ? `${REPEAT_SEPARATOR}${repeatKey}` : ""}`;

export function formDatasetParts(datasetId: string): { formId: string; repeatKey?: string } | undefined {
  if (!datasetId.startsWith(FORM_DATASET_PREFIX)) return undefined;
  const rest = datasetId.slice(FORM_DATASET_PREFIX.length);
  const [formId, repeatKey] = rest.split(REPEAT_SEPARATOR);
  return formId ? { formId, ...(repeatKey ? { repeatKey } : {}) } : undefined;
}
export const formIdOf = (datasetId: string): string | undefined => formDatasetParts(datasetId)?.formId;

export const SENT_MONTH_KEY = "sent_month";
export const SCORE_KEY = "score_percent";
export const BAND_KEY = "score_band";
/** One column per scored section: its percentage (a section nobody answered, or that does not apply, is empty, never 0). */
export const SECTION_SCORE_PREFIX = "score_sec_";
/** The facility or place a record is about (a form with a subject): its name, so a chart can compare facilities. */
export const FACILITY_KEY = "facility";
/** The areas above the facility (its region, district, sub-district), so "districts covered" and results by district can be counted. */
export const AREA_KEYS = ["area_l1", "area_l2", "area_l3"] as const;
const AREA_LABELS = ["Region (level 1)", "District (level 2)", "Sub-district (level 3)"] as const;
export const TREND_KEY = "trend";
export const LATEST_KEY = "latest_visit";
export const VISIT_KEY = "visit_no";
/** The facility coverage source of a form: one row for each facility given to an assessor (or assessed), so "assessed of total" can be counted. */
export const COVERAGE_KEY = "_coverage";
export const RECORD_KEY = "record_no";
export const ROW_KEY = "row_no";

type Shape = Pick<ColumnDef, "kind" | "semantic">;
interface Piece { key: string; label: string; header: string; shape: Shape }

const PLAIN: Readonly<Record<GridColumnType | "CALCULATED" | "MULTI", Shape | null>> = {
  NUMBER: { kind: "COUNT", semantic: "NONE" }, SELECT: { kind: "TEXT", semantic: "NONE" }, YES_NO: { kind: "YES_NO", semantic: "NONE" },
  TEXT: null, FILE: null, CALCULATED: { kind: "NUMBER", semantic: "NONE" }, MULTI: { kind: "YES_NO", semantic: "NONE" },
};

/** The columns one field contributes; `[]` when it holds nothing a dataset keeps. */
const FLATTEN: Readonly<Record<FormFieldType, (f: FormField) => Piece[]>> = {
  NUMBER: (f) => [{ key: f.key, label: f.label, header: f.key, shape: PLAIN.NUMBER! }],
  CALCULATED: (f) => [{ key: f.key, label: f.label, header: f.key, shape: PLAIN.CALCULATED! }],
  DATE: (f) => [{ key: f.key, label: f.label, header: f.key, shape: { kind: "DATE", semantic: "NONE" } }],
  SELECT: (f) => [{ key: f.key, label: f.label, header: f.key, shape: PLAIN.SELECT! }],
  YES_NO: (f) => [{ key: f.key, label: f.label, header: f.key, shape: PLAIN.YES_NO! }],
  PLACE: (f) => [{ key: f.key, label: f.label, header: f.key, shape: { kind: "TEXT", semantic: "PLACE" } }],
  MULTI_SELECT: (f) => (f.options ?? []).map((o) => ({ key: `${f.key}__${o.value}`, label: `${f.label}: ${o.label}`, header: `${f.key}#${o.value}`, shape: PLAIN.MULTI! })),
  GRID: (f) => (f.rows ?? []).flatMap((r) => (f.columns ?? []).flatMap((c) => {
    const shape = PLAIN[c.type];
    return shape ? [{ key: `${f.key}__${r.key}__${c.key}`, label: `${f.label} — ${r.label} — ${c.label}`, header: `${f.key}.${r.key}.${c.key}`, shape }] : [];
  })),
  TEXT: (f) => (f.asGroup ? [{ key: f.key, label: f.label, header: f.key, shape: PLAIN.SELECT! }] : []), GPS: () => [], FILE: () => [], SIGNATURE: () => [], SECTION: () => [], NOTE: () => [], REPEAT: () => [],
  // A chosen entry groups like a choice; several chosen entries are kept out until the dataset can read a list (Phase 72.7).
  REFERENCE: (f) => [{ key: f.key, label: f.label, header: f.key, shape: PLAIN.SELECT! }, { key: `${f.key}__id`, label: `${f.label} (reference)`, header: `${f.key}__id`, shape: PLAIN.SELECT! }], MULTI_REFERENCE: (f) => [{ key: f.key, label: f.label, header: f.key, shape: PLAIN.SELECT! }],
  // A scanned code groups like a choice; a copied answer is a snapshot ({ value, entryId, version }) read through its value.
  BARCODE: (f) => [{ key: f.key, label: f.label, header: f.key, shape: PLAIN.SELECT! }],
  LOOKED_UP: (f) => [{ key: f.key, label: f.label, header: f.key, shape: PLAIN.SELECT! }],
  // A week, fortnight or month groups like a choice (it reads "2026-03"). The number, the person facts and a recorded clip identify people or
  // hold no figure, so a dataset keeps none of them.
  WEEK: (f) => [{ key: f.key, label: f.label, header: f.key, shape: PLAIN.SELECT! }],
  FORTNIGHT: (f) => [{ key: f.key, label: f.label, header: f.key, shape: PLAIN.SELECT! }],
  MONTH: (f) => [{ key: f.key, label: f.label, header: f.key, shape: PLAIN.SELECT! }],
  SERIAL_NUMBER: () => [], METADATA: () => [], AUDIO: () => [], USER: () => [],
};

/**
 * A list a form chooses from (Phase 73.6). What the picked entry holds becomes columns of the form's dataset, one per answer of the list
 * (the entry's district beside the visit), read live under the viewer's own access. It is a row lookup done before shaping, so every
 * reader of the dataset (a canvas block, the query service, an export) sees the same columns.
 */
export interface ListShape { id: string; noun?: string | undefined; displayFields?: ReadonlyArray<string> | undefined; fields: ReadonlyArray<FormField> }
export type ListShapes = ReadonlyMap<string, ListShape>;
export interface EntryLookup { label: string; values: Readonly<Record<string, unknown>> }
/** An entry the viewer can read, or why not: it does not exist, or they may not see it. */
export type EntryResolver = (listId: string, entryId: string) => EntryLookup | "MISSING" | "HIDDEN";

const LOOKUP_TYPES = new Set<FormFieldType>(["SELECT", "MULTI_SELECT", "YES_NO", "NUMBER", "DATE", "PLACE"]);
/** A list's own free text and files are never copied into another dataset (they can identify a person); a grouping text is. */
const lookupable = (lf: FormField): boolean => LOOKUP_TYPES.has(lf.type) || (lf.type === "TEXT" && lf.asGroup === true);

function lookupPieces(f: FormField, list: ListShape | undefined): Piece[] {
  if (!list) return [];
  return list.fields.filter(lookupable).flatMap((lf) => FLATTEN[lf.type](lf).map((p) => ({ ...p, key: `${f.key}__${p.key}`, header: `${f.key}__${p.header}`, label: `${f.label} - ${p.label}` })));
}

/** The record's answers with each chosen entry read: the question shows the entry's name, and its answers sit under `<question>__<answer>`. */
export function withLookups(answers: Record<string, unknown>, def: FormDefinition, resolve: EntryResolver): Record<string, unknown> {
  let out = answers;
  for (const f of def.fields) {
    if ((f.type !== "REFERENCE" && f.type !== "MULTI_REFERENCE") || !f.list) continue;
    const raw = answers[f.key];
    const ids = (Array.isArray(raw) ? raw : [raw]).filter((x): x is string => typeof x === "string");
    if (ids.length === 0) continue;
    out = { ...out };
    // Several chosen entries read as their names joined; a gap (gone or not visible) is left out of the text, never a blank name.
    const hits = ids.map((id) => ({ id, hit: resolve(f.list!, id) }));
    const names = hits.flatMap((h) => (typeof h.hit === "string" ? [] : [h.hit.label]));
    out[f.key] = names.length ? names.join(", ") : null;
    if (f.type === "REFERENCE") {
      out[`${f.key}__id`] = ids[0]!;
      const first = hits[0]!.hit;
      if (typeof first !== "string") for (const [k, v] of Object.entries(first.values)) out[`${f.key}__${k}`] = v;
    }
  }
  return out;
}

/** How many records chose an entry that is gone and how many chose one the viewer may not see: counted and said, never dropped silently. */
export function lookupGaps(records: ReadonlyArray<{ answers: Record<string, unknown> }>, def: FormDefinition, resolve: EntryResolver): { missing: number; hidden: number } {
  let missing = 0, hidden = 0;
  for (const r of records) for (const f of def.fields) {
    if ((f.type !== "REFERENCE" && f.type !== "MULTI_REFERENCE") || !f.list) continue;
    for (const id of (Array.isArray(r.answers[f.key]) ? (r.answers[f.key] as unknown[]) : [r.answers[f.key]]).filter((x): x is string => typeof x === "string")) {
    const hit = resolve(f.list, id);
    if (hit === "MISSING") missing += 1; else if (hit === "HIDDEN") hidden += 1;
    }
  }
  return { missing, hidden };
}

const columnOf = (p: Piece): ColumnDef => ({ key: /^[a-z]/.test(p.key) ? p.key : `f_${p.key}`, label: p.label, sourceHeader: p.header, ...p.shape, hideOnShareLinks: false });
const lead = (key: string, label: string, shape: Shape): ColumnDef => ({ key, label, sourceHeader: label, ...shape, hideOnShareLinks: false });

/** The repeats of a form, for listing one dataset each. */
export const formRepeats = (def: FormDefinition): FormField[] => def.fields.filter((f) => f.type === "REPEAT");

const aboutAPlace = (def: FormDefinition): boolean => def.subject === "FACILITY" || def.subject === "PLACE";
const placeColumns = (def: FormDefinition): ColumnDef[] => (aboutAPlace(def)
  ? [lead(FACILITY_KEY, def.subject === "FACILITY" ? "Facility" : "Place", { kind: "TEXT", semantic: "PLACE" }), ...AREA_KEYS.map((k, i) => lead(k, AREA_LABELS[i]!, { kind: "TEXT", semantic: "NONE" }))]
  : []);

/** The columns of the form's dataset, or of one of its repeats (or of its facility coverage). */
export function formColumns(def: FormDefinition, repeatKey?: string, lists?: ListShapes): ColumnDef[] {
  if (repeatKey === COVERAGE_KEY) return aboutAPlace(def) ? [...placeColumns(def), lead("assignment_status", "Status", { kind: "TEXT", semantic: "NONE" }), lead("assessed", "Assessed", { kind: "TEXT", semantic: "NONE" }), lead("assessments", "Assessments done", { kind: "NUMBER", semantic: "NONE" })] : [];
  if (repeatKey) {
    const repeat = formRepeats(def).find((f) => f.key === repeatKey);
    if (!repeat) return [];
    const cols = [lead(SENT_MONTH_KEY, "Month sent", { kind: "MONTH", semantic: "PERIOD" }), lead(RECORD_KEY, "Record", { kind: "TEXT", semantic: "NONE" }), lead(ROW_KEY, "Row", { kind: "NUMBER", semantic: "NONE" }),
      ...placeColumns(def)];
    return [...cols, ...(repeat.fields ?? []).flatMap((f) => FLATTEN[f.type](f)).map(columnOf)];
  }
  const cols = [lead(SENT_MONTH_KEY, "Month sent", { kind: "MONTH", semantic: "PERIOD" })];
  cols.push(lead(RECORD_KEY, "Assessment", { kind: "TEXT", semantic: "NONE" }), ...placeColumns(def));
  if (aboutAPlace(def)) cols.push(lead(VISIT_KEY, "Visit number", { kind: "NUMBER", semantic: "NONE" }), lead(TREND_KEY, "Change since the previous visit", { kind: "TEXT", semantic: "NONE" }), lead(LATEST_KEY, "Latest visit of the facility", { kind: "TEXT", semantic: "NONE" }));
  if (def.score) cols.push(...(def.score.noOverall ? [] : [lead(SCORE_KEY, "Score (%)", { kind: "NUMBER", semantic: "NONE" }), lead(BAND_KEY, "Score band", { kind: "TEXT", semantic: "NONE" })]), ...def.score.sections.map((x) => lead(`${SECTION_SCORE_PREFIX}${x.key}`, `Score (%): ${x.title}`, { kind: "NUMBER", semantic: "NONE" })));
  const seen = new Set(cols.map((c) => c.key));
  for (const f of def.fields) for (const piece of [...FLATTEN[f.type](f), ...(f.type === "REFERENCE" && f.list ? lookupPieces(f, lists?.get(f.list)) : [])]) { const c = columnOf(piece); if (!seen.has(c.key)) { seen.add(c.key); cols.push(c); } }
  return cols;
}

/** One accepted record, as the dataset reads it. */
export interface FormRecordForDataset {
  id?: string;
  answers: Record<string, unknown>;
  submittedOn: string;
  placeId?: string | undefined;
  /** The name of that place, for the facility column. */
  placeName?: string | undefined;
  /** Which visit this is for the place (the record's own count); orders a facility's visits when two share a day. */
  visitNo?: number | undefined;
  /** The names of the areas above the place: region, district, sub-district (null where the tree has none). */
  areas?: ReadonlyArray<string | null> | undefined;
  score?: { overall: number | null; band?: string | null } | undefined;
}

const read = (answers: unknown, header: string): unknown => {
  const hash = header.indexOf("#");
  if (hash > 0) { const list = (answers as Record<string, unknown>)[header.slice(0, hash)]; return Array.isArray(list) ? list.includes(header.slice(hash + 1)) : null; }
  let node: unknown = answers;
  for (const part of header.split(".")) { if (typeof node !== "object" || node === null) return null; node = (node as Record<string, unknown>)[part]; }
  return isSnapshot(node) ? node.value : node;
};
const isSnapshot = (v: unknown): v is { value: unknown; entryId: string } => typeof v === "object" && v !== null && !Array.isArray(v) && "entryId" in v && "value" in v;

function cell(c: ColumnDef, v: unknown): CellValue {
  if (typeof v === "object" && v !== null && !Array.isArray(v)) return null; // "not applicable" and any object: no figure, never 0
  if (c.kind === "COUNT" || c.kind === "NUMBER") return typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : null;
  if (c.kind === "YES_NO") return typeof v === "boolean" ? v : v === "yes" ? true : v === "no" ? false : null;
  return typeof v === "string" && v.trim() ? v.trim() : null;
}

/** How a facility moved between two visits: more modules up than down is "Improved", the reverse "Deteriorated". A module with no score in either visit is not compared; nothing is averaged into one figure. */
export function visitTrend(before: ReadonlyMap<string, number | null>, now: ReadonlyMap<string, number | null>): "Improved" | "Deteriorated" | "No change" | "Not comparable" {
  let up = 0, down = 0, compared = 0;
  for (const [k, v] of now) { const w = before.get(k); if (v === null || w === null || w === undefined) continue; compared += 1; if (v > w) up += 1; else if (v < w) down += 1; }
  return compared === 0 ? "Not comparable" : up > down ? "Improved" : down > up ? "Deteriorated" : "No change";
}

/** One row for each facility given to an assessor (or assessed), with how many accepted assessments it has. */
export interface CoverageItem { placeId: string; facility: string; areas: ReadonlyArray<string | null>; status: string | null; assessments: number }
export function coverageRows(items: ReadonlyArray<CoverageItem>, columns: readonly ColumnDef[]): DatasetRowValues[] {
  return items.map((it, i) => {
    const values: DatasetRowValues["values"] = {};
    for (const c of columns) {
      if (c.key === FACILITY_KEY) values[c.key] = it.facility;
      else if ((AREA_KEYS as readonly string[]).includes(c.key)) values[c.key] = it.areas[(AREA_KEYS as readonly string[]).indexOf(c.key)] ?? null;
      else if (c.key === "assignment_status") values[c.key] = it.status;
      else if (c.key === "assessed") values[c.key] = it.assessments > 0 || it.status === "Done" ? "Yes" : "No";
      else if (c.key === "assessments") values[c.key] = it.assessments;
      else values[c.key] = null;
    }
    return { rowNo: i + 1, values, placeId: it.placeId };
  });
}

/** Records as rows (or, for a repeat, one row per repeated item). A figure that is not a number is not reported (null), never 0. */
export function formRows(records: ReadonlyArray<FormRecordForDataset>, columns: readonly ColumnDef[], repeatKey?: string, def?: FormDefinition, resolve?: EntryResolver): DatasetRowValues[] {
  const out: DatasetRowValues[] = [];
  // Each facility's visits in order, to say whether it improved and which visit is its latest (never for a repeat's items: they carry the record's own place).
  const order = new Map<string, FormRecordForDataset[]>();
  if (!repeatKey && def?.score) for (const r of [...records].sort((a, b) => a.submittedOn.localeCompare(b.submittedOn) || (a.visitNo ?? 0) - (b.visitNo ?? 0))) if (r.placeId) order.set(r.placeId, [...(order.get(r.placeId) ?? []), r]);
  const sectionMap = (r: FormRecordForDataset): Map<string, number | null> => new Map(computeScore(def!.score!, r.answers).sections.map((x) => [x.key, x.percent]));
  const fill = (record: FormRecordForDataset, answers: unknown, extra: Record<string, CellValue>): void => {
    const values: DatasetRowValues["values"] = { [SENT_MONTH_KEY]: record.submittedOn.slice(0, 7), ...extra };
    const sections = !repeatKey && def?.score ? new Map(computeScore(def.score, record.answers).sections.map((x) => [x.key, x.percent])) : undefined;
    for (const c of columns) {
      if (c.key in values) continue;
      if (c.key === SCORE_KEY) values[c.key] = record.score?.overall ?? null;
      // The facility column is the place a record is about; a form with no subject may have a question of its own with that key.
      else if (c.key === FACILITY_KEY && (!def || aboutAPlace(def))) values[c.key] = record.placeName ?? null;
      else if ((AREA_KEYS as readonly string[]).includes(c.key)) values[c.key] = record.areas?.[(AREA_KEYS as readonly string[]).indexOf(c.key)] ?? null;
      else if (c.key === RECORD_KEY && !repeatKey) values[c.key] = record.id ?? null;
      else if (c.key === VISIT_KEY || c.key === TREND_KEY || c.key === LATEST_KEY) {
        const visits = record.placeId ? order.get(record.placeId) : undefined;
        const at = visits ? visits.indexOf(record) : -1;
        if (at < 0) values[c.key] = null;
        else if (c.key === VISIT_KEY) values[c.key] = at + 1;
        else if (c.key === LATEST_KEY) values[c.key] = at === visits!.length - 1 ? "Yes" : "No";
        else values[c.key] = at === 0 ? "First assessment" : visitTrend(sectionMap(visits![at - 1]!), sectionMap(record));
      }
      else if (c.key.startsWith(SECTION_SCORE_PREFIX)) values[c.key] = sections?.get(c.key.slice(SECTION_SCORE_PREFIX.length)) ?? null;
      else if (c.key === BAND_KEY) values[c.key] = record.score?.band ?? null;
      else values[c.key] = cell(c, read(answers, c.sourceHeader));
    }
    out.push({ rowNo: out.length + 1, values, ...(record.placeId ? { placeId: record.placeId } : {}), periodKey: record.submittedOn.slice(0, 7) });
  };
  for (const r of records) {
    if (!repeatKey) { fill(r, resolve && def ? withLookups(r.answers, def, resolve) : r.answers, {}); continue; }
    const items = r.answers[repeatKey];
    if (Array.isArray(items)) items.forEach((item, i) => fill(r, item, { [RECORD_KEY]: r.id ?? "", [ROW_KEY]: i + 1 }));
  }
  return out;
}
