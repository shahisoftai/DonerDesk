import { z } from "zod";

const Type = z.object({ key: z.string(), label: z.string(), sector: z.string().optional() });
export const FacilityFieldSchema = z.object({
  key: z.string(), label: z.string(), kind: z.enum(["TEXT", "NUMBER", "YES_NO", "CHOICE", "DATE"]),
  options: z.array(z.string()).optional(), types: z.array(z.string()).optional(), unit: z.string().optional(),
});
export const RegistryRowSchema = z.object({
  id: z.string(), name: z.string(), path: z.string(), code: z.string(), typeKey: z.string(), typeLabel: z.string(), pinned: z.boolean(),
  values: z.record(z.union([z.string(), z.number(), z.boolean()])), shown: z.record(z.string()), fieldKeys: z.array(z.string()), filled: z.number(), applicable: z.number(),
});
export const FacilityRegistrySchema = z.object({
  fields: z.array(FacilityFieldSchema), types: z.array(Type), suggested: z.record(z.array(FacilityFieldSchema)),
  rows: z.array(RegistryRowSchema), canEdit: z.boolean(), canDefine: z.boolean(), csv: z.string(),
});
export const FacilityImportSchema = z.object({ applied: z.boolean(), rows: z.number(), facilities: z.number(), problems: z.array(z.object({ row: z.number(), message: z.string() })), notes: z.array(z.string()) });
export type FacilityField = z.infer<typeof FacilityFieldSchema>;
export type RegistryRow = z.infer<typeof RegistryRowSchema>;
export type FacilityRegistry = z.infer<typeof FacilityRegistrySchema>;
export type FacilityImport = z.infer<typeof FacilityImportSchema>;
