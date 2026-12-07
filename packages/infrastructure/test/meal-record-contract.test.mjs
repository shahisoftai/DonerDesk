// The Prisma MEAL record store held to the same contract as the in-memory one. Opt-in: UOW_VERIFY_DATABASE_URL=postgresql://... (a migrated scratch database).
import test from "node:test";
import { mealRecordContract } from "../../application/test/support/meal-record-contract.mjs";

const url = process.env.UOW_VERIFY_DATABASE_URL;
const skip = url ? false : "set UOW_VERIFY_DATABASE_URL to a migrated scratch database";

if (skip) test("Prisma MEAL store: contract", { skip }, () => {});
else {
  const { PrismaClient } = await import("@prisma/client");
  const { PrismaMealRecordRepository } = await import("../dist/repositories/meal.js");
  const prisma = new PrismaClient({ datasources: { db: { url } } });
  const repo = new PrismaMealRecordRepository(prisma);
  const stamp = `${Date.now()}`;
  mealRecordContract(test, "Prisma MEAL store", {
    make: async () => ({ reader: repo, writer: repo, tenantA: `ta-${stamp}-${Math.random().toString(36).slice(2, 8)}`, tenantB: `tb-${stamp}-${Math.random().toString(36).slice(2, 8)}`, projectA: "pa", projectB: "pb", prefix: `c${Math.random().toString(36).slice(2, 8)}` }),
    cleanup: async (w) => { await prisma.mealRecord.deleteMany({ where: { id: { startsWith: w.prefix } } }); },
  });
  test.after(async () => { await prisma.$disconnect(); });
}
