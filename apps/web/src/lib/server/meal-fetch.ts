import "server-only";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { isMealOp, mealPath, type MealOp } from "@/lib/server/meal-ops";
import { mealAnswer } from "@/lib/server/schemas-meal";
import type { Result } from "@/lib/shared/result";
import type { AppError } from "@/lib/shared/app-error";

/** A read for a MEAL page, typed by the page that asks. Only allow-listed operations can be read. */
export async function mealRead<T>(token: string, op: MealOp, projectId: string, ids: Record<string, string> = {}): Promise<Result<T, AppError>> {
  if (!isMealOp(op)) return { ok: false, error: { kind: "unexpected", message: "That page is not available." } };
  return gatewayRequest(mealPath(op, projectId, ids), mealAnswer<T>(), token);
}
