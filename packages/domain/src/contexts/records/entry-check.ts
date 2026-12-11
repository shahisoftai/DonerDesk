import type { FormProblem } from "../collection/form-model.js";
import { validateSubmission } from "../collection/form-rules.js";
import { linksOf, type EntryLink } from "./links.js";
import type { RecordList } from "./list-schema.js";
import { repeatKeysOf, type RepeatKey } from "./no-repeats.js";

export interface EntryCheck {
  /** The answers to keep, normalised by the field-type table. */
  values: Record<string, unknown>;
  problems: FormProblem[];
  /** Entries this one points at; the write path checks each exists and may be seen. */
  links: EntryLink[];
  /** "No repeats" keys this entry claims; the store refuses a key another entry holds. */
  repeatKeys: RepeatKey[];
}

/**
 * The one pure check of an entry, used by every path that writes one (form, table, import, public link, API, offline sync,
 * automation, guided change). It never reads storage: existence and repeats are the write path's checks against the indexes.
 */
export function checkEntry(list: RecordList, answers: Readonly<Record<string, unknown>>): EntryCheck {
  const result = validateSubmission(list.definition, answers);
  return {
    values: result.values,
    problems: result.problems,
    links: linksOf(list.definition.fields, result.values),
    repeatKeys: repeatKeysOf(list.noRepeats ?? [], result.values),
  };
}
