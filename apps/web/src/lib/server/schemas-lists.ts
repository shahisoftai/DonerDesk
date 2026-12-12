import { z } from "zod";

/** Phase 72: what the API returns for lists and entries. The design is passed through as the engine defines it. */
export const ListViewSchema = z.object({
  id: z.string(),
  name: z.string(),
  noun: z.string().optional(),
  definition: z.object({ fields: z.array(z.record(z.unknown())) }).passthrough(),
  noRepeats: z.array(z.object({ id: z.string(), fields: z.array(z.string()), per: z.object({ dateField: z.string(), period: z.string() }).optional(), message: z.string().optional() })).optional(),
  displayFields: z.array(z.string()).optional(),
  review: z.boolean().optional(),
  version: z.number(),
  updatedAt: z.string(),
}).passthrough();
export type ListView = z.infer<typeof ListViewSchema>;
export const ListListSchema = z.array(ListViewSchema);

export const EntryViewSchema = z.object({
  id: z.string(),
  listId: z.string(),
  values: z.record(z.unknown()),
  state: z.enum(["LIVE", "RETIRED"]),
  reviewState: z.enum(["DRAFT", "SUBMITTED", "APPROVED", "RETURNED"]).optional(),
  version: z.number(),
  updatedAt: z.string(),
  label: z.string().optional(),
}).passthrough();
export type EntryView = z.infer<typeof EntryViewSchema>;
export const EntryPageSchema = z.object({ entries: z.array(EntryViewSchema), total: z.number() });

export const EntryDetailSchema = z.object({
  entry: EntryViewSchema,
  label: z.string(),
  linked: z.array(z.object({ listId: z.string(), listName: z.string(), path: z.string(), count: z.number() })),
});
export type EntryDetail = z.infer<typeof EntryDetailSchema>;

export const ChoiceListSchema = z.array(z.object({ id: z.string(), label: z.string() }));
export const HistorySchema = z.array(z.object({
  version: z.number(), actorId: z.string(), via: z.string(), at: z.string(),
  changes: z.array(z.object({ path: z.string(), from: z.unknown().optional(), to: z.unknown().optional() })), note: z.string().optional(),
}).passthrough());
export type HistoryView = z.infer<typeof HistorySchema>;
