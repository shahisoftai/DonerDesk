-- Profile page: job title, phone and a small picture per person. Additive.
CREATE TABLE "UserProfile" (
    "userId" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "jobTitle" TEXT,
    "phone" TEXT,
    "avatar" BYTEA,
    "avatarType" TEXT,
    "avatarUpdatedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "UserProfile_pkey" PRIMARY KEY ("userId")
);
CREATE INDEX "UserProfile_tenantId_idx" ON "UserProfile"("tenantId");
