-- Records platform (Phase 72.2-72.10): review state, access rules and closed periods, when-then rules and their log, public entry links. Additive.
ALTER TABLE "ListEntry" ADD COLUMN "reviewState" TEXT;

CREATE TABLE "ListSetting" (
    "tenantId" TEXT NOT NULL,
    "listId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "docJson" TEXT NOT NULL,
    CONSTRAINT "ListSetting_pkey" PRIMARY KEY ("tenantId", "listId", "kind")
);

CREATE TABLE "ListAutomation" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "listId" TEXT NOT NULL,
    "docJson" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastRunAt" TIMESTAMP(3),
    CONSTRAINT "ListAutomation_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ListAutomation_tenantId_listId_idx" ON "ListAutomation"("tenantId", "listId");

CREATE TABLE "ListAutomationRun" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "automationId" TEXT NOT NULL,
    "entryId" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL,
    "ok" BOOLEAN NOT NULL,
    "note" TEXT NOT NULL,
    CONSTRAINT "ListAutomationRun_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ListAutomationRun_tenantId_automationId_at_idx" ON "ListAutomationRun"("tenantId", "automationId", "at");
CREATE INDEX "ListAutomationRun_automationId_entryId_day_idx" ON "ListAutomationRun"("automationId", "entryId", "day");

CREATE TABLE "RecordFormLink" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "listId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    CONSTRAINT "RecordFormLink_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "RecordFormLink_tokenHash_key" ON "RecordFormLink"("tokenHash");
CREATE INDEX "RecordFormLink_tenantId_listId_idx" ON "RecordFormLink"("tenantId", "listId");
