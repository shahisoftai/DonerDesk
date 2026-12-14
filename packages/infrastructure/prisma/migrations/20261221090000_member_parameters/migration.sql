-- Phase 74.2: per-person values for a project that access rules compare an answer with ("partner" = "care").
CREATE TABLE "MemberParameter" (
    "tenantId" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MemberParameter_pkey" PRIMARY KEY ("tenantId", "projectId", "userId", "key")
);
CREATE INDEX "MemberParameter_tenantId_projectId_idx" ON "MemberParameter"("tenantId", "projectId");
