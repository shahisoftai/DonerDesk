"use server";

import { UpdateMyProfileSchema } from "@donordesk/contracts";
import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { flattenZodFields } from "@/lib/shared/validation";
import type { Result } from "@/lib/shared/result";
import type { AppError } from "@/lib/shared/app-error";
import { OkResponseSchema } from "./_schemas";
import { z } from "zod";

/** Saves the caller's own name, job title and phone. */
export async function updateMyProfileAction(input: unknown): Promise<Result<true, AppError>> {
  const context = await requireSession();
  const p = UpdateMyProfileSchema.safeParse(input);
  if (!p.success) return { ok: false, error: { kind: "validation", message: "Please correct the highlighted fields.", fields: flattenZodFields(p.error) } };
  const r = await gatewayRequest("/v1/me/profile", OkResponseSchema, context.token, { method: "PUT", body: p.data });
  return r.ok ? { ok: true, value: true } : r;
}

/** Replaces the caller's picture. The server re-encodes it to a small square; the original is not kept. */
export async function uploadMyAvatarAction(formData: FormData): Promise<Result<{ avatarVersion: number }, AppError>> {
  const context = await requireSession();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: { kind: "validation", message: "Choose a picture first.", fields: { file: ["Choose a picture first."] } } };
  if (file.size > 5_000_000) return { ok: false, error: { kind: "validation", message: "The picture is larger than 5 MB. Choose a smaller one.", fields: { file: ["Choose a smaller picture."] } } };
  return gatewayRequest("/v1/me/avatar", z.object({ avatarVersion: z.number() }), context.token, { method: "PUT", formData });
}

export async function removeMyAvatarAction(): Promise<Result<true, AppError>> {
  const context = await requireSession();
  const r = await gatewayRequest("/v1/me/avatar", OkResponseSchema, context.token, { method: "DELETE" });
  return r.ok ? { ok: true, value: true } : r;
}
