import Fastify, { type FastifyInstance, type FastifyRequest, type FastifyReply } from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import { randomUUID } from "node:crypto";
import { createContainer, disconnectAllPooledClients, RuntimeProvisioner, provisionExistingGlobalLlmConfigs } from "@donordesk/infrastructure";
import { ZodError } from "zod";
import { validationTitle } from "./validation-problem.js";
import { TenantId, DomainError, type Role } from "@donordesk/domain";

import { authMiddleware } from "./middleware/auth.js";
import { authorizationMiddleware } from "./middleware/authorization.js";
import { checkAiSpend } from "@donordesk/infrastructure";
import { projectBoundaryMiddleware } from "./middleware/project-boundary.js";
import { externalAccessMiddleware } from "./middleware/external-access.js";
import { roleRouteAccessMiddleware } from "./middleware/role-route-access.js";
import { dataResidencyMiddleware } from "./middleware/data-residency.js";
import { idempotencyBegin, idempotencyFinish } from "./middleware/idempotency.js";
import { registerAuthRoutes } from "./routes/auth.js";
import { registerOrgRoutes } from "./routes/org.js";
import { registerUserRoutes } from "./routes/users.js";
import { registerScimAdminRoutes } from "./routes/scim-admin.js";
import { registerScimRoutes } from "./scim/routes.js";
import { registerPublicInfographicRoutes } from "./routes/infographics.js";
import { scimRouteOptions } from "./scim/service.js";
import { registerProjectRoutes } from "./routes/projects.js";
import { registerProjectSetupRoutes } from "./routes/project-setup.js";
import { registerProjectSetupWizardRoutes } from "./routes/project-setup-wizard.js";
import { registerTemplateRoutes } from "./routes/templates.js";
import { registerDonorTemplateMappingRoutes } from "./routes/donor-template-mapping.js";
import { registerLogframeRoutes } from "./routes/logframe.js";
import { registerEvidenceRoutes } from "./routes/evidence.js";
import { registerStorageRoutes } from "./routes/storage.js";
import { registerActivityRoutes } from "./routes/activities.js";
import { registerWorkPlanRoutes } from "./routes/workplan.js";
import { registerInfographicsRoutes } from "./routes/infographics.js";
import { registerTaskRoutes } from "./routes/tasks.js";
import { registerPlaceRoutes } from "./routes/places.js";
import { registerPlaceTreeRoutes } from "./routes/place-tree.js";
import { registerFinanceRegisterRoutes } from "./routes/finance-register.js";
import { registerCollectionRoutes, registerPublicCollectionRoutes } from "./routes/collection.js";
import { registerMealRoutes, registerPublicFeedbackRoutes } from "./routes/meal.js";
import { registerAssessmentRoutes } from "./routes/assessments.js";
import { registerPublicCanvasRoutes } from "./routes/canvases.js";
import { registerChartDashboardRoutes, registerPublicDashboardRoutes } from "./routes/chart-dashboards.js";
import { registerVisualDataRoutes } from "./routes/visual-data.js";
import { registerDatasetRoutes } from "./routes/datasets.js";
import { registerPublicEntryRoutes, registerRecordRoutes } from "./routes/records.js";
import { registerHomeLayoutRoutes } from "./routes/home-layout.js";
import { registerSectorLibraryRoutes } from "./routes/sector-library.js";
import { registerCanvasRoutes } from "./routes/canvases.js";
import { registerIntegrationRoutes } from "./routes/integrations.js";
import { registerPublicApiRoutes } from "./routes/public-api.js";
import { registerReportingRoutes } from "./routes/reporting.js";
import { registerAgentMemoryRoutes } from "./routes/agent-memory.js";
import { registerComplianceRoutes } from "./routes/compliance.js";
import { registerExportRoutes } from "./routes/exports.js";
import { registerCommentRoutes } from "./routes/comments.js";
import { registerNotificationRoutes } from "./routes/notifications.js";
import { registerAuditRoutes } from "./routes/audit.js";
import { registerLegalRoutes } from "./routes/legal.js";
import { registerDashboardRoutes } from "./routes/dashboard.js";
import { registerFileRoutes } from "./routes/files.js";
import { registerHealthRoutes } from "./routes/health.js";
import { registerInternalRoutes } from "./routes/internal.js";
import { registerSuperAdminRoutes } from "./routes/superadmin.js";
import { registerWebhookRoutes } from "./routes/webhooks.js";
import { registerSalesRoutes } from "./routes/sales.js";
import { registerBillingRoutes } from "./routes/billing.js";
import { captureException, httpDuration, httpRequests, initializeObservability, shutdownObservability } from "./observability.js";
import { registerCollaborationWebSocket } from "./websocket/register.js";

declare module "fastify" {
  interface FastifyRequest {
    tenant: { tenantId: TenantId; userId: string; role: Role; email: string; name: string; external?: boolean };
    requestId: string;
    container: ReturnType<typeof createContainer>;
  }
}

export async function buildServer(): Promise<FastifyInstance> {
  initializeObservability();
  const app = Fastify({
    logger: { level: process.env.LOG_LEVEL ?? "info" },
    genReqId: () => randomUUID(),
    // The api only ever receives traffic proxied through nginx on the same
    // host (127.0.0.1) — trust that one hop's X-Forwarded-For so req.ip
    // resolves to the real client address instead of the loopback peer.
    // Without this, per-IP logic (e.g. the contact-sales rate limiter) reads
    // the raw client-supplied header and is trivially spoofable.
    trustProxy: "127.0.0.1",
  });

  const container = createContainer({ useAdminConnection: true });
  app.decorate("container", container);

  const allowedOrigins = (process.env.CORS_ORIGINS ?? "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  await app.register(cors, { origin: allowedOrigins, credentials: true });
  await app.register(multipart, { limits: { fileSize: 100 * 1024 * 1024 } });

  // Preserve the raw JSON body so the internal HMAC signature can bind to it.
  app.addContentTypeParser("application/json", { parseAs: "string" }, (_req, body, done) => {
    const raw = typeof body === "string" ? body : "";
    (_req as FastifyRequest & { rawBody?: string }).rawBody = raw;
    if (raw.trim() === "") {
      done(null, {});
      return;
    }
    try {
      done(null, JSON.parse(raw));
    } catch (err) {
      const e = err as Error & { statusCode?: number };
      e.statusCode = 400;
      done(e, undefined);
    }
  });

  await registerCollaborationWebSocket(app);
  await registerInternalRoutes(app);
  await registerSuperAdminRoutes(app);
  await registerWebhookRoutes(app);

  app.addHook("onRequest", async (req) => {
    req.requestId = req.id;
    (req as FastifyRequest & { startedAt?: bigint }).startedAt = process.hrtime.bigint();
  });

  app.addHook("onResponse", async (req, reply) => {
    const route = req.routeOptions.url ?? "unmatched";
    const startedAt = (req as FastifyRequest & { startedAt?: bigint }).startedAt;
    httpRequests.inc({ route, method: req.method, status: String(reply.statusCode) });
    if (startedAt) httpDuration.observe({ route, method: req.method }, Number(process.hrtime.bigint() - startedAt) / 1e9);
  });

  app.setErrorHandler((error, req, reply) => {
    if (error instanceof ZodError) {
      return reply.status(400).send({
        type: "https://donordesk/problems/validation",
        title: validationTitle(error),
        status: 400,
        errors: error.errors,
        requestId: req.id,
      });
    }
    if (error instanceof DomainError) {
      const status = errorToHttpStatus(error.code);
      return reply.status(status).send({
        type: `https://donordesk/problems/${error.code.toLowerCase()}`,
        title: error.message,
        status,
        code: error.code,
        details: error.details,
        requestId: req.id,
      });
    }
    req.log.error({ err: error }, "unhandled");
    captureException(error);
    return reply.status(500).send({
      type: "https://donordesk/problems/internal",
      title: "Internal Server Error",
      status: 500,
      requestId: req.id,
    });
  });

  await registerHealthRoutes(app);
  await registerAuthRoutes(app);
  await registerSalesRoutes(app);
  // SCIM has its own authentication (a per-organisation bearer token), so it sits
  // outside the authenticated scope.
  await registerScimRoutes(app, scimRouteOptions(container));
  // The public read-only API has its own authentication too (an API key), in its own scope.
  await registerPublicApiRoutes(app, container);
  // A public share link has no session either: its token says which export it opens.
  await registerPublicInfographicRoutes(app);
  // A collection link has no session either: its token names the form it opens.
  await registerPublicCollectionRoutes(app, container);
  await registerPublicFeedbackRoutes(app, container);
  await registerPublicEntryRoutes(app, container);
  // A dashboard share link has no session either: its token names the dashboard.
  await registerPublicDashboardRoutes(app, container);
  await registerPublicCanvasRoutes(app, container);
  // The routes registered inside the scope below are the ones that go through
  // authMiddleware + authorizationMiddleware. They are collected here so
  // test/authorization-coverage.test.mjs can assert the authorisation table
  // covers every one of them (the table is exhaustive by construction).
  const scopedRoutes: Array<{ method: string; url: string }> = [];
  await app.register(async (instance) => {
    instance.addHook("onRoute", (route) => {
      const methods = Array.isArray(route.method) ? route.method : [route.method];
      for (const method of methods) {
        scopedRoutes.push({ method: String(method), url: route.url });
      }
    });
    instance.addHook("preHandler", authMiddleware);
    instance.addHook("preHandler", async (req) => {
      req.container = createContainer({ tenantId: req.tenant.tenantId.toString() });
    });
    instance.addHook("preHandler", authorizationMiddleware);
    instance.addHook("preHandler", externalAccessMiddleware);
    instance.addHook("preHandler", roleRouteAccessMiddleware);
    instance.addHook("preHandler", projectBoundaryMiddleware);
    instance.addHook("preHandler", dataResidencyMiddleware);
    instance.addHook("preHandler", idempotencyBegin);
    instance.addHook("onSend", idempotencyFinish);
    instance.addHook("onResponse", async (req) => {
      // Background work started by the request (report generation) must
      // finish before the response hook returns. The PrismaClient itself is
      // pooled per tenant (see createContainer) and outlives the request —
      // never disconnected here.
      await req.container?.settleBackgroundWork();
    });
    await registerOrgRoutes(instance);
    await registerUserRoutes(instance);
    await registerScimAdminRoutes(instance);
    await registerProjectRoutes(instance);
    await registerProjectSetupRoutes(instance);
    await registerProjectSetupWizardRoutes(instance);
    await registerTemplateRoutes(instance);
    await registerDonorTemplateMappingRoutes(instance);
    await registerLogframeRoutes(instance);
    await registerEvidenceRoutes(instance);
    await registerStorageRoutes(instance);
    await registerActivityRoutes(instance);
    await registerWorkPlanRoutes(instance);
    await registerInfographicsRoutes(instance);
    await registerTaskRoutes(instance);
    await registerPlaceRoutes(instance);
    await registerPlaceTreeRoutes(instance);
    await registerFinanceRegisterRoutes(instance);
    await registerCollectionRoutes(instance);
    await registerAssessmentRoutes(instance);
    await registerChartDashboardRoutes(instance);
    await registerMealRoutes(instance);
    await registerVisualDataRoutes(instance);
    await registerDatasetRoutes(instance);
    await registerRecordRoutes(instance);
    await registerHomeLayoutRoutes(instance);
    await registerSectorLibraryRoutes(instance);
    await registerCanvasRoutes(instance);
    await registerIntegrationRoutes(instance);
    await registerReportingRoutes(instance);
    await registerAgentMemoryRoutes(instance);
    await registerComplianceRoutes(instance);
    await registerExportRoutes(instance);
    await registerCommentRoutes(instance);
    await registerNotificationRoutes(instance);
    await registerAuditRoutes(instance);
    await registerLegalRoutes(instance);
    await registerDashboardRoutes(instance);
    await registerFileRoutes(instance);
    await registerBillingRoutes(instance);
  });
  app.decorate("scopedRoutes", scopedRoutes);

  return app;
}

export type AppContext = {
  container: ReturnType<typeof createContainer>;
};

/**
 * Maps DomainError codes to HTTP statuses. Project/seat/storage capacity → 409,
 * replenishing AI credits → 429, feature entitlements → 403, provider
 * unavailability → 503. We deliberately do not use HTTP 402.
 */
function errorToHttpStatus(code: string): number {
  switch (code) {
    case "NOT_FOUND":
      return 404;
    case "FORBIDDEN":
    case "POLICY_DENIED":
      return 403;
    case "CONFLICT":
    case "PLAN_LIMIT_REACHED":
      return 409;
    case "RATE_LIMITED":
      return 429;
    case "AI_CREDITS_EXHAUSTED":
      return 429;
    case "BILLING_PROVIDER_UNAVAILABLE":
      return 503;
    default:
      return 400;
  }
}

declare module "fastify" {
  interface FastifyInstance {
    container: ReturnType<typeof createContainer>;
    /** The routes registered inside the authenticated scope (see buildServer). */
    scopedRoutes: Array<{ method: string; url: string }>;
  }
}

export async function start() {
  const app = await buildServer();
  const port = Number(process.env.PORT ?? 4000);
  // Bind loopback by default (contabo-ops §4/§10); override with HOST if needed.
  await app.listen({ port, host: process.env.HOST ?? "127.0.0.1" });

  // Jobs the api could not hand to the queue (Kestra restarting, a network blip) are kept in JobOutbox; hand them over
  // again with backoff until they are accepted or dead-lettered. 0 turns the loop off.
  const retryEvery = Number(process.env.JOB_RETRY_INTERVAL_MS ?? 60_000);
  if (retryEvery > 0) {
    const timer = setInterval(() => {
      app.container.jobRetry.runOnce().catch((error: unknown) => app.log.error({ err: error }, "job retry run failed"));
    }, retryEvery);
    timer.unref();
    // Fastify refuses hooks once it is listening, so stop the timers on the server's own close event.
    app.server.once("close", () => clearInterval(timer));
  }

  // Webhook deliveries queued by events are sent (and retried with backoff) from here. 0 turns the loop off.
  const webhookEvery = Number(process.env.WEBHOOK_RUN_INTERVAL_MS ?? 15_000);
  if (webhookEvery > 0) {
    const webhookTimer = setInterval(() => {
      app.container.webhookRunner.runOnce().catch((error: unknown) => app.log.error({ err: error }, "webhook run failed"));
    }, webhookEvery);
    webhookTimer.unref();
    app.server.once("close", () => clearInterval(webhookTimer));
  }

  // Plan limits bound how much people draft, not what the provider charges: tell the operator when an organisation's
  // estimated AI spend this month passes AI_MONTHLY_COST_ALERT_USD (default 25; 0 turns it off). Hourly.
  const spendTimer = setInterval(() => {
    checkAiSpend(app.container.llmUsage, app.container.logger).catch((error: unknown) => app.log.error({ err: error }, "ai spend check failed"));
  }, 60 * 60_000);
  spendTimer.unref();
  app.server.once("close", () => clearInterval(spendTimer));

  // Runtime-provisioning backfill: on api boot, make sure any GLOBAL LLM
  // configuration saved in the SuperAdmin control plane is reflected in the
  // Contabo runtime env files (`api.env` + `workers.env`). Without this, a
  // provider selected on `sa.donordesk.online` would never reach
  // `donordesk.online` until the operator re-saved it. The provisioning
  // restarts the api and workers so the new env takes effect immediately.
  const container = app.container;
  const masterKeyRaw = process.env.PLATFORM_MASTER_KEY;
  if (masterKeyRaw) {
    const masterKey = Buffer.from(masterKeyRaw, "base64");
    if (masterKey.length === 32) {
      const provisioner = new RuntimeProvisioner();
      const query = container.prisma.$queryRawUnsafe.bind(container.prisma);
      provisionExistingGlobalLlmConfigs(query, masterKey, provisioner)
        .then((n) => {
          app.log.info(
            n > 0
              ? `LLM runtime provisioning: ${n} GLOBAL configuration(s) provisioned; api and workers restarted to pick up new env`
              : "LLM runtime provisioning: no enabled GLOBAL configuration to provision",
          );
        })
        .catch((error: unknown) => {
          app.log.warn(
            { error: error instanceof Error ? error.message : String(error) },
            "LLM runtime provisioning backfill failed",
          );
        });
    }
  }

  const shutdown = async () => {
    await app.close();
    await disconnectAllPooledClients();
    await shutdownObservability();
  };
  process.once("SIGTERM", shutdown);
  process.once("SIGINT", shutdown);
  app.log.info(`DonorDesk API listening on :${port}`);
  return app;
}

if (process.argv[1]?.endsWith("server.ts") || process.argv[1]?.endsWith("server.js")) {
  start().catch((err) => {
    console.error("Failed to start server", err);
    process.exit(1);
  });
}
