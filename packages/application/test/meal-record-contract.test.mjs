import test from "node:test";
import { mealRecordContract } from "./support/meal-record-contract.mjs";
import { inMemoryMeal } from "./support/in-memory-meal.mjs";

mealRecordContract(test, "in-memory MEAL store", {
  make: async () => ({ ...inMemoryMeal(), tenantA: "tenant-a", tenantB: "tenant-b", projectA: "pa", projectB: "pb", prefix: "c" }),
});
