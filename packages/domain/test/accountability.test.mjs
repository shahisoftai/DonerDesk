import test from "node:test";
import assert from "node:assert/strict";
import {
  lateSteps, publicStatus, CATEGORIES, SLA_RULES, CATEGORY_KEYS, CHANNEL_KEYS, CHANNELS, CASE_MOVES, MOVE_KEYS, CASE_STATES, movesFrom, applyMove, nextMove,
  checkNewCase, canReplyTo, caseClocks, worstClock, canReadCase, canAssignTo, visibleCases, caseTrends,
  formatFollowUpCode, normaliseFollowUpCode, FOLLOW_UP_ALPHABET, SMALL_NUMBER,
} from "../dist/index.js";

const today = "2026-12-10";
const base = {
  id: "c1", projectId: "p1", channel: "HOTLINE", category: "SERVICE_QUALITY", summary: "The water point is broken", receivedOn: "2026-12-01",
  placeId: "pl1", anonymous: false, state: "RECEIVED", loggedById: "u-log", handlerId: null, acknowledgedOn: null, resolvedOn: null,
  closedOn: null, outcome: null, loopNote: null, referredTo: null,
};

test("tables are complete: every key names itself and every move lands on a real state", () => {
  for (const k of CATEGORY_KEYS) { assert.equal(CATEGORIES[k].key, k); assert.ok(SLA_RULES[k].acknowledgeDays >= 1 && SLA_RULES[k].resolveDays >= SLA_RULES[k].acknowledgeDays); }
  for (const k of CHANNEL_KEYS) assert.equal(CHANNELS[k].key, k);
  for (const k of MOVE_KEYS) { assert.equal(CASE_MOVES[k].key, k); assert.ok(CASE_STATES.includes(CASE_MOVES[k].to)); for (const f of CASE_MOVES[k].from) assert.ok(CASE_STATES.includes(f)); }
  for (const k of ["STAFF_CONDUCT", "SEXUAL_EXPLOITATION_ABUSE", "FRAUD_CORRUPTION"]) assert.equal(CATEGORIES[k].sensitive, true);
});

test("a new case is cleaned, and the one thing to fix is named", () => {
  const ok = checkNewCase({ channel: "HOTLINE", category: "PRAISE", summary: "  thank   you ", receivedOn: "2026-12-01" }, today);
  assert.equal(ok.ok && ok.value.summary, "thank you");
  const code = (i) => { const r = checkNewCase({ channel: "HOTLINE", category: "PRAISE", summary: "x", receivedOn: "2026-12-01", ...i }, today); return r.ok ? "OK" : r.problem.code; };
  assert.equal(code({ channel: "pigeon" }), "CHANNEL_UNKNOWN");
  assert.equal(code({ category: "x" }), "CATEGORY_UNKNOWN");
  assert.equal(code({ summary: "  " }), "SUMMARY_EMPTY");
  assert.equal(code({ summary: "x".repeat(2001) }), "SUMMARY_TOO_LONG");
  assert.equal(code({ receivedOn: "yesterday" }), "DATE_INVALID");
  assert.equal(code({ receivedOn: "2027-01-01" }), "DATE_IN_FUTURE");
  assert.equal(code({ anonymous: true, hasContact: true }), "ANONYMOUS_WITH_CONTACT");
  assert.equal(canReplyTo({ channel: "SUGGESTION_BOX", anonymous: false }, false), false);
  assert.equal(canReplyTo({ channel: "SUGGESTION_BOX", anonymous: true }, false), true);
});

test("a case walks the loop in order and each step asks for what it needs", () => {
  let c = base;
  assert.deepEqual(movesFrom("RECEIVED").sort(), ["ACKNOWLEDGE", "SET_ASIDE", "START"]);
  assert.equal(nextMove("RECEIVED"), "ACKNOWLEDGE");
  const step = (m, i = {}, t = today) => { const r = applyMove(c, m, i, t); assert.ok(r.ok, r.reason); c = r.value; };
  step("ACKNOWLEDGE", {}, "2026-12-02");
  assert.equal(c.acknowledgedOn, "2026-12-02");
  assert.equal(applyMove(c, "START", {}, today).ok, false, "needs a handler");
  step("START", { handlerId: "u-h" });
  assert.equal(applyMove(c, "RESOLVE", { outcome: "ok" }, today).ok, false, "outcome too short");
  step("RESOLVE", { outcome: "The pump was repaired on site." });
  assert.equal(applyMove(c, "CLOSE", { loopNote: "" }, today).ok, false);
  step("CLOSE", { loopNote: "Told by phone on 9 Dec." });
  assert.equal(c.state, "CLOSED");
  assert.equal(nextMove("CLOSED"), null);
  assert.equal(applyMove(c, "ACKNOWLEDGE", {}, today).ok, false, "not possible once closed");
  assert.equal(applyMove(c, "REOPEN", { reason: "short" }, today).ok, false);
  step("REOPEN", { reason: "The pump failed again." });
  assert.equal(c.state, "INVESTIGATING");
  assert.equal(c.resolvedOn, null);
});

test("a referral names who it went to", () => {
  const r = applyMove({ ...base, state: "ACKNOWLEDGED" }, "REFER", { referredTo: "" }, today);
  assert.equal(r.ok, false);
  assert.equal(applyMove({ ...base, state: "ACKNOWLEDGED" }, "REFER", { referredTo: "Protection cluster" }, today).value.state, "REFERRED");
});

test("clocks come from the category and are never stored", () => {
  const k = caseClocks(base, today); // received 1 Dec, 3 days to acknowledge, 21 to resolve
  assert.equal(k.acknowledge.state, "BREACHED");
  assert.equal(k.acknowledge.dueOn, "2026-12-04");
  assert.equal(k.resolve.state, "ON_TRACK");
  assert.equal(worstClock(k), "BREACHED");
  const met = caseClocks({ ...base, acknowledgedOn: "2026-12-03" }, today);
  assert.equal(met.acknowledge.state, "MET");
  const late = caseClocks({ ...base, acknowledgedOn: "2026-12-08" }, today);
  assert.equal(late.acknowledge.state, "BREACHED");
  assert.equal(caseClocks({ ...base, receivedOn: "2026-12-10" }, today).acknowledge.state, "ON_TRACK");
  assert.equal(caseClocks({ ...base, category: "SAFETY_SECURITY", receivedOn: "2026-12-09" }, today).acknowledge.state, "DUE_SOON");
});

test("a sensitive case does not exist for people who are not named for it", () => {
  const sens = { ...base, category: "SEXUAL_EXPLOITATION_ABUSE", handlerId: "u-h" };
  const officer = { userId: "u-log", canHandle: false, canSeeSensitive: false };
  const handler = { userId: "u-h", canHandle: true, canSeeSensitive: false };
  const other = { userId: "u-x", canHandle: true, canSeeSensitive: false };
  const focal = { userId: "u-f", canHandle: true, canSeeSensitive: true };
  assert.equal(canReadCase(officer, sens), false, "the logger cannot read it back");
  assert.equal(canReadCase(handler, sens), true);
  assert.equal(canReadCase(other, sens), false);
  assert.equal(canReadCase(focal, sens), true);
  assert.equal(canReadCase(officer, base), true, "own ordinary case");
  assert.equal(canReadCase({ ...officer, userId: "u-z" }, base), false);
  assert.equal(canReadCase(other, base), true);
  assert.equal(canAssignTo(sens, { canHandle: true, canSeeSensitive: false }), false);
  assert.equal(canAssignTo(sens, { canHandle: true, canSeeSensitive: true }), true);
  assert.equal(visibleCases(officer, [base, sens]).length, 1);
});

test("trends carry no names, hide small sensitive numbers and never invent a response time", () => {
  const cases = [
    base,
    { ...base, id: "c2", acknowledgedOn: "2026-12-03", state: "ACKNOWLEDGED" },
    { ...base, id: "c3", category: "FRAUD_CORRUPTION", placeId: "pl-secret" },
  ];
  const t = caseTrends(cases, today);
  assert.equal(t.total, 3);
  const fraud = t.byCategory.find((c) => c.key === "FRAUD_CORRUPTION");
  assert.deepEqual([fraud.count, fraud.hidden], [null, true]);
  assert.equal(t.byCategory.find((c) => c.key === "SERVICE_QUALITY").count, 2);
  assert.ok(!t.byPlace.some((p) => p.key === "pl-secret"), "a sensitive case is not placed");
  assert.equal(t.medianDaysToAcknowledge, 2);
  assert.equal(caseTrends([base], today).medianDaysToAcknowledge, null);
  const many = Array.from({ length: SMALL_NUMBER }, (_, i) => ({ ...base, id: `f${i}`, category: "FRAUD_CORRUPTION" }));
  assert.equal(caseTrends(many, today).byCategory[0].count, SMALL_NUMBER);
});

test("follow-up codes are easy to read and only accept what we issue", () => {
  assert.ok(!/[01OIL]/.test(FOLLOW_UP_ALPHABET));
  const code = formatFollowUpCode([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  assert.match(code, /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  assert.equal(normaliseFollowUpCode(code.toLowerCase().replaceAll("-", " ")), code);
  assert.equal(normaliseFollowUpCode("ABCD-EFGH"), null);
  assert.equal(normaliseFollowUpCode("ABCD-EFGH-IJK0"), null);
  assert.throws(() => formatFollowUpCode([1, 2]));
});

test("a step taken late is history: the case shows the clock still running, and says it was late", () => {
  const k = caseClocks({ ...base, acknowledgedOn: "2026-12-08" }, today); // due 4 Dec, done 8 Dec
  assert.equal(k.acknowledge.done, true);
  assert.equal(k.acknowledge.state, "BREACHED");
  assert.equal(worstClock(k), "ON_TRACK", "the answer is the clock still running, and it is fine");
  assert.deepEqual(lateSteps(k), { acknowledgedLate: true, answeredLate: false });
  const both = caseClocks({ ...base, acknowledgedOn: "2026-12-02", resolvedOn: "2026-12-30" }, "2026-12-31");
  assert.equal(worstClock(both), "MET", "nothing is left running");
  assert.equal(lateSteps(both).answeredLate, true);
  const t = caseTrends([{ ...base, id: "late", acknowledgedOn: "2026-12-08", state: "ACKNOWLEDGED" }, base], today);
  assert.equal(t.breached, 1, "only the case still waiting for its first reply is past its limit now");
});

test("a test, duplicate or not genuine case is set aside with a reason, kept, and out of every open count", () => {
  assert.ok(CASE_STATES.includes("SET_ASIDE"));
  assert.ok(movesFrom("RECEIVED").includes("SET_ASIDE") && movesFrom("INVESTIGATING").includes("SET_ASIDE"));
  assert.ok(!movesFrom("CLOSED").includes("SET_ASIDE") && !movesFrom("RESOLVED").includes("SET_ASIDE"), "an answered case is closed, not set aside");
  assert.equal(applyMove(base, "SET_ASIDE", { reason: "test" }, today).ok, false, "a reason is needed");
  const r = applyMove(base, "SET_ASIDE", { reason: "A test message sent while checking the public page." }, today);
  assert.ok(r.ok);
  assert.equal(r.value.state, "SET_ASIDE");
  assert.match(r.value.setAsideReason, /test message/);
  assert.equal(nextMove("SET_ASIDE"), null);
  const t = caseTrends([r.value, base], today);
  assert.equal(t.open, 1, "a set-aside case is not open");
  assert.equal(t.total, 2, "but it is still counted and kept");
  const ps = publicStatus(r.value);
  assert.equal(ps.headline, "This case is closed.");
  assert.equal(ps.detail, null, "the sender is never told it was judged a test or a duplicate");
  const back = applyMove(r.value, "REOPEN", { reason: "It was genuine after all, sorry." }, today);
  assert.ok(back.ok); assert.equal(back.value.state, "INVESTIGATING"); assert.equal(back.value.setAsideReason, null);
});

import { noticeFor, remindersDue } from "../dist/index.js";

test("a notice never carries what was said, and a sensitive one does not even name its topic", () => {
  const ordinary = noticeFor("ASSIGNED", { category: "SERVICE_QUALITY", receivedOn: "2026-12-01" }, "2026-12-22");
  assert.match(ordinary.message, /quality of a service or item/);
  assert.match(ordinary.message, /2026-12-22/);
  const sensitive = noticeFor("ACK_BREACHED", { category: "FRAUD_CORRUPTION", receivedOn: "2026-12-01" }, "2026-12-03");
  assert.doesNotMatch(sensitive.title + sensitive.message, /fraud|corruption/i);
  assert.equal(sensitive.title, "A sensitive case needs attention");
  assert.equal(sensitive.urgent, true);
  for (const e of ["ASSIGNED", "SENSITIVE_RECORDED", "ACK_DUE_SOON", "ACK_BREACHED", "ANS_DUE_SOON", "ANS_BREACHED"]) {
    const n = noticeFor(e, { category: "STAFF_CONDUCT", receivedOn: "2026-12-01" });
    assert.doesNotMatch(n.title + n.message, /conduct|staff/i, e);
    assert.ok(n.title && n.message, e);
  }
  assert.equal(noticeFor("ANS_DUE_SOON", { category: "PRAISE", receivedOn: "2026-12-01" }).urgent, false, "a thank-you that is nearly due is not urgent");
});

test("a reminder is owed only for a step still running, once per step and state, and never for a closed case", () => {
  const c = (over = {}) => ({ state: "RECEIVED", category: "SERVICE_QUALITY", receivedOn: "2026-12-01", acknowledgedOn: null, resolvedOn: null, ...over });
  assert.deepEqual(remindersDue(c(), "2026-12-01").map((r) => r.key), [], "three days left: plenty of time");
  assert.deepEqual(remindersDue(c(), "2026-12-02").map((r) => r.key), ["ACK:DUE_SOON"], "due in two days or fewer");
  assert.deepEqual(remindersDue(c(), "2026-12-04").map((r) => r.key), ["ACK:DUE_SOON"], "on its last day");
  assert.deepEqual(remindersDue(c(), "2026-12-08").map((r) => r.key), ["ACK:BREACHED"]);
  assert.deepEqual(remindersDue(c({ state: "ACKNOWLEDGED", acknowledgedOn: "2026-12-06" }), "2026-12-08").map((r) => r.key), [], "a late acknowledgement is history; the answer is not yet due");
  assert.deepEqual(remindersDue(c({ state: "ACKNOWLEDGED", acknowledgedOn: "2026-12-02" }), "2026-12-20").map((r) => r.key), ["ANS:DUE_SOON"]);
  assert.deepEqual(remindersDue(c({ state: "ACKNOWLEDGED", acknowledgedOn: "2026-12-02" }), "2026-12-30").map((r) => r.key), ["ANS:BREACHED"]);
  assert.deepEqual(remindersDue(c({ state: "CLOSED" }), "2026-12-30"), []);
  assert.deepEqual(remindersDue(c({ state: "SET_ASIDE" }), "2026-12-30"), []);
  assert.deepEqual(remindersDue(c({ state: "RESOLVED", acknowledgedOn: "2026-12-02", resolvedOn: "2026-12-10" }), "2026-12-30"), [], "answered");
});
