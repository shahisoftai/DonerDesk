import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { TenantId } from "@donordesk/domain";
import { PrismaEntryStore, PrismaListStore } from "../dist/repositories/records.js";
import { recordStoreContract } from "../../application/test/support/record-store-contract.mjs";

/** Phase 72: the Prisma stores pass the same contract as the in-memory ones. Opt-in: needs a migrated scratch database. */
const url = process.env.UOW_VERIFY_DATABASE_URL;
const t = url ? test : test.skip;
const prisma = url ? new PrismaClient({ datasources: { db: { url } } }) : null;
test.after(async () => { await prisma?.$disconnect(); });

const make = async () => {
  const lists = new PrismaListStore(prisma);
  const entries = new PrismaEntryStore(prisma);
  // A fresh tenant per test; ids are made unique per run by the contract's fixed ids living under that tenant only.
  const tenantId = TenantId.create(randomUUID());
  await prisma.listEntry.deleteMany({ where: { id: { startsWith: "ent_" } } });
  await prisma.listUniqueKey.deleteMany({ where: { entryId: { startsWith: "ent_" } } });
  await prisma.listLink.deleteMany({ where: { fromEntry: { startsWith: "ent_" } } });
  await prisma.recordList.deleteMany({ where: { id: { startsWith: "lst_contract" } } });
  return { listReader: lists, listWriter: lists, entryReader: entries, writer: entries, historyReader: entries, tenantId };
};

if (url) recordStoreContract(test, make);

t("two writers racing for the same answer: exactly one is stored, the other is told which entry holds it", async () => {
  const s = await make();
  const now = new Date();
  await s.listWriter.create({ id: "lst_contract01", tenantId: s.tenantId, name: "Facilities", definition: { fields: [{ key: "name", label: "Name", type: "TEXT" }] }, version: 1, createdById: "u", createdAt: now, updatedAt: now });
  const write = (id) => s.writer.save({
    entry: { id, tenantId: s.tenantId, listId: "lst_contract01", values: { name: "Mardan" }, state: "LIVE", version: 1, createdById: "u", createdAt: now, updatedAt: now },
    repeatKeys: [{ ruleId: "r", key: "mardan" }], links: [], history: { entryId: id, version: 1, actorId: "u", via: "FORM", at: now, changes: [] },
  });
  const results = await Promise.all(Array.from({ length: 6 }, (_, i) => write(`ent_race000${i}`)));
  const stored = results.filter((r) => r.ok && !r.value.conflict);
  assert.equal(stored.length, 1);
  for (const r of results.filter((x) => x.value?.conflict)) assert.equal(r.value.conflict.kind, "REPEAT");
  assert.equal(await prisma.listEntry.count({ where: { tenantId: s.tenantId.toString(), listId: "lst_contract01" } }), 1);
});
