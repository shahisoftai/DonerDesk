import test from "node:test";
import assert from "node:assert/strict";
import { checkApiKey, isIdle } from "../dist/index.js";

const day = (n) => new Date(Date.UTC(2026, 11, 1 + n));
const key = (over = {}) => ({ scopes: ["forms:read"], projectIds: [], createdAt: day(0), ...over });

test("a key with no idle limit never goes idle, however long it sits", () => {
  assert.equal(isIdle(key({ lastUsedAt: day(0) }), day(900)), false);
  assert.equal(checkApiKey(key(), { scope: "forms:read" }, day(900)), null);
});

test("a key stops after its idle days from the last use, or from creation when never used", () => {
  assert.equal(isIdle(key({ idleDays: 30, lastUsedAt: day(10) }), day(39)), false);
  assert.equal(isIdle(key({ idleDays: 30, lastUsedAt: day(10) }), day(41)), true);
  assert.equal(isIdle(key({ idleDays: 30 }), day(31)), true, "never used: counted from creation");
  assert.equal(checkApiKey(key({ idleDays: 30, lastUsedAt: day(10) }), { scope: "forms:read" }, day(41)), "IDLE");
  assert.equal(checkApiKey(key({ idleDays: 30, lastUsedAt: day(10) }), { scope: "forms:read" }, day(20)), null, "using it again keeps it alive");
});

test("revoked and expired still win over idle; a wrong scope is still a scope refusal while the key is alive", () => {
  assert.equal(checkApiKey(key({ idleDays: 30, revokedAt: day(1) }), { scope: "forms:read" }, day(99)), "REVOKED");
  assert.equal(checkApiKey(key({ idleDays: 30, expiresAt: day(5) }), { scope: "forms:read" }, day(99)), "EXPIRED");
  assert.equal(checkApiKey(key({ idleDays: 30, lastUsedAt: day(10) }), { scope: "lists:read" }, day(20)), "SCOPE");
});
