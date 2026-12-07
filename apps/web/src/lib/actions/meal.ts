"use server";

import { StatsRequestSchema } from "@donordesk/contracts";
import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { isMealOp, mealMethod, mealPath } from "@/lib/server/meal-ops";
import { mealAnyAnswer } from "@/lib/server/schemas-meal";
import { flattenZodFields } from "@/lib/shared/validation";
import type { Result } from "@/lib/shared/result";
import type { AppError } from "@/lib/shared/app-error";

/**
 * One action for every MEAL screen (Phase 70). The operation must be in the allow-list; the API checks the body's shape and the handler checks who
 * may do it. A 'Idempotency-Key' is not sent: a repeat of a MEAL write is refused by the domain (a round visited once, a code coded once).
 */
export async function mealAction(op: string, projectId: string, body?: unknown, ids?: Record<string, string>): Promise<Result<unknown, AppError>> {
  if (!isMealOp(op)) return { ok: false, error: { kind: "unexpected", message: "That action is not available." } };
  const context = await requireSession();
  const method = mealMethod(op);
  return gatewayRequest(mealPath(op, projectId, ids ?? {}), mealAnyAnswer, context.token, method === "GET" || method === "DELETE" ? { method } : { method, body: body ?? {} });
}

/** The statistics calculator: a figure and its method. Reads no project data. */
export async function calculateStatsAction(input: unknown): Promise<Result<unknown, AppError>> {
  const context = await requireSession();
  const parsed = StatsRequestSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: { kind: "validation", message: "Please correct the highlighted fields.", fields: flattenZodFields(parsed.error) } };
  return gatewayRequest("/v1/stats", mealAnyAnswer, context.token, { method: "POST", body: parsed.data });
}
