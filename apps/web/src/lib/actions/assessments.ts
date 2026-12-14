"use server";

import { AssignFacilitiesSchema, CorrectiveActionSchema, MoveAssignmentSchema, SaveDraftSchema, ApplyKitSchema, SetFormAccessSchema, SetFormLocksSchema, SetFormAutomationsSchema, FindFormDuplicatesSchema, MergeFormRecordsSchema, SetMemberParameterSchema, ImportFromApiSchema, SaveFormViewSchema } from "@donordesk/contracts";
import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { flattenZodFields } from "@/lib/shared/validation";
import type { Result } from "@/lib/shared/result";
import type { AppError } from "@/lib/shared/app-error";
import { OkResponseSchema } from "./_schemas";
import {
  ActionResultSchema, AssignResultSchema, ComparisonSchema, DraftEnvelopeSchema, DraftSchema, FormAssignmentsSchema, KitAppliedSchema, KitListSchema, MyAssignmentsSchema, MyDraftListSchema, PrefillSchema, ProposalSchema, ScoreSchema, XlsFormProposalSchema,
  type AssignmentView, type ComparisonView, type DraftView, type FormAssignmentsView, type KitView, type MyDraftView, type PrefillView, type ProposalView, type ScoreView, type XlsFormProposalView,
} from "@/lib/server/schemas-assessments";
import { ProjectPeopleResponseSchema } from "@/lib/server/schemas";
import { z } from "zod";

const invalid = (error: Parameters<typeof flattenZodFields>[0]) => ({
  ok: false as const,
  error: { kind: "validation" as const, message: "Please correct the highlighted fields.", fields: flattenZodFields(error) },
});
const enc = encodeURIComponent;
const withPlace = (placeId?: string) => (placeId ? `?placeId=${enc(placeId)}` : "");

/** The person's own draft of a form for a facility (or none). */
export async function getCollectionDraftAction(formId: string, placeId?: string): Promise<Result<DraftView | null, AppError>> {
  const context = await requireSession();
  const r = await gatewayRequest(`/v1/collection-forms/${enc(formId)}/draft${withPlace(placeId)}`, DraftEnvelopeSchema, context.token);
  return r.ok ? { ok: true, value: r.value.draft } : r;
}

export async function saveCollectionDraftAction(formId: string, input: unknown): Promise<Result<DraftView, AppError>> {
  const context = await requireSession();
  const parsed = SaveDraftSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  return gatewayRequest(`/v1/collection-forms/${enc(formId)}/draft`, DraftSchema, context.token, { method: "PUT", body: parsed.data });
}

export async function discardCollectionDraftAction(formId: string, placeId?: string): Promise<Result<undefined, AppError>> {
  const context = await requireSession();
  const r = await gatewayRequest(`/v1/collection-forms/${enc(formId)}/draft${withPlace(placeId)}`, OkResponseSchema, context.token, { method: "DELETE" });
  return r.ok ? { ok: true, value: undefined } : r;
}

export async function listMyCollectionDraftsAction(): Promise<Result<MyDraftView[], AppError>> {
  const context = await requireSession();
  const r = await gatewayRequest("/v1/me/collection-drafts", MyDraftListSchema, context.token);
  return r.ok ? { ok: true, value: r.value.drafts } : r;
}

export async function listMyFacilityAssignmentsAction(): Promise<Result<AssignmentView[], AppError>> {
  const context = await requireSession();
  const r = await gatewayRequest("/v1/me/facility-assignments", MyAssignmentsSchema, context.token);
  return r.ok ? { ok: true, value: r.value.assignments } : r;
}

export async function listFormAssignmentsAction(formId: string, level?: number): Promise<Result<FormAssignmentsView, AppError>> {
  const context = await requireSession();
  return gatewayRequest(`/v1/collection-forms/${enc(formId)}/assignments${level !== undefined ? `?level=${level}` : ""}`, FormAssignmentsSchema, context.token);
}

export async function assignFacilitiesAction(formId: string, input: unknown): Promise<Result<z.infer<typeof AssignResultSchema>, AppError>> {
  const context = await requireSession();
  const parsed = AssignFacilitiesSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  return gatewayRequest(`/v1/collection-forms/${enc(formId)}/assignments`, AssignResultSchema, context.token, { method: "POST", body: parsed.data });
}

export async function moveFacilityAssignmentAction(assignmentId: string, input: unknown): Promise<Result<undefined, AppError>> {
  const context = await requireSession();
  const parsed = MoveAssignmentSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const r = await gatewayRequest(`/v1/collection-assignments/${enc(assignmentId)}/move`, OkResponseSchema, context.token, { method: "POST", body: parsed.data });
  return r.ok ? { ok: true, value: undefined } : r;
}

export async function getAssessmentPrefillAction(formId: string, placeId: string): Promise<Result<PrefillView, AppError>> {
  const context = await requireSession();
  return gatewayRequest(`/v1/collection-forms/${enc(formId)}/prefill?placeId=${enc(placeId)}`, PrefillSchema, context.token);
}

export async function getRecordScoreAction(recordId: string): Promise<Result<ScoreView, AppError>> {
  const context = await requireSession();
  return gatewayRequest(`/v1/collection-records/${enc(recordId)}/score`, ScoreSchema, context.token);
}

export async function compareVisitsAction(recordId: string, againstId?: string): Promise<Result<ComparisonView, AppError>> {
  const context = await requireSession();
  return gatewayRequest(`/v1/collection-records/${enc(recordId)}/compare${againstId ? `?against=${enc(againstId)}` : ""}`, ComparisonSchema, context.token);
}

/** From a low item to a request or a problem: one click, always a person's choice. */
export async function createCorrectiveActionAction(recordId: string, input: unknown): Promise<Result<z.infer<typeof ActionResultSchema>, AppError>> {
  const context = await requireSession();
  const parsed = CorrectiveActionSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  return gatewayRequest(`/v1/collection-records/${enc(recordId)}/actions`, ActionResultSchema, context.token, { method: "POST", body: parsed.data });
}

export async function listFormKitsAction(): Promise<Result<KitView[], AppError>> {
  const context = await requireSession();
  const r = await gatewayRequest("/v1/form-kits", KitListSchema, context.token);
  return r.ok ? { ok: true, value: r.value.kits } : r;
}

export async function applyFormKitAction(input: unknown): Promise<Result<z.infer<typeof KitAppliedSchema>, AppError>> {
  const context = await requireSession();
  const parsed = ApplyKitSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  return gatewayRequest("/v1/form-kits/apply", KitAppliedSchema, context.token, { method: "POST", body: parsed.data });
}

/** Reads a Word or Excel tool into a proposed form. Sends the file as multipart; nothing is saved. */
export async function proposeFormFromFileAction(formData: FormData): Promise<Result<ProposalView, AppError>> {
  const context = await requireSession();
  return gatewayRequest("/v1/collection-forms/propose", ProposalSchema, context.token, { method: "POST", formData, timeoutMs: 90_000 });
}

/** The active members of a project, for choosing who gets which facilities. */
export async function listAssessorsAction(projectId: string): Promise<Result<Array<{ userId: string; name: string; role: string }>, AppError>> {
  const context = await requireSession();
  const r = await gatewayRequest(`/v1/projects/${enc(projectId)}/people`, ProjectPeopleResponseSchema, context.token);
  return r.ok ? { ok: true, value: r.value.items } : r;
}

/** Reads an XLSForm (survey and choices sheets) into a proposed form. Nothing is saved. */
export async function proposeFormFromXlsFormAction(formData: FormData): Promise<Result<XlsFormProposalView, AppError>> {
  const context = await requireSession();
  return gatewayRequest("/v1/collection-forms/propose/xlsform", XlsFormProposalSchema, context.token, { method: "POST", formData, timeoutMs: 90_000 });
}

/** Who sees which records of a form (Phase 73.5). Limits viewing and exporting only; totals still count every accepted record. */
export async function setFormAccessAction(formId: string, input: unknown): Promise<Result<{ rules: number }, AppError>> {
  const context = await requireSession();
  const parsed = SetFormAccessSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: { kind: "validation", message: "Check the rules.", fields: flattenZodFields(parsed.error) } as AppError };
  return gatewayRequest(`/v1/collection-forms/${encodeURIComponent(formId)}/access`, z.object({ rules: z.number() }), context.token, { method: "PUT", body: parsed.data });
}

/** Records that already share the answers a "no repeats" rule forbids (listed only). */
export async function checkFormRepeatsAction(formId: string): Promise<Result<{ checked: number; groups: Array<{ ruleId: string; sentence: string; recordIds: string[] }> }, AppError>> {
  const context = await requireSession();
  return gatewayRequest(`/v1/collection-forms/${encodeURIComponent(formId)}/repeats`, z.object({ checked: z.number(), groups: z.array(z.object({ ruleId: z.string(), sentence: z.string(), recordIds: z.array(z.string()) })) }), context.token);
}

/** Closed periods and closing rules on a form (Phase 74.3a). The whole list is sent. */
export async function setFormLocksAction(formId: string, input: unknown): Promise<Result<{ locks: number; active: number }, AppError>> {
  const context = await requireSession();
  const parsed = SetFormLocksSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: { kind: "validation", message: "Check the closed periods.", fields: flattenZodFields(parsed.error) } as AppError };
  return gatewayRequest(`/v1/collection-forms/${enc(formId)}/locks`, z.object({ locks: z.number(), active: z.number() }), context.token, { method: "PUT", body: parsed.data });
}

/** "When … then tell someone" rules on a form (Phase 74.3d). The whole list is sent. */
export async function setFormAutomationsAction(formId: string, input: unknown): Promise<Result<{ rules: number; active: number }, AppError>> {
  const context = await requireSession();
  const parsed = SetFormAutomationsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: { kind: "validation", message: "Check the rules.", fields: flattenZodFields(parsed.error) } as AppError };
  return gatewayRequest(`/v1/collection-forms/${enc(formId)}/automations`, z.object({ rules: z.number(), active: z.number() }), context.token, { method: "PUT", body: parsed.data });
}

const DuplicateGroupsSchema = z.array(z.object({ key: z.string(), records: z.array(z.object({ id: z.string(), status: z.string(), submittedOn: z.string(), answers: z.record(z.unknown()) })) }));
export type DuplicateGroupView = z.infer<typeof DuplicateGroupsSchema>[number];

/** Groups of records that share the answers to the chosen questions (Phase 74.3b). Reads only. */
export async function findFormDuplicatesAction(formId: string, input: unknown): Promise<Result<DuplicateGroupView[], AppError>> {
  const context = await requireSession();
  const parsed = FindFormDuplicatesSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: { kind: "validation", message: "Choose the questions.", fields: flattenZodFields(parsed.error) } as AppError };
  return gatewayRequest(`/v1/collection-forms/${enc(formId)}/duplicates`, DuplicateGroupsSchema, context.token, { method: "POST", body: parsed.data });
}

/** Folds records into one primary; the others are set aside, never deleted (Phase 74.3b). */
export async function mergeFormRecordsAction(formId: string, input: unknown): Promise<Result<{ primaryId: string; merged: number; filled: string[]; replaced: string[]; unresolved: string[] }, AppError>> {
  const context = await requireSession();
  const parsed = MergeFormRecordsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: { kind: "validation", message: "Check the records to merge.", fields: flattenZodFields(parsed.error) } as AppError };
  return gatewayRequest(`/v1/collection-forms/${enc(formId)}/merge`, z.object({ primaryId: z.string(), merged: z.number(), filled: z.array(z.string()), replaced: z.array(z.string()), unresolved: z.array(z.string()) }), context.token, { method: "POST", body: parsed.data });
}

/** Who did what to a record, and when (Phase 74.3c). */
export async function getFormRecordHistoryAction(recordId: string): Promise<Result<Array<{ at: string; by: string; what: string }>, AppError>> {
  const context = await requireSession();
  const r = await gatewayRequest(`/v1/collection-records/${enc(recordId)}/history`, z.object({ entries: z.array(z.object({ at: z.string(), by: z.string(), what: z.string() })) }), context.token);
  return r.ok ? { ok: true, value: r.value.entries } : r;
}

/** The values set for the people of a project (Phase 74.2). */
export async function listMemberParametersAction(projectId: string): Promise<Result<Array<{ userId: string; parameters: Record<string, string> }>, AppError>> {
  const context = await requireSession();
  return gatewayRequest(`/v1/projects/${enc(projectId)}/member-parameters`, z.array(z.object({ userId: z.string(), parameters: z.record(z.string()) })), context.token);
}
export async function setMemberParameterAction(projectId: string, userId: string, key: string, input: unknown): Promise<Result<{ ok: boolean }, AppError>> {
  const context = await requireSession();
  const parsed = SetMemberParameterSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: { kind: "validation", message: "Give the value.", fields: flattenZodFields(parsed.error) } as AppError };
  return gatewayRequest(`/v1/projects/${enc(projectId)}/members/${enc(userId)}/parameters/${enc(key)}`, z.object({ ok: z.boolean() }), context.token, { method: "PUT", body: parsed.data });
}
export async function removeMemberParameterAction(projectId: string, userId: string, key: string): Promise<Result<{ ok: boolean }, AppError>> {
  const context = await requireSession();
  return gatewayRequest(`/v1/projects/${enc(projectId)}/members/${enc(userId)}/parameters/${enc(key)}`, z.object({ ok: z.boolean() }), context.token, { method: "DELETE" });
}

const ApiImportSchema = z.object({
  total: z.number(), valid: z.number(), invalid: z.number(), saved: z.number(),
  unknownColumns: z.array(z.string()), missingColumns: z.array(z.string()),
  rows: z.array(z.object({ rowNumber: z.number(), problems: z.array(z.unknown()), ignored: z.array(z.string()) })),
  columns: z.array(z.string()), matched: z.array(z.object({ question: z.string(), column: z.string() })), unused: z.array(z.string()), missingRequired: z.array(z.string()),
});
export type ApiImportView = z.infer<typeof ApiImportSchema>;

/** Records from another system's web address (Phase 74.10), checked or brought in. The address and key are used for this request only. */
export async function importFromApiAction(formId: string, input: unknown): Promise<Result<ApiImportView, AppError>> {
  const context = await requireSession();
  const parsed = ImportFromApiSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: { kind: "validation", message: "Check the address and the key.", fields: flattenZodFields(parsed.error) } as AppError };
  return gatewayRequest(`/v1/collection-forms/${enc(formId)}/import-from-api`, ApiImportSchema, context.token, { method: "POST", body: parsed.data, timeoutMs: 90_000 });
}

const FormViewSchemaOut = z.object({ id: z.string(), formId: z.string(), ownerId: z.string(), name: z.string(), shared: z.boolean(), updatedAt: z.string(), config: z.object({ columns: z.array(z.string()).optional(), search: z.string().optional(), sort: z.object({ key: z.string(), dir: z.enum(["ASC", "DESC"]) }).optional() }) });
export type FormViewView = z.infer<typeof FormViewSchemaOut>;

/** The saved views of a form's records that this person may use (Phase 74.7). */
export async function listFormViewsAction(formId: string): Promise<Result<FormViewView[], AppError>> {
  const context = await requireSession();
  return gatewayRequest(`/v1/collection-forms/${enc(formId)}/views`, z.array(FormViewSchemaOut), context.token);
}
export async function saveFormViewAction(formId: string, input: unknown): Promise<Result<FormViewView, AppError>> {
  const context = await requireSession();
  const parsed = SaveFormViewSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: { kind: "validation", message: "Check the view.", fields: flattenZodFields(parsed.error) } as AppError };
  return gatewayRequest(`/v1/collection-forms/${enc(formId)}/views`, FormViewSchemaOut, context.token, { method: "PUT", body: parsed.data });
}
export async function deleteFormViewAction(formId: string, viewId: string): Promise<Result<{ ok: boolean }, AppError>> {
  const context = await requireSession();
  return gatewayRequest(`/v1/collection-forms/${enc(formId)}/views/${enc(viewId)}`, z.object({ ok: z.boolean() }), context.token, { method: "DELETE" });
}
