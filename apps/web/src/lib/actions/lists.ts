"use server";

import { ListDesignSchema, SaveEntrySchema, UpdateListSchema } from "@donordesk/contracts";
import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import type { Result } from "@/lib/shared/result";
import type { AppError } from "@/lib/shared/app-error";
import {
  EntryDetailSchema, EntryPageSchema, EntryViewSchema, HistorySchema, ListListSchema, ListViewSchema,
  type EntryDetail, type EntryView, type HistoryView, type ListView,
} from "@/lib/server/schemas-lists";

const invalid = (message: string): { ok: false; error: AppError } => ({ ok: false, error: { kind: "validation", message, fields: {} } });
const enc = encodeURIComponent;

/** The organisation's lists (Phase 72). */
export async function listListsAction(): Promise<Result<ListView[], AppError>> {
  const s = await requireSession();
  return gatewayRequest("/v1/lists", ListListSchema, s.token);
}

export async function getListAction(id: string): Promise<Result<ListView, AppError>> {
  const s = await requireSession();
  return gatewayRequest(`/v1/lists/${enc(id)}`, ListViewSchema, s.token);
}

export async function createListAction(input: unknown): Promise<Result<ListView, AppError>> {
  const s = await requireSession();
  const parsed = ListDesignSchema.safeParse(input);
  if (!parsed.success) return invalid("Give the list a name and at least one question.");
  return gatewayRequest("/v1/lists", ListViewSchema, s.token, { method: "POST", body: parsed.data });
}

export async function updateListAction(id: string, input: unknown): Promise<Result<ListView, AppError>> {
  const s = await requireSession();
  const parsed = UpdateListSchema.safeParse(input);
  if (!parsed.success) return invalid("Give the list a name and at least one question.");
  return gatewayRequest(`/v1/lists/${enc(id)}`, ListViewSchema, s.token, { method: "PUT", body: parsed.data });
}

export async function listEntriesAction(listId: string, query: { search?: string; state?: "LIVE" | "RETIRED" | "ALL"; offset?: number; limit?: number } = {}): Promise<Result<{ entries: EntryView[]; total: number }, AppError>> {
  const s = await requireSession();
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== "") q.set(k, String(v));
  return gatewayRequest(`/v1/lists/${enc(listId)}/entries?${q.toString()}`, EntryPageSchema, s.token);
}

export async function saveEntryAction(listId: string, input: unknown): Promise<Result<EntryView, AppError>> {
  const s = await requireSession();
  const parsed = SaveEntrySchema.safeParse(input);
  if (!parsed.success) return invalid("These answers could not be read. Check them and try again.");
  return gatewayRequest(`/v1/lists/${enc(listId)}/entries`, EntryViewSchema, s.token, { method: "POST", body: parsed.data });
}

export async function getEntryAction(entryId: string): Promise<Result<EntryDetail, AppError>> {
  const s = await requireSession();
  return gatewayRequest(`/v1/list-entries/${enc(entryId)}`, EntryDetailSchema, s.token);
}

export async function entryHistoryAction(entryId: string): Promise<Result<HistoryView, AppError>> {
  const s = await requireSession();
  return gatewayRequest(`/v1/list-entries/${enc(entryId)}/history`, HistorySchema, s.token);
}

export async function retireEntryAction(entryId: string, retire: boolean): Promise<Result<EntryView, AppError>> {
  const s = await requireSession();
  return gatewayRequest(`/v1/list-entries/${enc(entryId)}/retire`, EntryViewSchema, s.token, { method: "POST", body: { retire } });
}

/** Live entries of a list to choose from, by words (a "choose from a list" question in any form). */
export async function chooseFromListAction(listId: string, search: string): Promise<Result<Array<{ id: string; label: string; values: Record<string, unknown> }>, AppError>> {
  const r = await listEntriesAction(listId, { search: search.trim(), state: "LIVE", limit: 30 });
  return r.ok ? { ok: true, value: r.value.entries.map((e) => ({ id: e.id, label: e.label ?? e.id, values: e.values })) } : r;
}

/** Labels for entries already chosen, so an answer reads as a name, never an id. */
export async function entryLabelsAction(ids: string[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const id of [...new Set(ids)].slice(0, 50)) { const r = await getEntryAction(id); if (r.ok) out[id] = r.value.label; }
  return out;
}
