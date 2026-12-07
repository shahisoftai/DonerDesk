-- MEAL modules (Phase 70): feedback and complaints, evaluation and learning, qualitative coding, quality assessments, cohorts, indicator mappings. Additive.
CREATE TABLE "MealRecord" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "state" TEXT,
    "refKey" TEXT,
    "ownerId" TEXT,
    "docJson" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "MealRecord_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "MealRecord_tenantId_projectId_kind_idx" ON "MealRecord"("tenantId", "projectId", "kind");
CREATE INDEX "MealRecord_kind_refKey_idx" ON "MealRecord"("kind", "refKey");
