import type { Result } from "@donordesk/domain";
import { DomainError, ok, err } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { IUserRepository } from "../../ports/identity.js";
import type { IAuditLogger } from "../../ports/core.js";
import type { IUserProfileRepository } from "../../ports/user-profile.js";
import type { IImageNormalizer } from "../../ports/infographics.js";

export interface MyProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  external: boolean;
  status: string;
  jobTitle: string | null;
  phone: string | null;
  /** Address version for the picture (its time), null when there is none. */
  avatarVersion: number | null;
  mfaEnabled: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export const PROFILE_LIMITS = { name: 120, jobTitle: 80, phone: 30 } as const;
export const AVATAR_MAX_UPLOAD_BYTES = 5_000_000;
export const AVATAR_EDGE_PX = 256;
const PHONE = /^[0-9+()\-.\s]{5,30}$/;

/** What a person sees about themselves: always the caller's own record, never another person's (no handler here takes a user id). */
export class GetMyProfileHandler {
  constructor(private readonly users: IUserRepository, private readonly profiles: IUserProfileRepository) {}

  async handle(ctx: AuthenticatedContext): Promise<Result<MyProfile, DomainError>> {
    const found = await this.users.findById(ctx.tenant.userId, ctx.tenant.tenantId);
    if (!found.ok) return found;
    const u = found.value;
    if (!u) return err(DomainError.notFound("User", ctx.tenant.userId));
    const p = await this.profiles.get(ctx.tenant.tenantId, u.id.toString());
    if (!p.ok) return p;
    return ok({
      id: u.id.toString(), name: u.name, email: u.email.toString(), role: u.role, external: u.external, status: u.status,
      jobTitle: p.value.jobTitle, phone: p.value.phone,
      avatarVersion: p.value.hasAvatar && p.value.avatarUpdatedAt ? p.value.avatarUpdatedAt.getTime() : null,
      mfaEnabled: u.mfaEnabled,
      lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
      createdAt: u.createdAt.toISOString(),
    });
  }
}

/** The person edits their own name, job title and phone. An empty title or phone clears it; email and role are not editable here. */
export class UpdateMyProfileHandler {
  constructor(private readonly users: IUserRepository, private readonly profiles: IUserProfileRepository, private readonly audit: IAuditLogger) {}

  async handle(ctx: AuthenticatedContext, input: { name: string; jobTitle?: string | null; phone?: string | null }): Promise<Result<void, DomainError>> {
    const name = (input.name ?? "").trim().replace(/\s+/g, " ");
    if (name.length < 2) return err(DomainError.validation("Your name needs at least 2 characters", { field: "name" }));
    if (name.length > PROFILE_LIMITS.name) return err(DomainError.validation(`Your name is at most ${PROFILE_LIMITS.name} characters`, { field: "name" }));
    const jobTitle = (input.jobTitle ?? "").trim() || null;
    if (jobTitle && jobTitle.length > PROFILE_LIMITS.jobTitle) return err(DomainError.validation(`Your job title is at most ${PROFILE_LIMITS.jobTitle} characters`, { field: "jobTitle" }));
    const phone = (input.phone ?? "").trim() || null;
    if (phone && !PHONE.test(phone)) return err(DomainError.validation("A phone number may hold digits, spaces, + ( ) - and .", { field: "phone" }));

    const found = await this.users.findById(ctx.tenant.userId, ctx.tenant.tenantId);
    if (!found.ok) return found;
    const user = found.value;
    if (!user) return err(DomainError.notFound("User", ctx.tenant.userId));
    const before = await this.profiles.get(ctx.tenant.tenantId, ctx.tenant.userId);
    if (!before.ok) return before;

    const changed: string[] = [];
    if (user.name !== name) {
      user.rename(name);
      const saved = await this.users.update(user);
      if (!saved.ok) return saved;
      changed.push("name");
    }
    if (before.value.jobTitle !== jobTitle) changed.push("jobTitle");
    if (before.value.phone !== phone) changed.push("phone");
    if (changed.some((c) => c !== "name")) {
      const saved = await this.profiles.saveDetails(ctx.tenant.tenantId, ctx.tenant.userId, { jobTitle, phone });
      if (!saved.ok) return saved;
    }
    if (changed.length > 0) {
      // Field names only: a name or phone number is personal data and stays out of the audit trail.
      await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "user.profile_updated", entityType: "user", entityId: ctx.tenant.userId, systemNote: `Changed: ${changed.join(", ")}` });
    }
    return ok(undefined);
  }
}

/** The picture is re-encoded to a small square (type read from the bytes, metadata dropped); the original is never kept. */
export class SetMyAvatarHandler {
  constructor(private readonly profiles: IUserProfileRepository, private readonly images: IImageNormalizer, private readonly audit: IAuditLogger, private readonly clock: { now(): Date }) {}

  async handle(ctx: AuthenticatedContext, bytes: Buffer): Promise<Result<{ avatarVersion: number }, DomainError>> {
    if (bytes.length === 0) return err(DomainError.validation("Choose a picture first"));
    if (bytes.length > AVATAR_MAX_UPLOAD_BYTES) return err(DomainError.validation("The picture is larger than 5 MB. Choose a smaller one."));
    const normalized = await this.images.normalize(bytes, { maxEdge: AVATAR_EDGE_PX, square: true });
    if (!normalized.ok) return normalized;
    const at = this.clock.now();
    const saved = await this.profiles.setAvatar(ctx.tenant.tenantId, ctx.tenant.userId, { bytes: normalized.value.bytes, contentType: normalized.value.contentType }, at);
    if (!saved.ok) return saved;
    await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "user.avatar_set", entityType: "user", entityId: ctx.tenant.userId });
    return ok({ avatarVersion: at.getTime() });
  }
}

export class RemoveMyAvatarHandler {
  constructor(private readonly profiles: IUserProfileRepository, private readonly audit: IAuditLogger) {}

  async handle(ctx: AuthenticatedContext): Promise<Result<void, DomainError>> {
    const r = await this.profiles.clearAvatar(ctx.tenant.tenantId, ctx.tenant.userId);
    if (!r.ok) return r;
    await this.audit.record({ tenantId: ctx.tenant.tenantId, actorId: ctx.tenant.userId, eventType: "user.avatar_removed", entityType: "user", entityId: ctx.tenant.userId });
    return ok(undefined);
  }
}

/** Colleagues see each other's pictures (the team page, comments, assignments); another organisation's never resolve. */
export class GetAvatarHandler {
  constructor(private readonly profiles: IUserProfileRepository) {}

  async handle(ctx: AuthenticatedContext, userId: string): Promise<Result<{ bytes: Buffer; contentType: string; updatedAt: Date }, DomainError>> {
    const r = await this.profiles.readAvatar(ctx.tenant.tenantId, userId);
    if (!r.ok) return r;
    if (!r.value) return err(DomainError.notFound("Picture", userId));
    return ok(r.value);
  }
}
