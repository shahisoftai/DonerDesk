import test from "node:test";
import assert from "node:assert/strict";
import { TenantId, nonprofitStepUp, nonprofitAnniversary } from "@donordesk/domain";
import { RunNonprofitStepUpHandler } from "../dist/index.js";

const tenantId = TenantId.create("tenant-a");
const ok = (value) => ({ ok: true, value });
const START = new Date("2026-03-10T09:00:00Z");
const base = { startedAt: START, onNonprofitProduct: true, status: "ACTIVE", cancelAtPeriodEnd: false, noticeSent: false };

test("the welcome price lasts one year from the start", () => {
  assert.equal(nonprofitAnniversary(START).toISOString(), "2027-03-10T09:00:00.000Z");
  assert.equal(nonprofitStepUp({ ...base, now: new Date("2026-12-01T00:00:00Z") }).action, "NONE");
  assert.equal(nonprofitStepUp({ ...base, now: new Date("2027-02-09T12:00:00Z") }).action, "NOTICE"); // 30 days ahead
  assert.equal(nonprofitStepUp({ ...base, now: new Date("2027-02-01T00:00:00Z") }).action, "NONE");
});

test("the switch needs the notice first, and only in the last days before the anniversary", () => {
  const near = new Date("2027-03-08T00:00:00Z");
  assert.equal(nonprofitStepUp({ ...base, now: near, noticeSent: false }).action, "NOTICE");
  assert.equal(nonprofitStepUp({ ...base, now: near, noticeSent: true }).action, "SWITCH");
  assert.equal(nonprofitStepUp({ ...base, now: new Date("2027-02-20T00:00:00Z"), noticeSent: true }).action, "NONE");
});

test("cancelled, scheduled-to-cancel and standard-price subscriptions are left alone", () => {
  const now = new Date("2027-03-08T00:00:00Z");
  for (const o of [{ status: "CANCELLED" }, { status: "PAST_DUE" }, { cancelAtPeriodEnd: true }, { onNonprofitProduct: false }]) {
    assert.equal(nonprofitStepUp({ ...base, now, noticeSent: true, ...o }).action, "NONE");
  }
});

function harness(nowIso, { providerFails = false, exempt = [] } = {}) {
  const sent = new Set(); const notes = []; const audits = []; const calls = []; const synced = [];
  const sub = { id: "s1", tenantId: "tenant-a", providerSubscriptionId: "sub_1", providerProductId: "prod_ngo", planCode: "TEAM", billingInterval: "MONTH", currency: "USD", unitAmountMinor: 5925, status: "ACTIVE", cancelAtPeriodEnd: false, createdAt: START };
  const handler = new RunNonprofitStepUpHandler(
    { standardProductFor: (id) => (id === "prod_ngo" ? "prod_std" : undefined), changeSubscriptionProduct: async (s, p) => (calls.push([s, p]), providerFails ? { ok: false, error: new Error("down") } : ok()), getSubscription: async () => ok({ providerSubscriptionId: "sub_1" }) },
    { findAccessGrantingByTenant: async () => ok(sub) },
    { sync: async (r) => (synced.push(r), ok()) },
    { wasSent: async (t, who, subject, rule) => ok(sent.has(`${who}|${subject}|${rule}`)), record: async (e) => (sent.add(`${e.recipientId}|${e.subjectKey}|${e.ruleKey}`), ok()) },
    { administrators: async () => ok(["a1", "a2"]) },
    { send: async (n) => void notes.push(n) }, { record: async (e) => void audits.push(e.eventType) }, { now: () => new Date(nowIso) },
    new Set(exempt),
  );
  return { handler, notes, audits, calls, synced, sub };
}

test("notice goes to each administrator once, then the switch is made once", async () => {
  const w = harness("2027-02-20T07:00:00Z");
  assert.deepEqual((await w.handler.handle(tenantId)).value, { noticesSent: 2, switched: false });
  assert.match(w.notes[0].message, /2027-03-10/);
  assert.match(w.notes[0].message, /79 USD per month instead of 59\.25 USD/);
  assert.deepEqual((await w.handler.handle(tenantId)).value, { noticesSent: 0, switched: false }); // repeat run: nothing
  assert.equal(w.calls.length, 0);
});

test("a late-window run switches to the standard product with the matching id and syncs", async () => {
  const w = harness("2027-03-08T07:00:00Z");
  await w.handler.handle(tenantId); // notice first
  const r = await w.handler.handle(tenantId);
  assert.deepEqual(r.value, { noticesSent: 0, switched: true });
  assert.deepEqual(w.calls, [["sub_1", "prod_std"]]);
  assert.equal(w.synced.length, 1);
  assert.ok(w.audits.includes("billing.nonprofit_step_up.switched"));
});

test("a provider failure is audited and returned so the next hourly run tries again", async () => {
  const w = harness("2027-03-08T07:00:00Z", { providerFails: true });
  await w.handler.handle(tenantId);
  const r = await w.handler.handle(tenantId);
  assert.equal(r.ok, false);
  assert.ok(w.audits.includes("billing.nonprofit_step_up.failed"));
});

test("an exempt organisation keeps the welcome price", async () => {
  const w = harness("2027-03-08T07:00:00Z", { exempt: ["tenant-a"] });
  assert.deepEqual((await w.handler.handle(tenantId)).value, { noticesSent: 0, switched: false });
  assert.equal(w.notes.length + w.calls.length, 0);
});
