import { z } from "zod";

const KEY = z.string().regex(/^[a-z][a-z0-9_]{0,39}$/, "Use lower-case letters, digits and underscores, starting with a letter.");

const ConditionSchema: z.ZodType<unknown> = z.lazy(() =>
  z.union([
    z.object({ field: KEY, op: z.enum(["EQ", "NEQ", "GT", "GTE", "LT", "LTE", "IN", "FILLED", "EMPTY", "CONTAINS"]), value: z.union([z.string(), z.number(), z.boolean(), z.array(z.union([z.string(), z.number()]))]).optional() }),
    z.object({ all: z.array(ConditionSchema).max(20) }),
    z.object({ any: z.array(ConditionSchema).max(20) }),
  ]),
);

const Option = z.object({ value: z.string().max(100), label: z.string().max(300) });
const Wording = z.record(z.string().min(2).max(8), z.string().max(2000));
const GridColumnSchema = z.object({
  key: z.string().max(40), label: z.string().max(300), type: z.enum(["NUMBER", "TEXT", "SELECT", "YES_NO", "FILE"]),
  required: z.boolean().optional(), allowNotApplicable: z.boolean().optional(), min: z.number().optional(), max: z.number().optional(),
  options: z.array(Option).max(100).optional(), labels: Wording.optional(),
});
const FIELD_TYPES = ["NUMBER", "TEXT", "DATE", "SELECT", "YES_NO", "PLACE", "GPS", "FILE", "MULTI_SELECT", "SIGNATURE", "SECTION", "NOTE", "REPEAT", "GRID", "CALCULATED", "REFERENCE", "MULTI_REFERENCE", "LOOKED_UP", "BARCODE", "SERIAL_NUMBER", "METADATA", "AUDIO", "WEEK", "FORTNIGHT", "MONTH", "USER"] as const;

const FieldBase = z.object({
  key: z.string().max(40),
  label: z.string().max(2000),
  type: z.enum(FIELD_TYPES),
  required: z.boolean().optional(),
  requiredWhen: ConditionSchema.optional(),
  relevantWhen: ConditionSchema.optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  maxLength: z.number().int().min(1).max(5000).optional(),
  options: z.array(Option).max(100).optional(),
  help: z.string().max(4000).optional(),
  labels: Wording.optional(),
  helpLabels: Wording.optional(),
  allowNotApplicable: z.boolean().optional(),
  carryForward: z.boolean().optional(),
  asGroup: z.boolean().optional(),
  verify: z.object({ evidenceField: z.string().max(40).optional(), evidenceWhen: z.array(z.enum(["OBSERVED", "RECORD_CHECKED", "REPORTED"])).max(3).optional() }).optional(),
  minRows: z.number().int().min(0).max(100).optional(),
  maxRows: z.number().int().min(1).max(100).optional(),
  rowLabel: z.string().max(60).optional(),
  rows: z.array(z.object({ key: z.string().max(40), label: z.string().max(300), labels: Wording.optional() })).max(120).optional(),
  columns: z.array(GridColumnSchema).max(12).optional(),
  formula: z.string().max(400).optional(),
  decimals: z.number().int().min(0).max(10).optional(),
  signer: z.string().max(120).optional(),
  setOnce: z.boolean().optional(),
  reviewerOnly: z.boolean().optional(),
  hideFromEntry: z.boolean().optional(),
  mask: z.string().max(60).optional(),
  defaultValue: z.union([z.string().max(500), z.number(), z.boolean()]).optional(),
  list: z.string().min(1).max(64).optional(),
  maxChoices: z.number().int().min(1).max(500).optional(),
  narrowBy: z.object({ field: z.string().min(1).max(64), by: z.string().min(1).max(64) }).optional(),
  lookup: z.object({ from: z.string().min(1).max(64), field: z.string().min(1).max(64) }).optional(),
  maxAccuracyM: z.number().positive().max(10000).optional(),
  allowTyped: z.boolean().optional(),
  formats: z.array(z.string().max(30)).max(12).optional(),
  unit: z.string().max(30).optional(),
  relevantFormula: z.string().max(1024).optional(),
  requiredFormula: z.string().max(1024).optional(),
  validFormula: z.object({ formula: z.string().max(1024), message: z.string().max(300) }).optional(),
  serial: z.object({ prefix: z.string().max(20).optional(), digits: z.number().int().min(1).max(12).optional() }).optional(),
  metadata: z.enum(["ADDED_BY", "LAST_CHANGED_BY"]).optional(),
});

/** A question; a repeat holds its own questions one level down. */
export const FormFieldSchema: z.ZodType<unknown> = FieldBase.extend({ fields: z.array(z.lazy(() => FormFieldSchema)).max(40).optional() });

export const ConstraintSchema = z.object({ kind: z.enum(["LTE", "GTE", "SUM_EQUALS", "ONE_OF_REQUIRED"]), fields: z.array(z.string().max(40)).min(2).max(20), message: z.string().max(300).optional() });

export const ScoreRulesSchema = z.object({
  sections: z.array(z.object({
    key: z.string().min(1).max(40), title: z.string().min(1).max(200), weight: z.number().positive().max(1000).optional(), relevantWhen: ConditionSchema.optional(),
    items: z.array(z.object({ path: z.string().min(1).max(200), label: z.string().max(300).optional(), points: z.record(z.string().max(100), z.number().min(0).max(1000)) })).min(1).max(600),
  })).min(1).max(80),
  bands: z.array(z.object({ min: z.number().min(0).max(100), label: z.string().min(1).max(60), tone: z.enum(["GOOD", "FAIR", "POOR"]) })).min(1).max(8),
  minAnsweredShare: z.number().min(0).max(1).optional(),
  illustrative: z.boolean().optional(),
  noOverall: z.boolean().optional(),
});

export const NoRepeatsRuleSchema = z.object({
  id: z.string().min(1).max(60),
  fields: z.array(z.string().max(40)).min(1).max(6),
  per: z.object({ dateField: z.string().max(40), period: z.enum(["DAY", "WEEK", "MONTH", "QUARTER", "YEAR"]) }).optional(),
  message: z.string().max(300).optional(),
});

/** Who sees which records (Phase 73.5): the same rule shape lists use. */
export const FormAccessRuleSchema = z.object({
  id: z.string().min(1).max(60),
  roles: z.array(z.string().max(40)).max(10),
  kind: z.enum(["ALL", "OWN", "FIELD_IS_MY_VALUE", "FIELD_IS_MY_PARAMETER"]),
  ops: z.array(z.enum(["SEE", "EXPORT"])).min(1).max(2),
  field: z.string().max(40).optional(),
  userValues: z.record(z.string().max(100)).optional(),
  /** Phase 74.2: the person value (such as "partner") the answer is compared with. */
  parameter: z.string().max(30).optional(),
});
/** A person's value for a project (Phase 74.2). */
export const SetMemberParameterSchema = z.object({ value: z.string().max(200) });
/** Who sees or changes which questions (Phase 74.1). */
export const FormFieldAccessRuleSchema = z.object({
  id: z.string().min(1).max(60),
  roles: z.array(z.string().max(40)).max(10),
  op: z.enum(["VIEW", "EDIT"]),
  mode: z.enum(["ONLY", "ALL_EXCEPT"]),
  fields: z.array(z.string().max(40)).max(200),
});
export const SetFormAccessSchema = z.object({ rules: z.array(FormAccessRuleSchema).max(20), fieldRules: z.array(FormFieldAccessRuleSchema).max(20).optional() });
export type SetFormAccessInput = z.infer<typeof SetFormAccessSchema>;

export const RecordMappingSchema = z.object({
  indicatorId: z.string().min(1),
  method: z.enum(["COUNT", "SUM", "COUNT_WHERE", "PERCENT_WHERE", "AVERAGE_SCORE"]),
  valueField: z.string().max(40).optional(),
  dateField: z.string().max(40).optional(),
  dedupFields: z.array(z.string().max(40)).max(5).optional(),
  where: ConditionSchema.optional(),
  latestPerFacility: z.boolean().optional(),
});

export const SaveCollectionFormSchema = z.object({
  projectId: z.string().min(1),
  name: z.string().trim().min(1).max(200),
  description: z.string().max(2000).optional(),
  fields: z.array(FormFieldSchema).max(600),
  mappings: z.array(RecordMappingSchema).max(50).default([]),
  constraints: z.array(ConstraintSchema).max(100).optional(),
  subject: z.enum(["FACILITY", "PLACE", "NONE"]).optional(),
  score: ScoreRulesSchema.optional(),
  languages: z.array(z.string().min(2).max(8)).max(10).optional(),
  noRepeats: z.array(NoRepeatsRuleSchema).max(5).optional(),
});
export type SaveCollectionFormInput = z.infer<typeof SaveCollectionFormSchema>;

/** `id` is the client's own key for the submission, so a re-sent one (a bad connection) is stored once. */
export const SubmitRecordSchema = z.object({
  id: z.string().min(8).max(64).regex(/^[A-Za-z0-9_-]+$/).optional(),
  answers: z.record(z.unknown()),
  /** The facility or place the record is about (a form with a subject asks for it). */
  placeId: z.string().min(1).max(64).optional(),
  /** How the answers that ask for it were established, by field key. */
  how: z.record(z.string().max(40), z.string().max(20)).optional(),
  /** When the person began (the draft's first save), as an ISO time. */
  startedAt: z.string().datetime().optional(),
});
export type SubmitRecordInput = z.infer<typeof SubmitRecordSchema>;

export const PublicSubmitSchema = SubmitRecordSchema.extend({ submitterName: z.string().trim().max(120).optional() });
export type PublicSubmitInput = z.infer<typeof PublicSubmitSchema>;

export const ReviewRecordSchema = z.object({ decision: z.enum(["ACCEPT", "REJECT", "REOPEN"]), note: z.string().trim().max(2000).optional() });
export type ReviewRecordInput = z.infer<typeof ReviewRecordSchema>;

export const CreateCollectionLinkSchema = z.object({ label: z.string().trim().min(1).max(120), expiresInDays: z.number().int().min(1).max(365).default(30) });
export type CreateCollectionLinkInput = z.infer<typeof CreateCollectionLinkSchema>;

export const ApplyRecordsSchema = z.object({ reportingPeriodId: z.string().min(1) });
export type ApplyRecordsInput = z.infer<typeof ApplyRecordsSchema>;

export const ImportRecordsSchema = z.object({ text: z.string().min(1).max(2_000_000), apply: z.boolean().default(false) });
export type ImportRecordsInput = z.infer<typeof ImportRecordsSchema>;

export const SaveConnectorSchema = z.object({
  name: z.string().trim().min(1).max(120),
  kind: z.enum(["KOBOTOOLBOX", "SURVEYCTO"]),
  serverUrl: z.string().trim().min(8).max(300),
  sourceId: z.string().trim().min(3).max(80),
  /** The API token (KoboToolbox) or `user:password` (SurveyCTO). Required when the connector is made; leave out to keep the saved one. */
  credential: z.string().min(3).max(500).optional(),
  fieldMap: z.array(z.object({ sourceField: z.string().trim().min(1).max(200), formKey: z.string().min(1).max(40) })).max(100),
});
export type SaveConnectorInput = z.infer<typeof SaveConnectorSchema>;

export const SyncConnectorSchema = z.object({ apply: z.boolean().default(false) });
export type SyncConnectorInput = z.infer<typeof SyncConnectorSchema>;

/** Closed periods and closing rules on a form (Phase 74.3a): the same lock shape lists use. */
export const FormLockSchema = z.object({
  id: z.string().min(1).max(60),
  kind: z.enum(["DATE_RANGE", "UNTIL_DATE", "ANSWER_IS"]),
  active: z.boolean(),
  dateField: z.string().max(40).optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  field: z.string().max(40).optional(),
  equals: z.string().max(200).optional(),
  reason: z.string().min(1).max(300),
});
export const SetFormLocksSchema = z.object({ locks: z.array(FormLockSchema).max(30) });
export type SetFormLocksInput = z.infer<typeof SetFormLocksSchema>;

/** Finding and merging duplicate records of a form (Phase 74.3b). */
export const FindFormDuplicatesSchema = z.object({ fields: z.array(z.string().max(40)).min(1).max(6).optional() });
export type FindFormDuplicatesInput = z.infer<typeof FindFormDuplicatesSchema>;
export const MergeFormRecordsSchema = z.object({
  primaryId: z.string().min(1).max(64),
  mergeIds: z.array(z.string().min(1).max(64)).min(1).max(20),
  /** For a question where records disagree: the id of the record whose answer to keep. */
  choices: z.record(z.string().max(64)).optional(),
});
export type MergeFormRecordsInput = z.infer<typeof MergeFormRecordsSchema>;

/** "When … then tell someone" on a form (Phase 74.3d): the list rule shape, with notify the only action. */
const FormConditionSchema: z.ZodType<unknown> = z.lazy(() => z.union([
  z.object({ field: z.string().max(40), op: z.enum(["EQ", "NEQ", "GT", "GTE", "LT", "LTE", "IN", "FILLED", "EMPTY", "CONTAINS"]), value: z.union([z.string(), z.number(), z.boolean(), z.array(z.union([z.string(), z.number()]))]).optional() }),
  z.object({ all: z.array(FormConditionSchema).max(10) }),
  z.object({ any: z.array(FormConditionSchema).max(10) }),
]));
export const FormAutomationSchema = z.object({
  id: z.string().min(1).max(60),
  name: z.string().min(1).max(120),
  active: z.boolean(),
  trigger: z.object({
    kind: z.enum(["ENTRY_ADDED", "ENTRY_CHANGED", "ANSWER_BECAME", "ENTRY_RETIRED", "DATE_APPROACHES"]),
    field: z.string().max(40).optional(), equals: z.string().max(200).optional(),
    dateField: z.string().max(40).optional(), daysBefore: z.number().int().min(0).max(365).optional(),
  }),
  filter: FormConditionSchema.optional(),
  actions: z.array(z.object({ kind: z.literal("NOTIFY"), to: z.string().min(1).max(80), message: z.string().min(1).max(500) })).min(1).max(5),
});
export const SetFormAutomationsSchema = z.object({ rules: z.array(FormAutomationSchema).max(20) });
export type SetFormAutomationsInput = z.infer<typeof SetFormAutomationsSchema>;

/** Bring records in from another system's web address (Phase 74.10). Used for this request only; nothing is saved. */
export const ImportFromApiSchema = z.object({
  url: z.string().url().max(1000),
  auth: z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("NONE") }),
    z.object({ kind: z.literal("BEARER"), token: z.string().min(1).max(2000) }),
    z.object({ kind: z.literal("BASIC"), user: z.string().max(200), password: z.string().max(500) }),
  ]).default({ kind: "NONE" }),
  /** Where the list of items is inside the answer, for example data.items. */
  path: z.string().max(200).optional(),
  /** Question key -> the column that fills it, to override the automatic match. */
  mapping: z.record(z.string().max(200)).optional(),
  apply: z.boolean(),
});
export type ImportFromApiInput = z.infer<typeof ImportFromApiSchema>;

/** A saved view of a form's records (Phase 74.7). */
export const SaveFormViewSchema = z.object({
  id: z.string().min(1).max(64).optional(),
  name: z.string().min(1).max(60),
  shared: z.boolean().default(false),
  config: z.object({
    columns: z.array(z.string().max(40)).max(60).optional(),
    search: z.string().max(100).optional(),
    sort: z.object({ key: z.string().max(40), dir: z.enum(["ASC", "DESC"]) }).optional(),
  }),
});
export type SaveFormViewInput = z.infer<typeof SaveFormViewSchema>;
