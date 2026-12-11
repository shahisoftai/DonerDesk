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
