import type { FastifyInstance, FastifyRequest } from "fastify";
import { z } from "zod";
import { PlatformControlPlane } from "@donordesk/infrastructure";
import { PHASE22_CREDIT_CUTOVERS } from "@donordesk/application";
import { registerWebsiteStatsRoutes } from "./superadmin-website-stats.js";

const Login = z.object({ email: z.string().email(), password: z.string().min(1) });
const Mfa = z.object({ token: z.string().min(1), code: z.string().regex(/^\d{6}$/) });
const Config = z.object({ id: z.string().optional(), scopeType: z.enum(["GLOBAL", "TENANT"]).default("GLOBAL"), scopeId: z.string().optional(), category: z.enum(["LLM", "EMAIL", "OBJECT_STORAGE", "BACKUP", "CONNECTOR"]), provider: z.string().min(1), displayName: z.string().min(1), enabled: z.boolean(), configuration: z.record(z.string(), z.unknown()).default({}), secrets: z.record(z.string(), z.string()).optional() });
const UserUpdate = z.object({ name: z.string().min(1).optional(), status: z.enum(["INVITED", "ACTIVE", "SUSPENDED", "REMOVED"]).optional(), role: z.enum(["ADMIN", "PROJECT_MANAGER", "ME_OFFICER", "GRANTS_OFFICER", "FIELD_OFFICER", "COMPLIANCE_OFFICER", "VIEWER"]).optional(), password: z.string().min(12).optional(), reason: z.string().max(200).optional() });
const UserCreate = z.object({ tenantId: z.string().min(1), email: z.string().email(), name: z.string().min(1), role: z.enum(["ADMIN", "PROJECT_MANAGER", "ME_OFFICER", "GRANTS_OFFICER", "FIELD_OFFICER", "COMPLIANCE_OFFICER", "VIEWER"]), status: z.enum(["INVITED", "ACTIVE", "SUSPENDED"]).default("ACTIVE"), password: z.string().min(12) });
const TenantCreate = z.object({ name: z.string().min(2), tenantId: z.string().regex(/^[a-z0-9][a-z0-9-]{2,62}$/), organizationType: z.string().min(2), country: z.string().min(2), sectors: z.array(z.string()).default([]), contactName: z.string().min(2), contactEmail: z.string().email(), website: z.string().url().optional().or(z.literal("")), defaultLanguage: z.string().min(2).default("en"), dataResidency: z.enum(["DEFAULT", "EU", "US", "AFRICA", "ASIA"]), aiEnabled: z.boolean() });
const TenantUpdate = TenantCreate.omit({ tenantId: true }).partial();
const CreditsAdjust = z.object({ mode: z.enum(["SET", "INCREASE", "DECREASE"]), value: z.number().int().min(0), reason: z.string().max(200).optional() });
const TierLimits = z.object({ maxActiveProjects: z.number().int().min(0).nullable(), maxSeats: z.number().int().min(0).nullable(), maxManagedStorageBytes: z.string().regex(/^\d+$/).nullable(), monthlyAiDraftCredits: z.number().int().min(0).nullable(), viewerSeats: z.number().int().min(0).nullable(), aiCreditTopUp: z.boolean(), byoLlmEnabled: z.boolean(), askAssistant: z.boolean().optional() });
const TierUpdate = z.object({ name: z.string().min(1).optional(), monthlyPriceUsd: z.number().int().min(0).nullable().optional(), annualPriceUsd: z.number().int().min(0).nullable().optional(), trialDays: z.number().int().min(0).nullable().optional(), enabled: z.boolean().optional(), limits: TierLimits.partial().nullable().optional() });
const TenantTierChange = z.object({ planCode: z.enum(["STARTER", "TEAM", "GROWTH", "ENTERPRISE"]), reason: z.string().max(200).optional(), limits: TierLimits.partial().nullable().optional() });
const TenantLimitsSet = z.object({ limits: TierLimits, reason: z.string().max(200).optional() });

export async function registerSuperAdminRoutes(app: FastifyInstance) {
  let platform: PlatformControlPlane | undefined;
  const service = () => platform ??= new PlatformControlPlane(app.container.prisma);
  app.post("/superadmin/auth/login", async (req, reply) => {
    try { return await service().login(...Object.values(Login.parse(req.body)) as [string, string]); }
    catch { return reply.status(401).send({ title: "Invalid credentials", status: 401 }); }
  });
  app.post("/superadmin/auth/mfa/setup", async (req, reply) => { try { return await service().beginMfa(z.object({ token: z.string() }).parse(req.body).token); } catch { return reply.status(401).send({ title: "Invalid activation session", status: 401 }); } });
  app.post("/superadmin/auth/mfa/verify", async (req, reply) => { try { const body = Mfa.parse(req.body); return await service().completeMfa(body.token, body.code); } catch { return reply.status(401).send({ title: "Invalid authentication code", status: 401 }); } });

  await app.register(async secured => {
    secured.setErrorHandler((error, _req, reply) => {
      if (error instanceof z.ZodError) return reply.status(400).send({ title: "Validation failed", message: error.issues.map(issue => `${issue.path.join(".")}: ${issue.message}`).join("; "), status: 400 });
      return reply.status(400).send({ title: "Management action failed", message: error instanceof Error ? error.message : "The requested action could not be completed", status: 400 });
    });
    secured.addHook("preHandler", async (req, reply) => {
      const token = req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.slice(7) : "";
      try { (req as FastifyRequest & { superAdmin: ReturnType<PlatformControlPlane["verifySession"]> }).superAdmin = service().verifySession(token); }
      catch { return reply.status(401).send({ title: "SuperAdmin authentication required", status: 401 }); }
    });
    const actor = (req: FastifyRequest) => (req as FastifyRequest & { superAdmin: ReturnType<PlatformControlPlane["verifySession"]> }).superAdmin;
    const meta = (req: FastifyRequest) => ({ ip: req.ip, userAgent: req.headers["user-agent"] });
    secured.get("/superadmin/overview", () => service().overview());
    registerWebsiteStatsRoutes(secured);
    secured.get("/superadmin/billing", () => service().listBilling());
    secured.get("/superadmin/tiers", () => service().listTiers());
    secured.put("/superadmin/tiers/:planCode", req => service().updateTier(actor(req), (req.params as { planCode: string }).planCode, TierUpdate.parse(req.body), meta(req)));
    secured.post("/superadmin/tiers/:planCode/reset", req => service().resetTier(actor(req), (req.params as { planCode: string }).planCode, meta(req)));
    secured.get("/superadmin/tenants/:id/tier", req => service().getTenantTier((req.params as { id: string }).id));
    secured.post("/superadmin/tenants/:id/tier", req => service().changeTenantTier(actor(req), (req.params as { id: string }).id, TenantTierChange.parse(req.body), meta(req)));
    secured.put("/superadmin/tenants/:id/tier/limits", req => service().setTenantLimits(actor(req), (req.params as { id: string }).id, TenantLimitsSet.parse(req.body), meta(req)));
    secured.post("/superadmin/tenants/:id/tier/reset", req => service().resetTenantTier(actor(req), (req.params as { id: string }).id, meta(req)));
    secured.post("/superadmin/tenants/:id/credits", req => service().adjustCredits(actor(req), (req.params as { id: string }).id, CreditsAdjust.parse(req.body), meta(req)));
    secured.put("/superadmin/tenants/:id/canvas-ai", req => service().setCanvasAi(actor(req), (req.params as { id: string }).id, z.object({ enabled: z.boolean() }).parse(req.body).enabled, meta(req)));
    secured.post("/superadmin/tenants/:id/credits/reset", req => service().resetCreditsCounter(actor(req), (req.params as { id: string }).id, meta(req)));
    secured.post("/superadmin/tenants/:id/trial", req => service().grantTrial(actor(req), (req.params as { id: string }).id, z.object({ planCode: z.enum(["TEAM", "GROWTH"]), days: z.number().int().min(1).max(365).optional(), reason: z.string().max(200).optional() }).parse(req.body), meta(req)));
    secured.post("/superadmin/tenants/:id/trial/extend", req => service().extendTrial(actor(req), (req.params as { id: string }).id, z.object({ days: z.number().int().min(1).max(365).optional() }).parse(req.body ?? {}), meta(req)));
    secured.post("/superadmin/tenants/:id/trial/end", req => service().endTrial(actor(req), (req.params as { id: string }).id, meta(req)));
    secured.post("/superadmin/trial-fingerprint/override", req => service().overrideTrialFingerprint(actor(req), z.object({ email: z.string().email() }).parse(req.body), meta(req)));
    secured.post("/superadmin/tenants/:id/enterprise-contract", req => service().provisionEnterpriseContract(actor(req), (req.params as { id: string }).id, z.object({ annualPriceUsd: z.number().int().min(0), contractStart: z.string(), contractEnd: z.string(), limits: TierLimits.partial().nullable().optional(), reason: z.string().max(200).optional() }).parse(req.body), meta(req)));
    // Phase 22 WS-A.6: one-shot, idempotent migration granting TEAM/GROWTH
    // tenants already past the new (lower) AI-credit cap a time-bounded
    // GRANDFATHERED allowance at their old cap until next UTC month, so the
    // catalog cutover never hard-blocks anyone mid-cycle. Safe to call more
    // than once — already-grandfathered tenants are skipped.
    secured.post("/superadmin/billing/grandfather-credit-cutover", async req => {
      const result = await app.container.handlers.runGrandfatherCreditCutover.handle({ cutovers: PHASE22_CREDIT_CUTOVERS });
      if (!result.ok) throw result.error;
      await service().audit(actor(req), "billing.credits.grandfather_cutover_run", "Platform", "ALL", null, { grandfathered: result.value.length, tenants: result.value.map(o => o.tenantId) }, meta(req));
      return { grandfathered: result.value.length, outcomes: result.value };
    });
    // Phase 22 WS-E.3: run once before enabling the BYO-LLM entitlement gate
    // for existing tenants with a working tenant-scoped LLM configuration.
    // Idempotent — already-grandfathered tenants are skipped.
    secured.post("/superadmin/billing/grandfather-byo-llm", async req => {
      const result = await app.container.handlers.runGrandfatherByoLlm.handle();
      if (!result.ok) throw result.error;
      await service().audit(actor(req), "billing.byo_llm.grandfather_run", "Platform", "ALL", null, { grandfathered: result.value.length, tenants: result.value.map(o => o.tenantId) }, meta(req));
      return { grandfathered: result.value.length, outcomes: result.value };
    });
    // Phase 22 WS-K item 6: cross-references tenant-scoped LLM configs
    // against each tenant's resolved entitlement so the "AI & LLM" tab can
    // show inline when a configured provider is being ignored because the
    // tenant's plan doesn't grant byoLlmEnabled (WS-E's gate).
    secured.get("/superadmin/billing/byo-llm-status", () => service().listByoLlmStatus());
    // Phase 22 WS-K item 2 (write half): comped/goodwill packs and manual
    // refund override outside the Creem webhook path. Domain support
    // (PurchasedCreditPack.refund(), repository.update()) already existed.
    secured.get("/superadmin/billing/credit-packs/:tenantId", async req => {
      const result = await app.container.handlers.listCreditPacks.handle((req.params as { tenantId: string }).tenantId);
      if (!result.ok) throw result.error;
      return { items: result.value };
    });
    secured.post("/superadmin/billing/credit-packs/:tenantId/comp", async req => {
      const tenantId = (req.params as { tenantId: string }).tenantId;
      const body = z.object({ credits: z.number().int().min(1), source: z.enum(["TOPUP", "GROWTH_STANDING_BALANCE"]).optional(), reason: z.string().max(200).optional() }).parse(req.body);
      const result = await app.container.handlers.compCreditPack.handle(actor(req).sub, { tenantId, ...body });
      if (!result.ok) throw result.error;
      await service().audit(actor(req), "billing.credits.pack_comped", "PurchasedCreditPack", result.value.id, null, { tenantId, credits: body.credits, source: body.source ?? "TOPUP", reason: body.reason ?? null }, meta(req));
      return result.value;
    });
    secured.post("/superadmin/billing/credit-packs/:tenantId/:packId/refund", async req => {
      const { tenantId, packId } = req.params as { tenantId: string; packId: string };
      const body = z.object({ reason: z.string().max(200).optional() }).parse(req.body ?? {});
      const result = await app.container.handlers.refundCreditPack.handle(actor(req).sub, { tenantId, packId, reason: body.reason });
      if (!result.ok) throw result.error;
      await service().audit(actor(req), "billing.credits.pack_refunded", "PurchasedCreditPack", packId, null, { tenantId, reason: body.reason ?? null }, meta(req));
      return result.value;
    });
    secured.get("/superadmin/billing/nonprofit-verifications", async () => {
      const result = await app.container.handlers.listPendingNonprofitVerifications.handle();
      if (!result.ok) throw result.error;
      return { items: result.value };
    });
    secured.post("/superadmin/billing/nonprofit-verifications/:id/approve", async req => {
      const id = (req.params as { id: string }).id;
      const result = await app.container.handlers.approveNonprofitVerification.handle(actor(req).sub, id);
      if (!result.ok) throw result.error;
      await service().audit(actor(req), "billing.nonprofit_verification.approved", "NonprofitVerification", id, null, {}, meta(req));
      return { ok: true };
    });
    secured.post("/superadmin/billing/nonprofit-verifications/:id/reject", async req => {
      const id = (req.params as { id: string }).id;
      const body = z.object({ reason: z.string().min(1).max(500) }).parse(req.body);
      const result = await app.container.handlers.rejectNonprofitVerification.handle(actor(req).sub, id, body.reason);
      if (!result.ok) throw result.error;
      await service().audit(actor(req), "billing.nonprofit_verification.rejected", "NonprofitVerification", id, null, { reason: body.reason }, meta(req));
      return { ok: true };
    });
    secured.get("/superadmin/tenants", () => service().listTenants());
    secured.post("/superadmin/tenants", req => service().createTenant(actor(req), TenantCreate.parse(req.body), meta(req)));
    secured.patch("/superadmin/tenants/:id", req => service().updateTenant(actor(req), (req.params as { id: string }).id, TenantUpdate.parse(req.body), meta(req)));
    secured.get("/superadmin/tenants/:id/details", req => service().tenantDetails((req.params as { id: string }).id));
    secured.get("/superadmin/tenants/:id/deletion-preview", req => service().previewTenantDeletion((req.params as { id: string }).id));
    secured.delete("/superadmin/tenants/:id", async (req, reply) => {
      const body = z.object({ confirmation: z.string(), force: z.boolean().optional(), categories: z.array(z.string()).optional() }).parse(req.body);
      const id = (req.params as { id: string }).id;
      if (body.force) return service().forceDeleteTenant(actor(req), id, body.confirmation, body.categories ?? [], meta(req));
      await service().deleteTenant(actor(req), id, body.confirmation, meta(req)); return reply.status(204).send();
    });
    secured.get("/superadmin/users", () => service().listUsers());
    secured.post("/superadmin/users", req => service().createUser(actor(req), UserCreate.parse(req.body), meta(req)));
    secured.patch("/superadmin/users/:id", req => service().updateUser(actor(req), (req.params as { id: string }).id, UserUpdate.parse(req.body), meta(req)));
    secured.delete("/superadmin/users/:id", async (req, reply) => { await service().deleteUser(actor(req), (req.params as { id: string }).id, meta(req)); return reply.status(204).send(); });
    secured.get("/superadmin/admins", () => service().listAdmins());
    secured.post("/superadmin/admins/:id/password", req => service().resetAdminPassword(actor(req), (req.params as { id: string }).id, z.object({ password: z.string().min(12).max(200), reason: z.string().min(1).max(200) }).parse(req.body), meta(req)));
    secured.get("/superadmin/configurations", () => service().listConfigurations());
    secured.put("/superadmin/configurations", req => service().upsertConfiguration(actor(req), Config.parse(req.body), meta(req)));
    secured.post("/superadmin/configurations/:id/test", req => service().testConfiguration(actor(req), (req.params as { id: string }).id, meta(req)));
    secured.delete("/superadmin/configurations/:id", async (req, reply) => { await service().deleteConfiguration(actor(req), (req.params as { id: string }).id, meta(req)); return reply.status(204).send(); });
    secured.get("/superadmin/audit", () => service().listAudit());
    secured.get("/superadmin/system", async () => ({ api: "UP", database: "UP", kestra: await fetch(process.env.KESTRA_HEALTH_URL ?? "http://127.0.0.1:8094/health").then(r => r.ok ? "UP" : "DOWN").catch(() => "DOWN"), workers: await fetch(process.env.WORKERS_HEALTH_URL ?? "http://127.0.0.1:8092/ready").then(r => r.ok ? "UP" : "DOWN").catch(() => "DOWN") }));

    // Kestra orchestration inventory for the SuperAdmin portal. The plugin/flow
    // catalog is declarative (it reflects what DonorDesk provisions and deploys,
    // not a live Kestra plugin registry). Live health is checked against the
    // loopback Kestra + workers endpoints. `deployed` is intentionally NOT
    // asserted here: an integration is only operational after the flow is
    // actually deployed and a production execution succeeds (see
    // memorybank/SUPERADMIN-PORTAL.md §12).
    secured.get("/superadmin/kestra", async () => {
      const health = async (url: string) => fetch(url).then(r => (r.ok ? "UP" : "DOWN")).catch(() => "DOWN");
      const [kestra, workers] = await Promise.all([
        health(process.env.KESTRA_HEALTH_URL ?? "http://127.0.0.1:8094/health"),
        health(process.env.WORKERS_HEALTH_URL ?? "http://127.0.0.1:8092/ready"),
      ]);
      const plugins = [
        { id: "tika", name: "Apache Tika", category: "Parsing", purpose: "Document text and OCR extraction for evidence", flow: "evidence_parse", free: true },
        { id: "redis", name: "Redis", category: "Caching", purpose: "Tenant-scoped caching and TTL keys", flow: "period_cache", free: true },
        { id: "jdbc-postgres", name: "JDBC PostgreSQL", category: "Data", purpose: "Read-only analytics queries against the app database", flow: "analytics_snapshot", free: true },
        { id: "gdrive", name: "Google Drive", category: "Ingestion", purpose: "Inbound evidence ingestion from a Drive folder", flow: "gdrive_ingest", free: true },
        { id: "sftp", name: "SFTP", category: "Ingestion", purpose: "Inbound evidence ingestion from an SFTP drop folder", flow: "sftp_ingest", free: true },
      ];
      const flows = plugins.map(p => ({ id: p.flow, plugin: p.id, gated: p.id === "gdrive" || p.id === "sftp" }));
      const configs = await service().listConfigurations() as unknown as Array<{ category: string; provider: string; enabled: boolean }>;
      const hasConnector = (provider: string) => configs.some(c => c.category === "CONNECTOR" && c.provider === provider && c.enabled);
      return {
        kestra,
        workers,
        plugins,
        flows,
        oauthConfigured: hasConnector("google-drive-oauth"),
        serviceAccountConfigured: hasConnector("google-drive"),
        ocrConfigured: Boolean(process.env.GOOGLE_DRIVE_CLIENT_ID && process.env.GOOGLE_DRIVE_CLIENT_SECRET),
      };
    });
  });
}
