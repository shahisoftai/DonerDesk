import { PrismaClient } from "@prisma/client";
import { PrismaFormUniqueKeys } from "../dist/repositories/form-unique-keys.js";
import { formKeysContract } from "../../application/test/support/form-keys-contract.mjs";

/** Phase 73.1: the database's "no repeats" for forms passes the same contract as the in-memory one. Opt-in: needs a migrated scratch database. */
const url = process.env.UOW_VERIFY_DATABASE_URL;
if (url) {
  const prisma = new PrismaClient({ datasources: { db: { url } } });
  formKeysContract("PrismaFormUniqueKeys", async () => {
    await prisma.formUniqueKey.deleteMany({ where: { tenantId: "tenant-a" } });
    return new PrismaFormUniqueKeys(prisma);
  });
  const { after } = await import("node:test");
  after(async () => { await prisma.$disconnect(); });
}
