"use server";

import { z } from "zod";
import { AccessRulesSchema, AutomationSchema, CombineSchema, ImportEntriesSchema, LocksSchema, MigrationSchema, ProposeFromWordsSchema, ProposeSheetSchema, ReviewMoveSchema, WorkOutSchema } from "@donordesk/contracts";
import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import type { Result } from "@/lib/shared/result";
import type { AppError } from "@/lib/shared/app-error";

/**
 * Phase 72.2-72.10: everything a person does with a list beyond filling it in. Each action checks its input with the same schema the
 * API uses, then asks the API (which applies the real rules); none keeps data of its own. A "use server" file exports only async functions.
 */
const Any = z.any();
type Out = Result<any, AppError>; // eslint-disable-line @typescript-eslint/no-explicit-any
const bad = (message: string): { ok: false; error: AppError } => ({ ok: false, error: { kind: "validation", message, fields: {} } });
const enc = encodeURIComponent;

async function call(path: string, method: "GET" | "POST" | "PUT" | "DELETE", body?: unknown): Promise<Out> {
  const s = await requireSession();
  return gatewayRequest(path, Any, s.token, { method, ...(body !== undefined ? { body } : {}) });
}

export async function listTemplatesAction(): Promise<Out> { return call("/v1/list-templates", "GET"); }
export async function applyTemplateAction(key: string): Promise<Out> { return call(`/v1/list-templates/${enc(key)}/apply`, "POST", {}); }
export async function proposeFromSheetAction(input: unknown): Promise<Out> { const p = ProposeSheetSchema.safeParse(input); return p.success ? call("/v1/lists/propose/sheet", "POST", p.data) : bad("Paste a sheet with a heading row and at least one row of answers."); }
export async function proposeFromWordsAction(input: unknown): Promise<Out> { const p = ProposeFromWordsSchema.safeParse(input); return p.success ? call("/v1/lists/propose/words", "POST", p.data) : bad("Write a few sentences about what you keep track of."); }
export async function previewImportAction(listId: string, input: unknown): Promise<Out> { const p = ImportEntriesSchema.safeParse(input); return p.success ? call(`/v1/lists/${enc(listId)}/import/preview`, "POST", p.data) : bad("The sheet could not be read."); }
export async function applyImportAction(listId: string, input: unknown): Promise<Out> { const p = ImportEntriesSchema.safeParse(input); return p.success ? call(`/v1/lists/${enc(listId)}/import/apply`, "POST", p.data) : bad("The sheet could not be read."); }
export async function scanDuplicatesAction(listId: string, fields: string[]): Promise<Out> { return call(`/v1/lists/${enc(listId)}/duplicates`, "POST", { fields }); }
export async function mergeEntriesAction(listId: string, keepId: string, otherId: string): Promise<Out> { return call(`/v1/lists/${enc(listId)}/merge`, "POST", { keepId, otherId }); }
export async function getAccessAction(listId: string): Promise<Out> { return call(`/v1/lists/${enc(listId)}/access`, "GET"); }
export async function saveAccessAction(listId: string, input: unknown): Promise<Out> { const p = AccessRulesSchema.safeParse(input); return p.success ? call(`/v1/lists/${enc(listId)}/access`, "PUT", p.data) : bad("These rules could not be read."); }
export async function getLocksAction(listId: string): Promise<Out> { return call(`/v1/lists/${enc(listId)}/locks`, "GET"); }
export async function saveLocksAction(listId: string, input: unknown): Promise<Out> { const p = LocksSchema.safeParse(input); return p.success ? call(`/v1/lists/${enc(listId)}/locks`, "PUT", p.data) : bad("This closing could not be read."); }
export async function listAutomationsAction(listId: string): Promise<Out> { return call(`/v1/lists/${enc(listId)}/automations`, "GET"); }
export async function saveAutomationAction(listId: string, input: unknown): Promise<Out> { const p = AutomationSchema.safeParse(input); return p.success ? call(`/v1/lists/${enc(listId)}/automations`, "PUT", p.data) : bad("This rule could not be read."); }
export async function deleteAutomationAction(listId: string, id: string): Promise<Out> { return call(`/v1/lists/${enc(listId)}/automations/${enc(id)}`, "DELETE"); }
export async function automationRunsAction(listId: string, id: string): Promise<Out> { return call(`/v1/lists/${enc(listId)}/automations/${enc(id)}/runs`, "GET"); }
export async function workOutAction(listId: string, input: unknown): Promise<Out> { const p = WorkOutSchema.safeParse(input); return p.success ? call(`/v1/lists/${enc(listId)}/work-out`, "POST", p.data) : bad("Choose what to work out."); }
export async function combineListsAction(input: unknown): Promise<Out> { const p = CombineSchema.safeParse(input); return p.success ? call("/v1/lists/combine", "POST", p.data) : bad("Choose two or more lists to combine."); }
export async function planMigrationAction(listId: string, input: unknown): Promise<Out> { const p = MigrationSchema.safeParse(input); return p.success ? call(`/v1/lists/${enc(listId)}/migrations/plan`, "POST", p.data) : bad("Choose the question and the change."); }
export async function applyMigrationAction(listId: string, input: unknown): Promise<Out> { const p = MigrationSchema.safeParse(input); return p.success ? call(`/v1/lists/${enc(listId)}/migrations/apply`, "POST", p.data) : bad("Choose the question and the change."); }
export async function listLinksAction(listId: string): Promise<Out> { return call(`/v1/lists/${enc(listId)}/links`, "GET"); }
export async function createLinkAction(listId: string, label: string, days: number): Promise<Out> { return call(`/v1/lists/${enc(listId)}/links`, "POST", { label, days }); }
export async function revokeLinkAction(id: string): Promise<Out> { return call(`/v1/list-links/${enc(id)}`, "DELETE"); }
export async function reviewEntryAction(entryId: string, input: unknown): Promise<Out> { const p = ReviewMoveSchema.safeParse(input); return p.success ? call(`/v1/list-entries/${enc(entryId)}/review`, "POST", p.data) : bad("This move could not be read."); }
export async function restoreVersionAction(entryId: string, version: number): Promise<Out> { return call(`/v1/list-entries/${enc(entryId)}/restore`, "POST", { version }); }
export async function listImpactAction(listId: string, definition: unknown): Promise<Out> { return call(`/v1/lists/${enc(listId)}/impact`, "POST", { definition }); }
export async function planConvergenceAction(): Promise<Out> { return call("/v1/lists/facility-convergence", "GET"); }
export async function planFormConvergenceAction(formId: string): Promise<Out> { return call(`/v1/lists/form-convergence/${encodeURIComponent(formId)}`, "GET"); }
export async function applyFormConvergenceAction(formId: string): Promise<Out> { return call(`/v1/lists/form-convergence/${encodeURIComponent(formId)}`, "POST", {}); }
export async function applyConvergenceAction(): Promise<Out> { return call("/v1/lists/facility-convergence", "POST", {}); }
