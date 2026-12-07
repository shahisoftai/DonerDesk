import test from "node:test";
import assert from "node:assert/strict";
import {
  DQA_CHECKS, CHECK_KEYS, runDqaChecks, scoreSites, suggestActions, sampleForDqa, advance, sinceLast,
  checkCohort, checkEnrolment, protectionState, whyCannotRecord, canSeeCohort, cohortProtectionProblems, roundStatuses, nextVisit, retention, pairedChange,
  REGISTRIES, checkMappings, labelFor, indicatorReferenceSheet, referenceSheetCsv, buildIatiResults, xmlEscape,
  allocateExpense, costPerResultByCurrency,
} from "../dist/index.js";

const obs = (o = {}) => ({ id: "o1", siteKey: "A", indicatorId: "i", periodId: "p", reported: 100, recounted: null, hasSourceDocument: null, reportedOn: null, dueOn: null, impossibleValue: null, ...o });

test("a check that lacks what it needs is not assessed, never passed", () => {
  for (const k of CHECK_KEYS) assert.equal(DQA_CHECKS[k].key, k);
  const none = runDqaChecks(obs());
  for (const k of CHECK_KEYS) assert.equal(none[k].outcome, "NOT_ASSESSED", k);
});

test("accuracy compares the recount with the report within the tolerance", () => {
  assert.equal(runDqaChecks(obs({ recounted: 95 })).ACCURACY.outcome, "PASS");
  assert.equal(runDqaChecks(obs({ recounted: 70 })).ACCURACY.outcome, "FAIL");
  assert.equal(runDqaChecks(obs({ reported: 0, recounted: 0 })).ACCURACY.outcome, "PASS");
  assert.equal(runDqaChecks(obs({ reported: null, recounted: 5 })).ACCURACY.outcome, "NOT_ASSESSED");
  assert.equal(runDqaChecks(obs({ recounted: 70 }), { tolerance: 0.5 }).ACCURACY.outcome, "PASS");
});

test("timeliness, source documents and possible values", () => {
  assert.equal(runDqaChecks(obs({ reportedOn: "2026-12-05", dueOn: "2026-12-05" })).TIMELINESS.outcome, "PASS");
  const late = runDqaChecks(obs({ reportedOn: "2026-12-08", dueOn: "2026-12-05" })).TIMELINESS;
  assert.equal(late.outcome, "FAIL"); assert.match(late.reason, /3 days after/);
  assert.equal(runDqaChecks(obs({ hasSourceDocument: false })).COMPLETENESS.outcome, "FAIL");
  assert.equal(runDqaChecks(obs({ impossibleValue: true })).VALIDITY.outcome, "FAIL");
});

test("a site's score counts only what was assessed, and a site with nothing assessed has no score", () => {
  const s = scoreSites([obs({ id: "1", siteKey: "A", recounted: 100, hasSourceDocument: true }), obs({ id: "2", siteKey: "B", recounted: 10, hasSourceDocument: false }), obs({ id: "3", siteKey: "C" })]);
  const by = Object.fromEntries(s.map((x) => [x.siteKey, x]));
  assert.equal(by.A.score, 1); assert.equal(by.B.score, 0); assert.equal(by.C.score, null);
  assert.equal(s[0].siteKey, "B", "weakest first, unscored last");
  assert.equal(s.at(-1).siteKey, "C");
  const actions = suggestActions(s);
  assert.deepEqual(actions.map((a) => a.check).sort(), ["ACCURACY", "COMPLETENESS"]);
});

test("the sample is repeatable and never larger than the list", () => {
  const items = Array.from({ length: 20 }, (_, i) => ({ key: `site-${String(i).padStart(2, "0")}` }));
  const a = sampleForDqa(items, 5, 42), b = sampleForDqa([...items].reverse(), 5, 42);
  assert.deepEqual(a, b);
  assert.equal(a.length, 5);
  assert.notDeepEqual(sampleForDqa(items, 5, 43), a);
  assert.equal(sampleForDqa(items, 99, 1).length, 20);
  assert.deepEqual(sampleForDqa(items, 0, 1), []);
});

test("a cycle moves forward only when it has what it needs, and 'new' is not a change from 0", () => {
  const c = { id: "c", projectId: "p", title: "t", status: "PLANNED", seed: 1, settings: { tolerance: 0.1 }, observations: [], actions: [], previousCycleId: null };
  assert.equal(advance(c).ok, false);
  const f = advance({ ...c, observations: [obs()] }).value; assert.equal(f.status, "FIELDWORK");
  assert.equal(advance(f).ok, false, "nothing checked yet");
  const s = advance({ ...f, observations: [obs({ recounted: 99 })] }).value; assert.equal(s.status, "SCORED");
  assert.equal(advance({ ...s, actions: [{ id: "a", text: "x", ownerId: null, dueOn: null, done: false, siteKey: "A", check: "ACCURACY" }] }).ok, false);
  assert.equal(advance({ ...s, status: "CLOSED" }).ok, false);
  const ch = sinceLast([{ siteKey: "A", score: 0.8 }, { siteKey: "N", score: 0.5 }, { siteKey: "Z", score: null }], [{ siteKey: "A", score: 0.6 }]);
  assert.equal(Math.round(ch[0].change * 100), 20);
  assert.deepEqual([ch[1].change, ch[1].isNew], [null, true]);
  assert.equal(ch[2].change, null);
});

const cohort = { id: "c", projectId: "p", name: "Nutrition", notSeenAfterDays: 14, rounds: [{ key: "base", label: "Baseline", fromDay: 0, toDay: 7 }, { key: "mid", label: "Mid", fromDay: 60, toDay: 90 }, { key: "end", label: "End", fromDay: 150, toDay: 180 }] };
const person = (id, enrolledOn, extra = {}) => ({ id, cohortId: "c", code: id.toUpperCase(), enrolledOn, placeId: null, consent: true, exitedOn: null, exitReason: null, ...extra });

test("a cohort needs ordered, non-overlapping rounds; enrolling needs consent and a code, not a name", () => {
  assert.equal(checkCohort(cohort).ok, true);
  assert.equal(checkCohort({ ...cohort, rounds: [cohort.rounds[0]] }).ok, false);
  assert.equal(checkCohort({ ...cohort, rounds: [cohort.rounds[0], { key: "x", label: "X", fromDay: 5, toDay: 9 }] }).ok, false);
  assert.equal(checkCohort({ ...cohort, rounds: [cohort.rounds[0], { ...cohort.rounds[0] }] }).ok, false);
  const today = "2026-12-07";
  assert.equal(checkEnrolment({ code: "KP-001", enrolledOn: "2026-12-01", consent: true }, today, []).ok, true);
  assert.equal(checkEnrolment({ code: "Amina Bibi", enrolledOn: "2026-12-01", consent: true }, today, []).ok, false);
  assert.equal(checkEnrolment({ code: "kp-001", enrolledOn: "2026-12-01", consent: true }, today, ["KP-001"]).ok, false);
  assert.equal(checkEnrolment({ code: "KP-002", enrolledOn: "2026-12-01", consent: false }, today, []).ok, false);
  assert.equal(checkEnrolment({ code: "KP-002", enrolledOn: "2027-12-01", consent: true }, today, []).ok, false);
});

test("a missed round is 'not seen' only after the stated days, and never 'lost'", () => {
  const p = person("a", "2026-06-01");
  const st = (today, visits = []) => Object.fromEntries(roundStatuses(p, cohort, visits, today).map((r) => [r.round.key, r.state]));
  assert.equal(st("2026-06-05").base, "DUE");
  assert.equal(st("2026-06-05").mid, "UPCOMING");
  assert.equal(st("2026-06-12").base, "OVERDUE");
  assert.equal(st("2026-06-30").base, "NOT_SEEN");
  assert.equal(st("2026-06-05", [{ id: "v", personId: "a", roundKey: "base", on: "2026-06-04", value: 1 }]).base, "DONE");
  assert.equal(roundStatuses(person("b", "2026-06-01", { exitedOn: "2026-06-03" }), cohort, [], "2026-12-01")[0].state, "EXITED");
  assert.equal(nextVisit(roundStatuses(p, cohort, [], "2026-06-05")).round.key, "base");
});

test("retention counts only people whose time has passed, and says how sure it is", () => {
  const people = [person("a", "2026-01-01"), person("b", "2026-01-01"), person("c", "2026-01-01"), person("new", "2026-12-01")];
  const visits = [{ id: "1", personId: "a", roundKey: "mid", on: "2026-03-10", value: null }, { id: "2", personId: "b", roundKey: "mid", on: "2026-03-12", value: null }];
  const r = retention(cohort, people, visits, "mid", "2026-12-07");
  assert.deepEqual([r.eligible, r.seen, r.stillOpen], [3, 2, 1]);
  assert.equal(r.estimate.ok && r.estimate.value.value > 0.6, true);
  const none = retention(cohort, [person("new", "2026-12-01")], [], "mid", "2026-12-07");
  assert.equal(none.estimate.ok, false);
});

test("a before/after change uses only people measured both times and counts the rest", () => {
  const people = ["a", "b", "c", "d"].map((x) => person(x, "2026-01-01"));
  const v = (personId, roundKey, value) => ({ id: personId + roundKey, personId, roundKey, on: "2026-02-01", value });
  const r = pairedChange(people, [v("a", "base", 10), v("a", "end", 14), v("b", "base", 12), v("b", "end", 14), v("c", "base", 9), v("d", "end", 20)], "base", "end");
  assert.deepEqual([r.pairs, r.leftOut], [2, 2]);
  assert.ok(r.estimate.ok); assert.equal(r.estimate.value.value, 3); assert.equal(r.estimate.value.illustrative, true, "two pairs is a very small sample");
  const one = pairedChange(people, [v("a", "base", 10), v("a", "end", 14)], "base", "end");
  assert.deepEqual([one.pairs, one.leftOut, one.estimate.problem.code], [1, 3, "TOO_FEW_FOR_SPREAD"]);
});

test("registries hold what they say and a mapping is checked against them", () => {
  assert.equal(REGISTRIES.SDG.entries.length, 17);
  assert.equal(REGISTRIES.CHS.entries.length, 9);
  assert.equal(REGISTRIES.DAC_SECTOR.reviewed, false);
  assert.equal(checkMappings([{ registry: "SDG", code: "SDG6" }, { registry: "CHS", code: "CHS5" }]).ok, true);
  assert.equal(checkMappings([{ registry: "SDG", code: "SDG18" }]).ok, false);
  assert.equal(checkMappings([{ registry: "SDG", code: "SDG6" }, { registry: "SDG", code: "SDG6" }]).ok, false);
  assert.equal(checkMappings([{ registry: "NOPE", code: "x" }]).ok, false);
  assert.match(labelFor({ registry: "SDG", code: "SDG6" }), /Clean water and sanitation/);
});

test("the reference sheet states only what the indicator holds, and the CSV defuses formulas", () => {
  const rows = indicatorReferenceSheet({ code: "OP1", name: "People with water", baseline: null, target: 5000, disaggregation: ["Sex", "Age"] }, [{ registry: "SDG", code: "SDG6" }]);
  const get = (l) => rows.find((r) => r.label === l).value;
  assert.equal(get("Baseline"), "Not stated"); assert.equal(get("Target"), "5000"); assert.equal(get("Disaggregated by"), "Sex, Age");
  assert.match(get("UN Sustainable Development Goals"), /Goal 6/);
  const csv = referenceSheetCsv([{ label: "A", value: "=HYPERLINK(\"x\")" }, { label: "B", value: "a,b" }]);
  assert.match(csv, /'=HYPERLINK/); assert.match(csv, /"a,b"/);
});

test("the IATI fragment escapes text and never writes a missing figure as 0", () => {
  assert.equal(xmlEscape(`<a & "b">`), "&lt;a &amp; &quot;b&quot;&gt;");
  const xml = buildIatiResults({ identifier: "XX-1", title: "Water & <health>", results: [{ type: 2, title: "Outcome 1", indicators: [
    { title: "Share with water", measure: 2, ascending: true, baselineYear: null, baselineValue: null, periods: [{ start: "2026-01-01", end: "2026-06-30", target: 50, actual: null }, { start: "2026-07-01", end: "2026-12-31", target: null, actual: 0 }] },
  ] }] });
  assert.match(xml, /<title><narrative xml:lang="en">Water &amp; &lt;health&gt;<\/narrative><\/title>/);
  assert.doesNotMatch(xml, /<baseline/);
  assert.match(xml, /<target value="50"\/>/);
  assert.equal((xml.match(/<actual /g) ?? []).length, 1, "a real zero is kept; a gap is left out");
  assert.match(xml, /<actual value="0"\/>/);
  assert.match(xml, /<iati-activities version="2\.03">/);
});

test("an expense is shared out exactly, equally or by weight, and refused when it cannot be", () => {
  const sum = (r) => r.value.reduce((a, b) => a + b.amountMinor, 0);
  const eq = allocateExpense(100, [{ indicatorId: "a" }, { indicatorId: "b" }, { indicatorId: "c" }]);
  assert.equal(sum(eq), 100);
  assert.deepEqual(eq.value.map((x) => x.amountMinor).sort(), [33, 33, 34]);
  const w = allocateExpense(1000, [{ indicatorId: "a", weight: 1 }, { indicatorId: "b", weight: 3 }]);
  assert.deepEqual(w.value.map((x) => x.amountMinor), [250, 750]);
  assert.equal(allocateExpense(10, []).ok, false);
  assert.equal(allocateExpense(10, [{ indicatorId: "a", weight: 1 }, { indicatorId: "b" }]).ok, false);
  assert.equal(allocateExpense(10, [{ indicatorId: "a", weight: 0 }]).ok, false);
  assert.equal(allocateExpense(10, [{ indicatorId: "a" }, { indicatorId: "a" }]).ok, false);
  assert.equal(allocateExpense(-1, [{ indicatorId: "a" }]).ok, false);
});

test("cost per result is per currency, additive only, and never from a zero or missing result", () => {
  const ok = costPerResultByCurrency({ spentByCurrency: { USD: 100000, EUR: 50000 }, result: 100, additive: true });
  assert.deepEqual(ok.lines, [{ currency: "EUR", perResultMinor: 500 }, { currency: "USD", perResultMinor: 1000 }]);
  assert.equal(costPerResultByCurrency({ spentByCurrency: { USD: 1 }, result: 100, additive: false }).ok, false);
  assert.equal(costPerResultByCurrency({ spentByCurrency: { USD: 1 }, result: null, additive: true }).ok, false);
  assert.equal(costPerResultByCurrency({ spentByCurrency: { USD: 1 }, result: 0, additive: true }).ok, false);
  assert.equal(costPerResultByCurrency({ spentByCurrency: {}, result: 5, additive: true }).ok, false);
});

test("cohort protection: required to record, due after its day, visible to named viewers and managers", () => {
  const ok = { lawfulBasis: "CONSENT", purpose: "Follow nutrition status over the programme", retainUntil: "2027-01-01", viewerIds: ["u1"] };
  assert.deepEqual(cohortProtectionProblems(ok, "2026-12-01"), []);
  assert.ok(cohortProtectionProblems(null, "2026-12-01").length > 0);
  assert.ok(cohortProtectionProblems({ ...ok, retainUntil: "2026-12-01" }, "2026-12-01").length > 0, "the day must be ahead");
  assert.ok(cohortProtectionProblems({ ...ok, purpose: "short" }, "2026-12-01").length > 0);
  assert.equal(protectionState(null, "2026-12-01"), "NOT_SET");
  assert.equal(protectionState(ok, "2026-12-01"), "ACTIVE");
  assert.equal(protectionState(ok, "2027-01-01"), "DUE");
  assert.equal(whyCannotRecord(ok, "2026-12-01"), null);
  assert.match(whyCannotRecord(null, "2026-12-01"), /protected/);
  assert.match(whyCannotRecord(ok, "2027-02-01"), /passed/);
  assert.equal(canSeeCohort(ok, { userId: "u1", canManage: false }), true);
  assert.equal(canSeeCohort(ok, { userId: "u2", canManage: false }), false);
  assert.equal(canSeeCohort(ok, { userId: "u2", canManage: true }), true);
  assert.equal(canSeeCohort({ ...ok, viewerIds: [] }, { userId: "u2", canManage: false }), true);
});
