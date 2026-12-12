import { z } from "zod";
import { FormFieldSchema } from "./collection.js";

/** Phase 72: an organisation's own list. The engine re-checks everything (`checkListSchema`); these only bound the shape. */
const NoRepeatsSchema = z.object({
  id: z.string().min(1).max(64),
  fields: z.array(z.string().min(1).max(64)).min(1).max(5),
  per: z.object({ dateField: z.string().min(1).max(64), period: z.enum(["DAY", "WEEK", "MONTH", "QUARTER", "YEAR"]) }).optional(),
  message: z.string().max(300).optional(),
});

export const ListDesignSchema = z.object({
  name: z.string().trim().min(1).max(120),
  noun: z.string().trim().max(60).optional(),
  definition: z.object({ fields: z.array(FormFieldSchema).min(1).max(600) }).passthrough(),
  noRepeats: z.array(NoRepeatsSchema).max(10).optional(),
  displayFields: z.array(z.string().min(1).max(64)).max(3).optional(),
  restricted: z.boolean().optional(),
  review: z.boolean().optional(),
});
export type ListDesignInput = z.infer<typeof ListDesignSchema>;

export const UpdateListSchema = ListDesignSchema.extend({ expectedVersion: z.number().int().min(1) });

export const SaveEntrySchema = z.object({
  /** A new entry may carry its own id (offline), so a repeated send is stored once. */
  entryId: z.string().min(8).max(64).regex(/^[A-Za-z0-9_-]+$/).optional(),
  answers: z.record(z.unknown()),
  expectedVersion: z.number().int().min(1).optional(),
  via: z.enum(["FORM", "TABLE", "IMPORT", "OFFLINE"]).default("FORM"),
  note: z.string().max(500).optional(),
});

export const ListEntriesQuerySchema = z.object({
  search: z.string().max(100).optional(),
  state: z.enum(["LIVE", "RETIRED", "ALL"]).optional(),
  limit: z.coerce.number().int().min(1).max(200).optional(),
  offset: z.coerce.number().int().min(0).optional(),
});

export const SearchChoicesSchema = z.object({
  field: z.string().min(1).max(64),
  search: z.string().max(100).optional(),
  answers: z.record(z.unknown()).optional(),
});

export const RetireEntrySchema = z.object({ retire: z.boolean() });

/* ---------- Phase 72.2–72.11 ---------- */
const Word = z.string().min(1).max(200);
export const ImportEntriesSchema = z.object({ rows: z.array(z.record(z.string().max(4000))).min(1).max(5000), onDuplicate: z.enum(["SKIP", "MERGE"]).default("SKIP") });
export const ScanDuplicatesSchema = z.object({ fields: z.array(z.string().min(1).max(64)).min(1).max(5) });
export const MergeEntriesSchema = z.object({ keepId: z.string().min(8).max(64), otherId: z.string().min(8).max(64) });
export const AccessRulesSchema = z.object({
  rules: z.array(z.object({
    id: z.string().max(64).optional(), roles: z.array(z.string().max(40)).max(10), kind: z.enum(["ALL", "OWN", "FIELD_IS_MY_VALUE"]),
    ops: z.array(z.enum(["SEE", "ADD", "CHANGE", "RETIRE", "EXPORT"])).max(5), field: z.string().max(64).optional(), userValues: z.record(z.string().max(200)).optional(),
  })).max(20),
});
export const LocksSchema = z.object({
  locks: z.array(z.object({
    id: z.string().max(64).optional(), kind: z.enum(["DATE_RANGE", "UNTIL_DATE", "ANSWER_IS"]), active: z.boolean(), dateField: z.string().max(64).optional(),
    from: z.string().max(10).optional(), to: z.string().max(10).optional(), field: z.string().max(64).optional(), equals: z.string().max(200).optional(), reason: z.string().max(300),
  })).max(20),
});
export const ReviewMoveSchema = z.object({ move: z.enum(["SUBMIT", "APPROVE", "RETURN", "REOPEN"]), reason: z.string().max(500).optional() });
export const RestoreVersionSchema = z.object({ version: z.number().int().min(1) });
const ConditionSchema: z.ZodType<unknown> = z.lazy(() => z.union([
  z.object({ field: z.string().max(64), op: z.enum(["EQ", "NEQ", "GT", "GTE", "LT", "LTE", "IN", "FILLED", "EMPTY", "CONTAINS"]), value: z.union([z.string(), z.number(), z.boolean(), z.array(z.union([z.string(), z.number()]))]).optional() }),
  z.object({ all: z.array(ConditionSchema).max(10) }), z.object({ any: z.array(ConditionSchema).max(10) }),
]));
export const AutomationSchema = z.object({
  id: z.string().max(64).optional(), name: Word, active: z.boolean(),
  trigger: z.object({ kind: z.enum(["ENTRY_ADDED", "ENTRY_CHANGED", "ANSWER_BECAME", "ENTRY_RETIRED", "DATE_APPROACHES"]), field: z.string().max(64).optional(), equals: z.string().max(200).optional(), dateField: z.string().max(64).optional(), daysBefore: z.number().int().min(0).max(365).optional() }),
  filter: ConditionSchema.optional(),
  actions: z.array(z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("NOTIFY"), to: z.string().min(1).max(64), message: z.string().min(1).max(500) }),
    z.object({ kind: z.literal("SET_ANSWER"), field: z.string().max(64), value: z.union([z.string().max(500), z.number(), z.boolean()]) }),
    z.object({ kind: z.literal("ADD_ENTRY"), listId: z.string().max(64), answers: z.record(z.string().max(500)) }),
  ])).min(1).max(5),
});
export const WorkOutSchema = z.object({
  groupBy: z.array(z.string().max(64)).max(3),
  measures: z.array(z.union([z.object({ kind: z.literal("COUNT") }), z.object({ kind: z.enum(["COUNT_DISTINCT", "SUM", "AVERAGE", "MIN", "MAX"]), field: z.string().max(64) })])).min(1).max(6),
});
export const CombineSchema = z.object({ parts: z.array(z.object({ listId: z.string().max(64), columns: z.record(z.string().max(64)) })).min(2).max(8) });
export const ProposeSheetSchema = z.object({ name: z.string().max(120).default(""), text: z.string().min(1).max(500_000) });
export const ProposeXlsFormSchema = z.object({ name: z.string().max(120).default(""), survey: z.array(z.record(z.string().max(2000))).max(2000), choices: z.array(z.record(z.string().max(2000))).max(20_000).default([]) });
export const MigrationSchema = z.object({ field: z.string().min(1).max(64), kind: z.enum(["TO_CHOICE_FROM_LIST", "RETARGET_LIST", "TEXT_TO_NUMBER", "TEXT_TO_DATE"]), targetListId: z.string().max(64).optional() });
export const EntryLinkSchema = z.object({ label: z.string().max(120).default(""), days: z.number().int().min(1).max(180).default(30) });
export const SyncEntriesSchema = z.object({ items: z.array(z.object({ entryId: z.string().min(8).max(64).regex(/^[A-Za-z0-9_-]+$/), listId: z.string().max(64), answers: z.record(z.unknown()), baseVersion: z.number().int().min(1).optional() })).min(1).max(500) });
export const PublicEntrySchema = z.object({ answers: z.record(z.unknown()), entryId: z.string().min(8).max(64).regex(/^[A-Za-z0-9_-]+$/).optional() });
export const ProposeFromWordsSchema = z.object({ text: z.string().trim().min(30).max(8000) });
