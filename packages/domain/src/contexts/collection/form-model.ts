import type { AccessRule } from "../records/access-rules.js";
import type { FieldAccessRule } from "./field-gate.js";
import type { EntryLock } from "../records/locks.js";
import type { FormAutomation } from "./form-automations.js";
import type { NoRepeatsRule } from "../records/no-repeats.js";
import type { ScoreRules } from "./scoring.js";

/**
 * The shape of a collection form (Phase 33.5, extended by Phase 62). Types only: every behaviour that depends on a field's type lives in
 * one row of `FIELD_TYPE_DEFS` (`field-types/`), never in a `switch` over these names.
 */
export type FormFieldType =
  | "NUMBER" | "TEXT" | "DATE" | "SELECT" | "YES_NO" | "PLACE" | "GPS" | "FILE"
  | "MULTI_SELECT" | "SIGNATURE" | "SECTION" | "NOTE" | "REPEAT" | "GRID" | "CALCULATED"
  | "REFERENCE" | "MULTI_REFERENCE" | "LOOKED_UP" | "BARCODE"
  | "SERIAL_NUMBER" | "METADATA" | "AUDIO" | "WEEK" | "FORTNIGHT" | "MONTH" | "USER";
export const FORM_FIELD_TYPES: readonly FormFieldType[] = [
  "NUMBER", "TEXT", "DATE", "SELECT", "YES_NO", "PLACE", "GPS", "FILE", "MULTI_SELECT", "SIGNATURE", "SECTION", "NOTE", "REPEAT", "GRID", "CALCULATED",
  "REFERENCE", "MULTI_REFERENCE", "LOOKED_UP", "BARCODE",
  "SERIAL_NUMBER", "METADATA", "AUDIO", "WEEK", "FORTNIGHT", "MONTH", "USER",
];

/** The id of an entry in a list (Phase 72): what a "choose from a list" answer stores. Renaming the entry never breaks the link. */
export const ENTRY_ID = /^[A-Za-z0-9_-]{8,64}$/;

/** A photo, document or drawn signature is uploaded first; the answer is the id the upload returned. */
export const FILE_ID = /^[A-Za-z0-9_-]{8,64}$/;

export type ConditionOp = "EQ" | "NEQ" | "GT" | "GTE" | "LT" | "LTE" | "IN" | "FILLED" | "EMPTY" | "CONTAINS";

export interface ConditionLeaf {
  /** The key of an earlier field. */
  field: string;
  op: ConditionOp;
  /** The value to compare with (a list for IN); not used by FILLED / EMPTY. */
  value?: string | number | boolean | ReadonlyArray<string | number>;
}

export type Condition = ConditionLeaf | { all: ReadonlyArray<Condition> } | { any: ReadonlyArray<Condition> };

/** How an answer was established (the assessment tools ask for "observation and verification of records"). */
export type HowVerified = "OBSERVED" | "RECORD_CHECKED" | "REPORTED";
export const HOW_VERIFIED: readonly HowVerified[] = ["OBSERVED", "RECORD_CHECKED", "REPORTED"];

export type GridColumnType = "NUMBER" | "TEXT" | "SELECT" | "YES_NO" | "FILE";
export interface GridColumn {
  key: string;
  label: string;
  type: GridColumnType;
  required?: boolean;
  allowNotApplicable?: boolean;
  min?: number;
  max?: number;
  options?: ReadonlyArray<{ value: string; label: string }>;
  labels?: Readonly<Record<string, string>>;
}
export interface GridRow { key: string; label: string; labels?: Readonly<Record<string, string>> }

export interface FormField {
  /** Lower-case letters, digits and underscores; stable once records exist. */
  key: string;
  label: string;
  type: FormFieldType;
  required?: boolean;
  /** Required only when this holds (ignored when the field is not shown). */
  requiredWhen?: Condition;
  /** Phase 74.6: the same three rules written as formulas (see `formula/`). A formula whose inputs are missing says nothing: the question is asked, not required, and not refused. */
  relevantFormula?: string;
  requiredFormula?: string;
  /** The answer is accepted only when the formula is TRUE; the message is shown otherwise. */
  validFormula?: { formula: string; message: string };
  /** The field is asked only when this holds; absent = always. A section that is not asked hides every field up to the next section. */
  relevantWhen?: Condition;
  min?: number;
  max?: number;
  maxLength?: number;
  options?: ReadonlyArray<{ value: string; label: string }>;
  /** Instructions shown under the question, a section's introduction, or a note's text. */
  help?: string;
  /** The wording in other languages by code ("ur", "ps", "fr"…); the label is the fallback. */
  labels?: Readonly<Record<string, string>>;
  /** The instructions in other languages, by code. */
  helpLabels?: Readonly<Record<string, string>>;
  /** "Not applicable" is an answer of its own (never a gap, never 0). */
  allowNotApplicable?: boolean;
  /** The last visit's answer is offered again (static facts such as year established). */
  carryForward?: boolean;
  /** TEXT only: the answer names a kind of thing (a cadre, a medicine, an equipment item), never a person, so a dataset may group by it. */
  asGroup?: boolean;
  /** Ask how this answer was established, and (optionally) require a file when it was checked in records. */
  verify?: { evidenceField?: string; evidenceWhen?: ReadonlyArray<HowVerified> };
  /** REPEAT: the questions asked once for each row, and how many rows are allowed. */
  fields?: ReadonlyArray<FormField>;
  minRows?: number;
  maxRows?: number;
  rowLabel?: string;
  /** GRID: the rows and the typed columns. */
  rows?: ReadonlyArray<GridRow>;
  columns?: ReadonlyArray<GridColumn>;
  /** CALCULATED: an expression over earlier fields (see `calc-expression.ts`) and the decimals kept. */
  formula?: string;
  decimals?: number;
  /** SIGNATURE: who signs (for example "Medical Superintendent"). */
  signer?: string;
  /** Phase 72.2: the answer is fixed once saved ("Set once"): a later change is refused. */
  setOnce?: boolean;
  /** Phase 72.2: only someone who may review fills it ("Filled by the reviewer"); everyone else sees it greyed out. */
  reviewerOnly?: boolean;
  /** Phase 72.2: kept out of the form; the answer is still stored, imported and shown in tables. */
  hideFromEntry?: boolean;
  /** Phase 72.2: TEXT only, how the answer must look: `0` a digit, `L` a letter, `A` a letter or digit, `\\x` the character x, anything else as written. */
  mask?: string;
  /** Phase 72.2: the answer a new entry starts with (never applied to an existing entry). */
  defaultValue?: string | number | boolean;
  /** REFERENCE / MULTI_REFERENCE ("choose from a list"): the list whose entries are offered. Fixed once entries exist, except through a guided change. */
  list?: string;
  /** MULTI_REFERENCE: the most entries that may be chosen. */
  maxChoices?: number;
  /** REFERENCE: choices are narrowed to entries whose `field` equals the answer to `by` (a district chosen earlier narrows the facilities). */
  narrowBy?: { field: string; by: string };
  /** LOOKED_UP (Phase 73.2): the earlier "choose from a list" question whose entry is read, and the list question whose answer is copied. */
  lookup?: { from: string; field: string };
  /** GPS (Phase 73.3): the least accurate fix accepted, in metres. Absent = any fix. */
  maxAccuracyM?: number;
  /** GPS: a pair typed by hand is accepted (stored as typed). Only meaningful with `maxAccuracyM`. */
  allowTyped?: boolean;
  /** NUMBER (Phase 74.5): what the figure is counted in ("children", "kg"), shown beside the box and in tables. Never converted. */
  unit?: string;
  /** SERIAL_NUMBER (Phase 74.5): text put before the number, and how many digits the number is padded to. The server gives it when the record is stored. */
  serial?: { prefix?: string; digits?: number };
  /** METADATA (Phase 74.5): which fact about the record the server writes: who added it, or who last reviewed it. */
  metadata?: "ADDED_BY" | "LAST_CHANGED_BY";
  /** BARCODE: the code formats the camera should read (informational: any text that passes `mask` is accepted). */
  formats?: ReadonlyArray<string>;
}

export type ConstraintKind = "LTE" | "GTE" | "SUM_EQUALS" | "ONE_OF_REQUIRED";
export interface FormConstraint {
  kind: ConstraintKind;
  /** LTE/GTE: [smaller, larger]; SUM_EQUALS: [total, ...parts]; ONE_OF_REQUIRED: the fields of which one must be filled. */
  fields: ReadonlyArray<string>;
  /** Shown instead of the standard sentence. */
  message?: string;
}

export type FormSubject = "FACILITY" | "PLACE" | "NONE";

export interface FormDefinition {
  fields: ReadonlyArray<FormField>;
  constraints?: ReadonlyArray<FormConstraint>;
  /** What one record is about: a facility (a place flagged as one), any place, or nothing in particular. Absent = NONE. */
  subject?: FormSubject;
  /** How answers become a score (see `scoring.ts`). */
  score?: ScoreRules;
  /** The language codes the form carries wording for, besides the default. */
  languages?: ReadonlyArray<string>;
  /** Phase 73.1: no two records may share these answers (optionally within one period). Enforced by the database. */
  noRepeats?: ReadonlyArray<NoRepeatsRule>;
  /** Phase 73.5: who sees which records. Empty/absent = today's policy. Limits viewing only, never what totals report. */
  access?: ReadonlyArray<AccessRule>;
  /** Phase 74.1: which questions a role may see or change. Absent = every question for everyone. */
  fieldAccess?: ReadonlyArray<FieldAccessRule>;
  /** Phase 74.3: closed periods and closing rules; a record whose answers fall under an active lock is not accepted. Same rule shape as lists. */
  locks?: ReadonlyArray<EntryLock>;
  /** Phase 74.3d: "when … then tell someone" rules. */
  automations?: ReadonlyArray<FormAutomation>;
}

export type Answers = Readonly<Record<string, unknown>>;

/** What kind of answer problem it is, so a screen can say it in the person's own language. Design-time problems have none. */
export type SubmissionProblemCode =
  | "REQUIRED" | "NUMBER" | "MIN" | "MAX" | "DATE" | "OPTION" | "YES_NO" | "GPS" | "TOO_LONG" | "FILE"
  | "ROWS_MIN" | "ROWS_MAX" | "CONSTRAINT" | "EVIDENCE" | "SHAPE" | "REFERENCE" | "CHOICES_MAX" | "FORMAT" | "ACCURACY";

export interface FormProblem {
  /** The field key (a path such as `blocks[2].name` inside a repeat), or "" for the form as a whole. */
  field: string;
  /** The English sentence (used by the server, the API and the tests). */
  message: string;
  /** For an answer problem: its kind, and the values the sentence needs (`label`, `min`, `max`). */
  code?: SubmissionProblemCode;
  params?: Record<string, string | number>;
}
