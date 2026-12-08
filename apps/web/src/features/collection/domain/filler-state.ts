import { FIELD_TYPE_DEFS, blank, isNotApplicable, visibleFields, type Condition, type FormDefinition, type FormField, type FormProblem, type GridColumn } from "@donordesk/domain/contexts/collection/index.js";

/**
 * The filler's pure rules (Phase 62): how a long form splits into sections, how far each section is answered, and how a problem finds the
 * question it belongs to. No React, no clock, no network; the screen only draws what this says.
 */
export interface FillSection {
  key: string;
  title: string;
  intro?: string;
  /** The questions (and notes) of the section that are asked for these answers, in order. */
  fields: FormField[];
}

/** Splits the asked fields at each section heading. Fields before the first heading form a "General" section only when there are any. */
export function sectionsOf(form: FormDefinition, answers: Readonly<Record<string, unknown>>, generalTitle: string): FillSection[] {
  const asked = visibleFields(form, answers);
  const out: FillSection[] = [];
  let current: FillSection = { key: "_general", title: generalTitle, fields: [] };
  for (const f of asked) {
    if (f.type === "SECTION") {
      if (current.fields.length > 0 || out.length > 0 || current.key !== "_general") out.push(current);
      current = { key: f.key, title: f.label, ...(f.help ? { intro: f.help } : {}), fields: [] };
    } else current.fields.push(f);
  }
  if (current.fields.length > 0 || out.length === 0) out.push(current);
  return out.filter((s) => s.fields.length > 0 || s.key !== "_general");
}

export const askable = (f: FormField): boolean => FIELD_TYPE_DEFS[f.type].asks && !FIELD_TYPE_DEFS[f.type].computed;

export interface SectionProgress { asked: number; answered: number; problems: number; /** The person has been through this section: optional questions left blank no longer hold it back from being done. */ reviewed?: boolean }

/** A section is done when it has no problem and every question is answered, or the person has been through it (optional ones may stay blank). */
export const sectionDone = (p: SectionProgress): boolean => p.asked > 0 && p.problems === 0 && (p.answered === p.asked || p.reviewed === true);

/** Counts the questions of a section that have an answer (a "not applicable" counts as answered) and the problems that sit inside it. */
export function sectionProgress(section: FillSection, answers: Readonly<Record<string, unknown>>, problems: ReadonlyMap<string, unknown>): SectionProgress {
  const keys = section.fields.filter(askable);
  const answered = keys.filter((f) => !blank(answers[f.key]) || isNotApplicable(answers[f.key])).length;
  let count = 0;
  for (const path of problems.keys()) if (keys.some((f) => path === f.key || path.startsWith(`${f.key}.`) || path.startsWith(`${f.key}[`))) count += 1;
  return { asked: keys.length, answered, problems: count };
}

/** The first problem of each question, by the path the rule engine gives it (`blocks[1].name`, `offices.ms.count`). */
export function problemsByPath(problems: ReadonlyArray<FormProblem>, say: (p: FormProblem) => string): Map<string, string> {
  const out = new Map<string, string>();
  for (const p of problems) if (!out.has(p.field)) out.set(p.field, say(p));
  return out;
}

/** The problems that name the form as a whole or a rule across answers (a constraint), which have no single question to sit beside. */
export const formLevelProblems = (problems: ReadonlyArray<FormProblem>): FormProblem[] => problems.filter((p) => p.code === "CONSTRAINT" || p.field === "");

/** A set of answers with one path changed, without touching the original (a repeat row or a grid cell). */
export function withAnswer(answers: Readonly<Record<string, unknown>>, key: string, value: unknown): Record<string, unknown> {
  const next = { ...answers };
  if (value === undefined) delete next[key]; else next[key] = value;
  return next;
}
export const withRows = (rows: ReadonlyArray<Record<string, unknown>>, index: number, row: Record<string, unknown>): Array<Record<string, unknown>> => rows.map((r, i) => (i === index ? row : r));

/**
 * Phase 71 — rules for the colour, the wording and the shape of a long form on a small screen. Pure, like the rest of this file.
 */

/** Which of the eight section colours a section wears (1 to 8). Sections that share a printed number ("Section 7: Wards: …") share a colour; one with no number is coloured by its place. */
export function sectionHue(title: string, index: number): number {
  const m = /^\s*(?:section|module|part)\s+(\d+)/i.exec(title);
  const n = m ? Number(m[1]) : index + 1;
  return ((n - 1) % 8 + 8) % 8 + 1;
}

const SHORT_ANSWER = /\b(name|contact|phone|mobile|cell|district|tehsil|village|city|code|designation|email|e-mail|address)\b/i;
const LONG_ANSWER = /\b(description|describe|remarks?|comments?|details?|explain|reason|notes?|observations?|occupied areas)\b/i;
/** A question whose answer is a word or two (a name, a place, a number to ring) is one line, whatever maximum length the form allows it. */
export function prefersOneLine(label: string): boolean {
  const bare = label.replace(/\(optional\)/gi, " ");
  return SHORT_ANSWER.test(bare) && !LONG_ANSWER.test(bare);
}

const keysOf = (c: Condition | undefined, into: Set<string>): void => {
  if (!c) return;
  if ("field" in c) { into.add(c.field); return; }
  for (const x of "all" in c ? c.all : c.any) keysOf(x, into);
};

/** The questions whose answers decide whether a whole later section is asked (for example "does the facility have a laboratory?"). */
export function sectionGateKeys(form: Pick<FormDefinition, "fields">): ReadonlySet<string> {
  const out = new Set<string>();
  for (const f of form.fields) if (f.type === "SECTION") keysOf(f.relevantWhen, out);
  return out;
}

/** True when answering something in this section opens or closes later sections, so the screen can say so. */
export const gatesLater = (section: FillSection, gateKeys: ReadonlySet<string>): boolean => section.fields.some((f) => gateKeys.has(f.key));

const said = (column: GridColumn, v: unknown): string => {
  if (isNotApplicable(v)) return "n/a";
  if (v === undefined || v === null || v === "") return "";
  if (typeof v === "boolean") return v ? "yes" : "no";
  const raw = String(v);
  return (column.options?.find((o) => o.value === raw)?.label ?? raw).trim().toLowerCase();
};

/**
 * The columns of one checklist row worth showing on a phone card. When the first column is an answer (Yes/No/…) and the others are numbers,
 * the numbers ("Number, where applicable") are asked only once the answer is Yes or a number is already there. Text columns (remarks) always
 * stay: a remark is most useful when the answer is No. A wide screen draws the whole table and never calls this.
 */
export function columnsToShow(columns: ReadonlyArray<GridColumn>, cells: Readonly<Record<string, unknown>> | undefined): GridColumn[] {
  const [first, ...rest] = columns;
  if (!first || rest.length === 0 || (first.type !== "YES_NO" && first.type !== "SELECT")) return [...columns];
  const answer = said(first, cells?.[first.key]);
  const open = answer === "yes";
  return columns.filter((c, i) => i === 0 || c.type !== "NUMBER" || open || !blank(cells?.[c.key]));
}

/** Options short enough to be buttons: two to four choices, each a word or two. */
export function fitsAsButtons(options: ReadonlyArray<{ label: string }> | undefined): boolean {
  return !!options && options.length >= 2 && options.length <= 4 && options.every((o) => o.label.length <= 14);
}

/** How many sections are fully answered, for the progress bar (a section with nothing to ask counts as done). */
export function overallProgress(progress: ReadonlyArray<SectionProgress>): { done: number; total: number } {
  return { total: progress.length, done: progress.filter((p) => p.problems === 0 && (p.asked === 0 || sectionDone(p))).length };
}
