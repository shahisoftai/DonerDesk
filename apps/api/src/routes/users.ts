import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { InviteUserSchema, ChangeRoleSchema, SetUserStatusSchema, UpdateMyProfileSchema } from "@donordesk/contracts";
import { DomainError } from "@donordesk/domain";

function sendAvatar(req: FastifyRequest, reply: FastifyReply, pic: { bytes: Buffer; contentType: string; updatedAt: Date }) {
  const tag = `"${pic.updatedAt.getTime()}"`;
  reply.header("etag", tag).header("cache-control", "private, no-cache").header("x-content-type-options", "nosniff");
  if (req.headers["if-none-match"] === tag) return reply.status(304).send();
  return reply.header("content-type", pic.contentType).send(pic.bytes);
}

export async function registerUserRoutes(app: FastifyInstance) {
  // My profile (always the caller's own: no route here takes the person's id for a write).
  app.get("/v1/me/profile", async (req) => {
    const r = await req.container.handlers.getMyProfile.handle({ tenant: req.tenant, requestId: req.id });
    if (!r.ok) throw r.error;
    return r.value;
  });

  app.put("/v1/me/profile", async (req) => {
    const body = UpdateMyProfileSchema.parse(req.body);
    const r = await req.container.handlers.updateMyProfile.handle({ tenant: req.tenant, requestId: req.id }, body);
    if (!r.ok) throw r.error;
    return { ok: true };
  });

  app.put("/v1/me/avatar", async (req) => {
    const data = await req.file();
    if (!data) throw DomainError.validation("Choose a picture first");
    const r = await req.container.handlers.setMyAvatar.handle({ tenant: req.tenant, requestId: req.id }, await data.toBuffer());
    if (!r.ok) throw r.error;
    return r.value;
  });

  app.delete("/v1/me/avatar", async (req) => {
    const r = await req.container.handlers.removeMyAvatar.handle({ tenant: req.tenant, requestId: req.id });
    if (!r.ok) throw r.error;
    return { ok: true };
  });

  app.get("/v1/me/avatar", async (req, reply) => {
    const r = await req.container.handlers.getAvatar.handle({ tenant: req.tenant, requestId: req.id }, req.tenant.userId);
    if (!r.ok) throw r.error;
    return sendAvatar(req, reply, r.value);
  });

  // Colleagues' pictures (the same organisation only: the tenant filter is in the read).
  app.get("/v1/users/:id/avatar", async (req, reply) => {
    const r = await req.container.handlers.getAvatar.handle({ tenant: req.tenant, requestId: req.id }, (req.params as { id: string }).id);
    if (!r.ok) throw r.error;
    return sendAvatar(req, reply, r.value);
  });

  app.get("/v1/users", async (req) => {
    const ctx = { tenant: req.tenant, requestId: req.id };
    const r = await req.container.handlers.listUsers.handle(ctx);
    if (!r.ok) throw r.error;
    return { items: r.value };
  });

  app.get("/v1/users/invitations", async (req) => {
    const ctx = { tenant: req.tenant, requestId: req.id };
    const r = await req.container.handlers.listPendingInvitations.handle(ctx);
    if (!r.ok) throw r.error;
    return { items: r.value };
  });

  app.post("/v1/users/invite", async (req) => {
    const body = InviteUserSchema.parse(req.body);
    const ctx = { tenant: req.tenant, requestId: req.id };
    const r = await req.container.handlers.inviteUser.handle(ctx, body);
    if (!r.ok) throw r.error;
    return r.value;
  });

  // An administrator clears someone's two-step sign-in (a lost phone).
  app.post("/v1/users/:id/mfa/reset", async (req) => {
    const ctx = { tenant: req.tenant, requestId: req.id };
    const r = await req.container.handlers.resetUserMfa.handle(ctx, (req.params as { id: string }).id);
    if (!r.ok) throw r.error;
    return { reset: true };
  });

  // Deactivate, reactivate or delete a team member (Version 4.000). Delete is final and keeps the person's records.
  app.post("/v1/users/:id/status", async (req) => {
    const body = SetUserStatusSchema.parse(req.body);
    const ctx = { tenant: req.tenant, requestId: req.id };
    const r = await req.container.handlers.setUserStatus.handle(ctx, { userId: (req.params as { id: string }).id, action: body.action });
    if (!r.ok) throw r.error;
    return r.value;
  });

  // Withdraw an invitation nobody has accepted (Version 4.000).
  app.delete("/v1/users/invitations/:id", async (req) => {
    const ctx = { tenant: req.tenant, requestId: req.id };
    const r = await req.container.handlers.cancelInvitation.handle(ctx, (req.params as { id: string }).id);
    if (!r.ok) throw r.error;
    return r.value;
  });

  app.post("/v1/users/role", async (req) => {
    const body = ChangeRoleSchema.parse(req.body);
    const ctx = { tenant: req.tenant, requestId: req.id };
    const r = await req.container.handlers.changeRole.handle(ctx, body);
    if (!r.ok) throw r.error;
    return { ok: true };
  });
}
