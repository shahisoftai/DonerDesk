"use server";

import { z } from "zod";
import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import type { Result } from "@/lib/shared/result";
import type { AppError } from "@/lib/shared/app-error";
import { FacilityFieldSchema, FacilityImportSchema, FacilityRegistrySchema, type FacilityField, type FacilityImport, type FacilityRegistry } from "@/lib/server/schemas-facility-registry";

/** The typed facility registry (Phase 67): the organisation's fields, every facility and its details. */
export async function getFacilityRegistryAction(): Promise<Result<FacilityRegistry, AppError>> {
  const context = await requireSession();
  return gatewayRequest("/v1/organization/facility-registry", FacilityRegistrySchema, context.token);
}

/** Replaces the organisation's list of facility fields (administrators only; the server checks the list). */
export async function saveFacilityFieldsAction(fields: Array<{ key?: string; label: string; kind: FacilityField["kind"]; options?: string[]; types?: string[]; unit?: string }>): Promise<Result<{ fields: FacilityField[] }, AppError>> {
  const context = await requireSession();
  return gatewayRequest("/v1/organization/facility-fields", z.object({ fields: z.array(FacilityFieldSchema) }), context.token, { method: "PUT", body: { fields } });
}

/** One facility's details. An empty answer removes that detail; the server checks every answer against the field. */
export async function saveFacilityDetailsAction(placeId: string, values: Record<string, string | number | boolean | null>): Promise<Result<{ values: Record<string, string | number | boolean> }, AppError>> {
  const context = await requireSession();
  return gatewayRequest(`/v1/places/${encodeURIComponent(placeId)}/facility-details`, z.object({ values: z.record(z.union([z.string(), z.number(), z.boolean()])) }), context.token, { method: "PUT", body: { values } });
}

/** A filled-in facility sheet: `apply: false` only checks it. Any bad row stops the whole sheet. */
export async function importFacilitySheetAction(text: string, apply: boolean): Promise<Result<FacilityImport, AppError>> {
  const context = await requireSession();
  return gatewayRequest("/v1/organization/facility-registry/import", FacilityImportSchema, context.token, { method: "POST", body: { text, apply } });
}
