-- Phase 73.1: "no repeats" for forms, held by the database.
CREATE TABLE "FormUniqueKey" (
    "tenantId" TEXT NOT NULL,
    "formId" TEXT NOT NULL,
    "ruleId" TEXT NOT NULL,
    "keyHash" TEXT NOT NULL,
    "recordId" TEXT NOT NULL,

    CONSTRAINT "FormUniqueKey_pkey" PRIMARY KEY ("tenantId", "formId", "ruleId", "keyHash")
);
CREATE INDEX "FormUniqueKey_recordId_idx" ON "FormUniqueKey"("recordId");
