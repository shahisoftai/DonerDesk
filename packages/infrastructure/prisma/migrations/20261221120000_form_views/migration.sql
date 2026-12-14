-- Phase 74.7: saved views of a form's records.
CREATE TABLE "FormView" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "formId" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shared" BOOLEAN NOT NULL DEFAULT false,
    "configJson" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FormView_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "FormView_tenantId_formId_idx" ON "FormView"("tenantId", "formId");
