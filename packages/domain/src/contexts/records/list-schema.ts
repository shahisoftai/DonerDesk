import type { FormDefinition, FormField, FormProblem } from "../collection/form-model.js";
import { validateFormDefinition } from "../collection/form-definition-check.js";
import { noRepeatsProblems, type NoRepeatsRule } from "./no-repeats.js";

/**
 * A list (Phase 72): the organisation's own kind of thing ("Facilities", "Schools", "Vehicles") with typed questions. A collection
 * form is a list whose entries are submissions, so both share the one field-type table (`FIELD_TYPE_DEFS`). Database words never
 * reach a screen; see `interface-words.ts`.
 */
export interface RecordList {
  id: string;
  /** Plural name shown on screens ("Facilities"). */
  name: string;
  /** What one entry is called ("facility"); absent = "entry". */
  noun?: string;
  definition: FormDefinition;
  /** "No repeats" rules, each over one or more questions. */
  noRepeats?: ReadonlyArray<NoRepeatsRule>;
  /** The questions whose answers name an entry in pickers and linked counts, in order. Absent = the first text question. */
  displayFields?: ReadonlyArray<string>;
  /** Phase 72.4: entries of this list are handed in for review: each starts as a draft and a reviewer approves or sends it back. */
  review?: boolean;
  /** Personal data: needs a stated purpose, a lawful basis, a retention day and named viewers (the datasets' rule). */
  restricted?: boolean;
}

/** Below ActivityInfo's limits on purpose (depth 3, 30 repeating groups): raised only when real use needs more. */
export const LIST_LIMITS = { nameChars: 120, nounChars: 60, noRepeatRules: 10, displayFields: 3, repeatingGroups: 30, entries: 1_000_000 } as const;

const topKeys = (fields: ReadonlyArray<FormField>): Set<string> => new Set(fields.map((f) => f.key));

/** The one check of a list's design: the form engine's own check, plus the list's name, display questions and no-repeats rules. */
export function checkListSchema(list: RecordList): FormProblem[] {
  const problems: FormProblem[] = [...validateFormDefinition(list.definition)];
  const add = (message: string) => problems.push({ field: "", message });
  const name = list.name.trim();
  if (name === "") add("A list needs a name.");
  if (name.length > LIST_LIMITS.nameChars) add(`A list's name can be at most ${LIST_LIMITS.nameChars} characters.`);
  if ((list.noun ?? "").length > LIST_LIMITS.nounChars) add(`What one entry is called can be at most ${LIST_LIMITS.nounChars} characters.`);
  const repeats = list.definition.fields.filter((f) => f.type === "REPEAT").length;
  if (repeats > LIST_LIMITS.repeatingGroups) add(`A list can have at most ${LIST_LIMITS.repeatingGroups} repeating groups.`);
  const keys = topKeys(list.definition.fields);
  const display = list.displayFields ?? [];
  if (display.length > LIST_LIMITS.displayFields) add(`At most ${LIST_LIMITS.displayFields} questions can name an entry.`);
  for (const k of display) if (!keys.has(k)) add(`"${k}" is not a question of this list, so it cannot name an entry.`);
  if ((list.noRepeats ?? []).length > LIST_LIMITS.noRepeatRules) add(`A list can have at most ${LIST_LIMITS.noRepeatRules} "no repeats" rules.`);
  for (const rule of list.noRepeats ?? []) for (const m of noRepeatsProblems(rule, list.definition.fields)) add(m);
  return problems;
}

/** What one entry is called on screens. */
export const entryNoun = (list: Pick<RecordList, "noun">): string => (list.noun?.trim() ? list.noun.trim() : "entry");
