-- Records platform (Phase 72.1): an organisation's own lists, their entries, "no repeats" keys, links between entries and field-level history. Additive.
CREATE TABLE "RecordList" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "designJson" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "retiredAt" TIMESTAMP(3),
    CONSTRAINT "RecordList_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "RecordList_tenantId_idx" ON "RecordList"("tenantId");

CREATE TABLE "ListEntry" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "listId" TEXT NOT NULL,
    "valuesJson" TEXT NOT NULL,
    "searchText" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ListEntry_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ListEntry_tenantId_listId_state_idx" ON "ListEntry"("tenantId", "listId", "state");

CREATE TABLE "ListUniqueKey" (
    "tenantId" TEXT NOT NULL,
    "listId" TEXT NOT NULL,
    "ruleId" TEXT NOT NULL,
    "keyHash" TEXT NOT NULL,
    "entryId" TEXT NOT NULL,
    CONSTRAINT "ListUniqueKey_pkey" PRIMARY KEY ("tenantId", "listId", "ruleId", "keyHash")
);
CREATE INDEX "ListUniqueKey_entryId_idx" ON "ListUniqueKey"("entryId");

CREATE TABLE "ListLink" (
    "tenantId" TEXT NOT NULL,
    "fromEntry" TEXT NOT NULL,
    "fromListId" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "toListId" TEXT NOT NULL,
    "toEntry" TEXT NOT NULL,
    CONSTRAINT "ListLink_pkey" PRIMARY KEY ("fromEntry", "path", "toEntry")
);
CREATE INDEX "ListLink_tenantId_toEntry_idx" ON "ListLink"("tenantId", "toEntry");

CREATE TABLE "ListEntryHistory" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "entryId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "actorId" TEXT NOT NULL,
    "via" TEXT NOT NULL,
    "at" TIMESTAMP(3) NOT NULL,
    "changesJson" TEXT NOT NULL,
    "note" TEXT,
    CONSTRAINT "ListEntryHistory_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ListEntryHistory_tenantId_entryId_idx" ON "ListEntryHistory"("tenantId", "entryId");
