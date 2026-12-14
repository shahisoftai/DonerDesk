"use server";

import { z } from "zod";
import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { decodeSessionPayload } from "@/lib/shared/jwt-session";
import { ProjectsResponseSchema } from "@/lib/server/schemas";
import { FormFieldViewSchema } from "@/lib/server/schemas-collection";
import type { Result } from "@/lib/shared/result";
import type { AppError } from "@/lib/shared/app-error";
import { packFromServer, type OfflinePack } from "@/features/offline/domain/offline-pack";

const PackSchema = z.object({
  projectId: z.string(), generatedAt: z.string(),
  forms: z.array(z.object({
    id: z.string(), name: z.string(), description: z.string().optional(), fields: z.array(FormFieldViewSchema),
    constraints: z.array(z.unknown()).optional(), subject: z.enum(["FACILITY", "PLACE", "NONE"]).optional(), score: z.unknown().optional(), languages: z.array(z.string()).optional(),
  })),
  places: z.array(z.object({ id: z.string(), name: z.string(), path: z.string(), adminLevel: z.number().optional(), facility: z.boolean().optional() })),
  // Pack v2: absent from an older server, so each part is optional.
  indicators: z.array(z.object({ id: z.string(), code: z.string(), name: z.string(), type: z.string(), disaggregationRequired: z.boolean(), recordByPlace: z.boolean().optional(), placeLevel: z.number().optional(), unit: z.string().optional(), frequency: z.string().optional() })).optional(),
  periods: z.array(z.object({ id: z.string(), reportType: z.string(), startDate: z.string(), endDate: z.string(), status: z.string() })).optional(),
  plan: z.array(z.object({ id: z.string(), title: z.string(), plannedStart: z.string(), plannedEnd: z.string(), status: z.string(), location: z.string().optional(), placeIds: z.array(z.string()).optional() })).optional(),
  // Pack v3 (Phase 57): place-first entry.
  entryPlaces: z.array(z.object({ placeId: z.string(), name: z.string(), path: z.string() })).optional(),
  indicatorPlaces: z.array(z.object({ indicatorId: z.string(), scope: z.string(), level: z.number().nullable().optional(), placeIds: z.array(z.string()).optional() })).optional(),
  placeCells: z.array(z.object({ periodId: z.string(), indicatorId: z.string(), placeId: z.string(), value: z.string(), locked: z.boolean(), lockReason: z.string().optional() })).optional(),
  // Pack v4 (Phase 62): the person's own facilities and carried facts.
  assignments: z.array(z.object({ id: z.string(), formId: z.string(), placeId: z.string(), status: z.string(), dueOn: z.string().optional() })).optional(),
  prefill: z.array(z.object({ formId: z.string(), placeId: z.string(), values: z.record(z.unknown()) })).optional(),
  // Phase 73: the entries of the lists the forms choose from (names and the answers a form copies or narrows by).
  listEntries: z.array(z.object({ listId: z.string(), entries: z.array(z.object({ id: z.string(), label: z.string(), values: z.record(z.unknown()) })) })).optional(),
});

/** The projects whose forms the signed-in person can fill, for the "download for offline" list. */
export async function listFieldProjectsAction(): Promise<Result<{ userId: string; userName: string; projects: Array<{ id: string; name: string; country: string }> }, AppError>> {
  const context = await requireSession();
  const payload = decodeSessionPayload(context.token);
  const result = await gatewayRequest("/v1/projects", ProjectsResponseSchema, context.token);
  if (!result.ok) return result;
  return { ok: true, value: { userId: payload?.sub ?? "", userName: payload?.name ?? "", projects: result.value.items.map((p) => ({ id: p.id, name: p.title, country: p.country })) } };
}

/** Makes the pack for one project: its open forms and the places list. Nothing else leaves the server. */
export async function downloadOfflinePackAction(projectId: string, projectName: string): Promise<Result<OfflinePack, AppError>> {
  const context = await requireSession();
  const payload = decodeSessionPayload(context.token);
  if (!payload?.sub) return { ok: false, error: { kind: "unauthenticated", message: "Sign in again to download for offline." } };
  const result = await gatewayRequest(`/v1/projects/${encodeURIComponent(projectId)}/offline-pack`, PackSchema, context.token);
  if (!result.ok) return result;
  return {
    ok: true,
    value: packFromServer({ userId: payload.sub, userName: payload.name ?? "", projectId, projectName, generatedAt: result.value.generatedAt, forms: result.value.forms as never, places: result.value.places, indicators: result.value.indicators, periods: result.value.periods, plan: result.value.plan, entryPlaces: result.value.entryPlaces, indicatorPlaces: result.value.indicatorPlaces, placeCells: result.value.placeCells, assignments: result.value.assignments, prefill: result.value.prefill, listEntries: result.value.listEntries }),
  };
}
