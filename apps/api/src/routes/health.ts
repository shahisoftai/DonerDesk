import type { FastifyInstance } from "fastify";
import { authMiddleware } from "../middleware/auth.js";
import { metrics } from "../observability.js";

// Fields the deployed Prisma client must know about. Adding a new schema
// column that the application layer uses in a select/create requires adding
// it here too — otherwise /ready will fail and the deploy will be blocked.
const REQUIRED_PRISMA_FIELDS = [
  { model: "Organization", field: "storageProvider" },
  { model: "Indicator", field: "archivedAt" },
  { model: "IndicatorUpdate", field: "reviewNote" },
  { model: "IndicatorUpdate", field: "notApplicableReason" },
  { model: "CollectionForm", field: "definitionJson" },
  { model: "CollectionRecord", field: "answersJson" },
  { model: "CollectionRecord", field: "placeId" },
  { model: "CollectionDraft", field: "answersJson" },
  { model: "CollectionAssignment", field: "status" },
  { model: "CollectionLink", field: "tokenHash" },
  { model: "CollectionFile", field: "storageKey" },
  { model: "DataConnector", field: "fieldMapJson" },
  { model: "Dashboard", field: "widgetsJson" },
  { model: "DashboardShareLink", field: "tokenHash" },
  { model: "CanvasShareLink", field: "tokenHash" },
  { model: "CanvasVersion", field: "docJson" },
  { model: "Canvas", field: "reviewStatus" },
  { model: "Organization", field: "canvasAiEnabled" },
  { model: "SavedChart", field: "specJson" },
  { model: "Bookmark", field: "href" },
  { model: "DataAlert", field: "ruleKind" },
  { model: "PlaceFlow", field: "quantity" },
  { model: "CanvasSubscription", field: "every" },
  { model: "HomePin", field: "ref" },
  { model: "HomeLayout", field: "layoutJson" },
  { model: "TenantMapSettings", field: "settingsJson" },
  { model: "Dataset", field: "restricted" },
  { model: "DatasetVersion", field: "columnsJson" },
  { model: "DatasetVersion", field: "status" },
  { model: "DatasetRow", field: "valuesJson" },
  { model: "DatasetIndicatorLink", field: "figureRef" },
  { model: "Place", field: "facilityType" },
  { model: "Organization", field: "facilityTypesJson" },
  { model: "Organization", field: "facilityFieldsJson" },
  { model: "Place", field: "attributesJson" },
  { model: "Canvas", field: "docJson" },
  { model: "SetupDefaultPack", field: "packJson" },
  { model: "MapOverlay", field: "storageKey" },
  { model: "FeaturedDashboard", field: "dashboardId" },
  { model: "ProjectFunding", field: "amountMinor" },
  { model: "Disbursement", field: "status" },
  { model: "BudgetExpense", field: "status" },
  { model: "Organization", field: "primaryCurrency" },
  { model: "SavedReport", field: "queryJson" },
  { model: "MealRecord", field: "docJson" },
  { model: "RecordList", field: "designJson" },
  { model: "ListEntry", field: "valuesJson" },
  { model: "ListUniqueKey", field: "keyHash" },
  { model: "ListLink", field: "toEntry" },
  { model: "FormUniqueKey", field: "keyHash" },
  { model: "MemberParameter", field: "value" },
  { model: "FormSerial", field: "last" },
  { model: "FormView", field: "configJson" },
  { model: "ListEntryHistory", field: "changesJson" },
  { model: "ListEntry", field: "reviewState" },
  { model: "ListSetting", field: "docJson" },
  { model: "ListAutomation", field: "docJson" },
  { model: "ListAutomationRun", field: "note" },
  { model: "RecordFormLink", field: "tokenHash" },
  { model: "DashboardTemplate", field: "json" },
  { model: "EvidenceFile", field: "textExtractionStatus" },
  { model: "User", field: "lockedUntil" },
  { model: "User", field: "external" },
  { model: "User", field: "mfaEnabledAt" },
  { model: "JobOutbox", field: "nextAttemptAt" },
  { model: "ActivityUpdate", field: "supersededById" },
  { model: "ActivityUpdate", field: "activityEndDate" },
  { model: "PlannedActivityDependency", field: "predecessorId" },
  { model: "Indicator", field: "targetBreakdownsJson" },
  { model: "CustomFieldValue", field: "value" },
  { model: "BudgetLine", field: "amountMinor" },
  { model: "BudgetExpense", field: "amountMinor" },
  { model: "MemberCapacity", field: "activitiesPerWeek" },
  { model: "ProjectAutomation", field: "enabled" },
  { model: "ProjectAutomation", field: "settingsJson" },
  { model: "Beneficiary", field: "caseCode" },
  { model: "ProjectSubmissionMapping", field: "mappingJson" },
  { model: "ProgressEntry", field: "valuesJson" },
  { model: "BeneficiaryActivityLink", field: "beneficiaryId" },
  { model: "PlannedActivityIndicator", field: "indicatorId" },
  { model: "ActivityUpdate", field: "plannedActivityId" },
  { model: "PlannedActivity", field: "plannedEnd" },
  { model: "PlannedActivity", field: "effort" },
  { model: "PlannedActivity", field: "ownerUserId" },
  { model: "PlannedActivity", field: "originalEnd" },
  { model: "PlannedActivity", field: "latitude" },
  { model: "PlannedActivity", field: "longitude" },
  { model: "TenantMapLayer", field: "storageKey" },
  { model: "Place", field: "adminLevel" },
  { model: "Place", field: "geometryKind" },
  { model: "TenantBoundaryLayer", field: "adminLevel" },
  { model: "PlannedActivityPlace", field: "placeId" },
  { model: "Indicator", field: "formulaJson" },
  { model: "ReportingPeriod", field: "entryClosesOn" },
  { model: "ApiKey", field: "tokenHash" },
  { model: "WebhookEndpoint", field: "consecutiveFailures" },
  { model: "ProjectInfographic", field: "configJson" },
  { model: "InfographicExport", field: "snapshotJson" },
  { model: "InfographicExport", field: "pageCount" },
  { model: "ProjectInfographic", field: "status" },
  { model: "InfographicAsset", field: "storageKey" },
  { model: "InfographicBrandKit", field: "brandJson" },
  { model: "InfographicUserTemplate", field: "configJson" },
  { model: "InfographicShareLink", field: "tokenHash" },
  { model: "Project", field: "showWorkPlanning" },
  { model: "Project", field: "timeZone" },
  { model: "ProjectTask", field: "assigneeId" },
  { model: "ProjectRisk", field: "seriousness" },
  { model: "ReminderLedgerEntry", field: "ruleKey" },
  { model: "ReportingProfile", field: "indicatorEntryDueDays" },
  { model: "User", field: "emailSummaryMode" },
  { model: "UserProfile", field: "jobTitle" },
  { model: "Organization", field: "timeZone" },
  { model: "ReportingPeriod", field: "donorTemplateId" },
  { model: "ReportingPeriod", field: "storyContextJson" },
  { model: "ReportingPeriod", field: "scopeJson" },
  { model: "ReportingPeriod", field: "cancelledAt" },
  { model: "ReportingPeriod", field: "cancelReason" },
  { model: "RequestIdempotency", field: "responseJson" },
  { model: "ReportSection", field: "summaryCurrentAt" },
  { model: "ReportingProfile", field: "defaultTemplateByTypeJson" },
  { model: "ReportingProfile", field: "requireSecondApprover" },
  { model: "ReportingProfile", field: "requireEvidenceForVerification" },
  { model: "ReportingProfile", field: "simpleReview" },
  { model: "ReportingProfile", field: "vocabularyJson" },
  { model: "LogframeVersion", field: "changeKinds" },
  { model: "LogframeItem", field: "rationale" },
  { model: "ProjectSetupProposal", field: "proposalJson" },
  { model: "ProjectSetupProposal", field: "extrasJson" },
  { model: "ProjectPendingMember", field: "responsibilitiesJson" },
  { model: "Organization", field: "setupAssistEnabled" },
  { model: "Indicator", field: "targetScheduleJson" },
  { model: "Indicator", field: "countedElsewhere" },
  { model: "Indicator", field: "recordByPlace" },
  // Phase 56: one place tree.
  { model: "ProjectArea", field: "placeId" },
  { model: "ActivityUpdatePlace", field: "placeId" },
  { model: "EvidencePlace", field: "placeId" },
  { model: "BeneficiaryPlace", field: "placeId" },
  { model: "PlaceWordLink", field: "word" },
  { model: "Place", field: "mergedIntoId" },
  { model: "Indicator", field: "placeScope" },
  { model: "Indicator", field: "libraryId" },
  { model: "OrganisationLibraryEntry", field: "payloadJson" },
  { model: "EvidenceFile", field: "reviewNote" },
  { model: "Comment", field: "parentId" },
  { model: "ProjectAdaptation", field: "whatChanged" },
  { model: "DonorIndicatorMapping", field: "requirementId" },
  { model: "ReportingProfile", field: "standingStatementsJson" },
  { model: "ChecklistItem", field: "attestedById" },
  { model: "ReportDraft", field: "supersededAt" },
  { model: "User", field: "passwordChangedAt" },
  { model: "PasswordResetToken", field: "tokenHash" },
  { model: "DonorTemplateMapping", field: "detectedRegionsJson" },
  { model: "DonorTemplateMapping", field: "templatedFileUrl" },
  { model: "LogframeItem", field: "sortOrder" },
  { model: "IndicatorUpdate", field: "disaggregationJson" },
  { model: "DonorTemplate", field: "requirementsJson" },
  { model: "DonorTemplate", field: "status" },
  { model: "DonorTemplate", field: "extractionMetaJson" },
  { model: "DonorTemplate", field: "originalFileName" },
  { model: "DonorTemplate", field: "isLibrary" },
  { model: "DonorTemplate", field: "sourceTemplateId" },
  { model: "DonorTemplateVersion", field: "sectionsJson" },
  { model: "ReportSection", field: "level" },
  { model: "ReportSection", field: "numbering" },
  { model: "ReportSection", field: "templateSectionId" },
  { model: "ReportSection", field: "generationFallbackReason" },
  { model: "ReportSection", field: "generationFallbackDetail" },
  { model: "Organization", field: "agentMemoryEnabled" },
  { model: "Organization", field: "askEnabled" },
  { model: "Organization", field: "mfaRequiredFrom" },
  { model: "AgentMemory", field: "provenanceJson" },
  { model: "Project", field: "archivedAt" },
  { model: "Project", field: "isDemo" },
  { model: "EvidenceFile", field: "indicatorUpdateId" },
  { model: "ActivityUpdate", field: "logframeActivityId" },
  { model: "PurchasedCreditPack", field: "providerOrderId" },
  { model: "PurchasedCreditPack", field: "source" },
  { model: "Organization", field: "nonprofitVerifiedAt" },
  { model: "NonprofitVerification", field: "status" },
  { model: "ReportingProfile", field: "financeDataMode" },
  { model: "PeriodFinancialSummary", field: "verificationStatus" },
] as const;

type RuntimeDataModel = {
  models: Record<string, { fields: Array<{ name: string }> }>;
};

function introspectPrisma(prisma: unknown): { ok: boolean; missing: string[] } {
  const rdm = (prisma as { _runtimeDataModel?: RuntimeDataModel })._runtimeDataModel;
  if (!rdm || typeof rdm.models !== "object") {
    return { ok: false, missing: REQUIRED_PRISMA_FIELDS.map((r) => `${r.model}.${r.field}`) };
  }
  const missing: string[] = [];
  for (const { model, field } of REQUIRED_PRISMA_FIELDS) {
    const m = rdm.models[model];
    if (!m || !Array.isArray(m.fields) || !m.fields.some((f) => f.name === field)) {
      missing.push(`${model}.${field}`);
    }
  }
  return { ok: missing.length === 0, missing };
}

export async function registerHealthRoutes(app: FastifyInstance) {
  app.get("/health", async () => ({ status: "ok" }));
  app.get("/ready", async (_req, reply) => {
    const checks: Record<string, string> = {};
    try {
      await app.container.prisma.$queryRaw`SELECT 1`;
      checks.database = "ok";
    } catch {
      return reply.status(503).send({ status: "not_ready", checks: { database: "failed" } });
    }
    const introspection = introspectPrisma(app.container.prisma);
    if (!introspection.ok) {
      checks.prismaClient = "stale";
      return reply.status(503).send({
        status: "not_ready",
        checks,
        missingPrismaFields: introspection.missing,
        hint: "Run `prisma generate` against packages/infrastructure/prisma/schema.prisma and restart the api.",
      });
    }
    checks.prismaClient = "ok";
    // The AI writer is a warning, never a reason to stop serving: reports fall back to a labelled basic version without it.
    if (process.env.AI_REPORTER_ENABLED === "1") checks.aiWorker = await aiWorkerStatus();
    return { status: "ready", checks };
  });
  app.get("/metrics", async (_req, reply) => {
    reply.type("text/plain; version=0.0.4");
    return metrics.metrics();
  });
  app.get("/v1/ping", { preHandler: authMiddleware }, async (req, reply) => {
    const tenantId = req.tenant.tenantId.toString();
    reply.header("x-tenant-id", tenantId);
    return { pong: true, service: "donordesk-api", tenantId, ts: new Date().toISOString() };
  });
}

/** "ok" when the AI worker answers its health check within a few seconds, otherwise "unavailable" (non-blocking). */
async function aiWorkerStatus(): Promise<"ok" | "unavailable"> {
  const base = (process.env.AI_REPORTER_URL ?? "http://127.0.0.1:8092").replace(/\/+$/, "");
  try {
    const token = process.env.INTERNAL_TOKEN;
    const response = await fetch(`${base}/v1/ai-reporter/health`, { signal: AbortSignal.timeout(3000), ...(token ? { headers: { "X-Internal-Token": token } } : {}) });
    return response.ok ? "ok" : "unavailable";
  } catch {
    return "unavailable";
  }
}
