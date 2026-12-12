import { entryLabelFold } from "./entry-label.js";

/**
 * Guided changes (Phase 72.9): what ActivityInfo answers with "export, re-import, delete". Each step is a row that plans the change on the
 * entries already saved and says what would not convert; applying is the application's job, through the one write path.
 */
export type MigrationKind = "TO_CHOICE_FROM_LIST" | "RETARGET_LIST" | "TEXT_TO_NUMBER" | "TEXT_TO_DATE";

export interface MigrationInput {
  field: string;
  entries: ReadonlyArray<{ id: string; values: Readonly<Record<string, unknown>> }>;
  /** The entries of the list to choose from, with the words that name each one. */
  targets?: ReadonlyArray<{ id: string; label: string }>;
  /** RETARGET_LIST: the words that name the entries of the list being left, by id. */
  currentLabels?: Readonly<Record<string, string>>;
}
export interface MigrationPlan {
  changes: Array<{ entryId: string; to: unknown }>;
  /** Entries whose answer cannot be converted, with the words as written. */
  unmatched: Array<{ entryId: string; text: string }>;
  /** More than one target has the same words: never guessed. */
  ambiguous: Array<{ entryId: string; text: string }>;
  unchanged: number;
}

function byWords(input: MigrationInput, textOf: (v: unknown, e: { values: Readonly<Record<string, unknown>> }) => string): MigrationPlan {
  const index = new Map<string, string[]>();
  for (const t of input.targets ?? []) index.set(entryLabelFold(t.label), [...(index.get(entryLabelFold(t.label)) ?? []), t.id]);
  const plan: MigrationPlan = { changes: [], unmatched: [], ambiguous: [], unchanged: 0 };
  for (const e of input.entries) {
    const raw = e.values[input.field];
    if (raw === undefined || raw === null || raw === "") { plan.unchanged += 1; continue; }
    const text = textOf(raw, e);
    const hits = index.get(entryLabelFold(text)) ?? [];
    if (hits.length === 1) plan.changes.push({ entryId: e.id, to: hits[0] });
    else if (hits.length > 1) plan.ambiguous.push({ entryId: e.id, text });
    else plan.unmatched.push({ entryId: e.id, text });
  }
  return plan;
}

function convert(input: MigrationInput, parse: (t: string) => unknown | null): MigrationPlan {
  const plan: MigrationPlan = { changes: [], unmatched: [], ambiguous: [], unchanged: 0 };
  for (const e of input.entries) {
    const raw = e.values[input.field];
    if (raw === undefined || raw === null || raw === "") { plan.unchanged += 1; continue; }
    const parsed = parse(String(raw));
    if (parsed === null) plan.unmatched.push({ entryId: e.id, text: String(raw) }); else plan.changes.push({ entryId: e.id, to: parsed });
  }
  return plan;
}

export const MIGRATION_STEPS: Readonly<Record<MigrationKind, { words: string; plan(input: MigrationInput): MigrationPlan }>> = {
  TO_CHOICE_FROM_LIST: { words: "Change this question into a choice from a list", plan: (i) => byWords(i, (v) => String(v)) },
  RETARGET_LIST: { words: "Choose from a different list", plan: (i) => byWords(i, (v) => i.currentLabels?.[String(v)] ?? "") },
  TEXT_TO_NUMBER: { words: "Change this text question into a number", plan: (i) => convert(i, (t) => { const n = Number(t.replace(/,/g, "").trim()); return t.trim() !== "" && Number.isFinite(n) ? n : null; }) },
  TEXT_TO_DATE: { words: "Change this text question into a date", plan: (i) => convert(i, (t) => (/^\d{4}-\d{2}-\d{2}$/.test(t.trim()) ? t.trim() : null)) },
};
