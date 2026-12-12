import test from "node:test";
import assert from "node:assert/strict";
import {
  ENTRY_RULE_OPERATORS, ruleToSentence, sentenceToRule, testRule, guardFields, withDefaults, impactOf, TEMPLATE_DEFS, resolveTemplateLists, checkListSchema, findDuplicates, mergePlan,
  lockedBy, lockProblems, canAct, readClauses, mayUseList, accessRuleSentence, accessRuleProblems, planRun, dueByDate, fillTemplate, automationProblems, MAX_CHAIN, checkEntryReviewMove,
  odataListRows, odataEntryRows, odataAnswerRows, ODATA_SETS, metadataXml, workOut, workOutProblems, combineLists, proposeListFromSheet, parseXlsForm, MIGRATION_STEPS, planFacilityConvergence, valuesAtVersion, historyCsv, validateSubmission, FIELD_TYPE_DEFS,
} from "../dist/index.js";

const labels = { visited: "Visited?", why: "Reason not visited", age: "Age" };

test("a rule is a sentence, reads back to the same rule, and can be tried", () => {
  const rule = { kind: "SHOW", target: "why", when: { field: "visited", op: "EQ", value: "no" } };
  const sentence = ruleToSentence(rule, labels);
  assert.equal(sentence, 'Show "Reason not visited" when "Visited?" is No');
  assert.deepEqual(sentenceToRule(sentence, labels), rule);
  const num = { kind: "REQUIRE", target: "why", when: { field: "age", op: "GT", value: 17 } };
  assert.deepEqual(sentenceToRule(ruleToSentence(num, labels), labels), num);
  assert.deepEqual(sentenceToRule('Show "Reason not visited" when "Visited?" is answered', labels)?.when, { field: "visited", op: "FILLED" });
  assert.equal(sentenceToRule("nonsense", labels), null);
  assert.equal(testRule(rule, { visited: "no" }).holds, true);
  assert.match(testRule(rule, { visited: "yes" }).says, /hidden/);
  assert.ok(Object.values(ENTRY_RULE_OPERATORS).every((o) => o.words.length > 0));
});

test("a text format (mask) is enforced on every path and explained in words", () => {
  const def = { fields: [{ key: "reg", label: "Registration", type: "TEXT", mask: "1-00000000" }] };
  assert.deepEqual(validateSubmission(def, { reg: "1-12345678" }).problems, []);
  const bad = validateSubmission(def, { reg: "2-1234" }).problems[0];
  assert.equal(bad.code, "FORMAT");
  assert.match(bad.message, /must look like 1-00000000/);
  assert.equal(validateSubmission({ fields: [{ key: "i", label: "Initials", type: "TEXT", mask: "LLL" }] }, { i: "ABC" }).problems.length, 0);
  assert.equal(validateSubmission({ fields: [{ key: "i", label: "Initials", type: "TEXT", mask: "LLL" }] }, { i: "AB1" }).problems.length, 1);
  assert.ok(FIELD_TYPE_DEFS.TEXT.checkDefinition({ key: "x", label: "X", type: "TEXT", mask: "1-\\" }, { earlier: new Set(), insideRepeat: false, checkChildren: () => [] }).length > 0);
});

test("set once, filled by the reviewer and defaults", () => {
  const list = { definition: { fields: [{ key: "tag", label: "Tag", type: "TEXT", setOnce: true }, { key: "decision", label: "Decision", type: "TEXT", reviewerOnly: true }, { key: "status", label: "Status", type: "TEXT", defaultValue: "open" }] } };
  assert.deepEqual(guardFields(list, { tag: "A1" }, { tag: "A2" }, false).problems.sort(), ["Tag is set once and cannot be changed."]);
  assert.equal(guardFields(list, null, { tag: "A1" }, false).problems.length, 0, "a new entry may set it");
  assert.match(guardFields(list, { decision: "x" }, { decision: "y" }, false).problems[0], /filled by the reviewer/);
  assert.equal(guardFields(list, { decision: "x" }, { decision: "y" }, true).problems.length, 0);
  assert.deepEqual(withDefaults(list, { tag: "A1" }), { tag: "A1", status: "open" });
  assert.equal(withDefaults(list, { status: "closed" }).status, "closed", "a given answer is never replaced");
});

test("a form change says how many saved entries would need something, and why", () => {
  const before = { fields: [{ key: "a", label: "A", type: "TEXT" }] };
  const after = { fields: [{ key: "a", label: "A", type: "TEXT" }, { key: "b", label: "B", type: "TEXT", required: true }] };
  const impact = impactOf(before, after, [{ a: "x" }, { a: "y", b: "z" }, { a: "w" }]);
  assert.equal(impact.affected, 2); assert.equal(impact.total, 3);
  assert.equal(impact.reasons[0].sentence, "B would need an answer.");
  assert.equal(impactOf(before, before, [{ a: "x" }]).affected, 0);
  assert.equal(impactOf(before, before, [{ a: "x" }]).choices.length, 0);
});

test("every starter set is a sound set of lists whose links point at lists of the set", () => {
  assert.ok(TEMPLATE_DEFS.length >= 8);
  for (const t of TEMPLATE_DEFS) {
    const ids = Object.fromEntries(t.lists.map((l) => [l.key, `lst_${l.key}`]));
    for (const l of t.lists) {
      const fields = resolveTemplateLists(l, ids);
      assert.ok(fields.every((f) => !f.list || !f.list.startsWith("@")), `${t.key}/${l.key}: every list reference resolves`);
      const problems = checkListSchema({ id: "x", name: l.name, noun: l.noun, definition: { fields }, noRepeats: l.noRepeats, displayFields: l.displayFields });
      assert.deepEqual(problems.map((p) => p.message), [], `${t.key}/${l.key}`);
    }
  }
  assert.ok(!JSON.stringify(TEMPLATE_DEFS).match(/donor|NGO|beneficiar|humanitarian/i), "starter sets name no sector");
});

test("duplicates are found by folded answers and merged without deciding a clash", () => {
  const e = (id, values, n) => ({ id, values, createdAt: new Date(2026, 0, n) });
  const groups = findDuplicates([e("a", { name: "Mardan  BHU" }, 2), e("b", { name: "mardan bhu" }, 1), e("c", { name: "Dir" }, 3), e("d", { name: "" }, 4), e("f", { name: "" }, 5)], ["name"]);
  assert.equal(groups.length, 1);
  assert.deepEqual(groups[0].entries.map((x) => x.id), ["b", "a"], "oldest first");
  const plan = mergePlan({ name: "A", district: "" }, { name: "B", district: "Mardan", phone: "1" });
  assert.deepEqual(plan, { values: { name: "A", district: "Mardan", phone: "1" }, filled: ["district", "phone"], clashes: ["name"] });
});

test("closed periods close by range, by day or by an answer, and a problem is named", () => {
  const range = { id: "1", kind: "DATE_RANGE", active: true, dateField: "on", from: "2026-03-01", to: "2026-03-31", reason: "March is checked" };
  assert.equal(lockedBy([range], { on: "2026-03-15" })?.id, "1");
  assert.equal(lockedBy([range], { on: "2026-04-01" }), null);
  assert.equal(lockedBy([{ ...range, active: false }], { on: "2026-03-15" }), null, "a reopened period is not closed");
  assert.equal(lockedBy([{ id: "2", kind: "UNTIL_DATE", active: true, dateField: "on", to: "2026-02-28", reason: "x" }], { on: "2026-01-01" })?.id, "2");
  assert.equal(lockedBy([{ id: "3", kind: "ANSWER_IS", active: true, field: "status", equals: "closed", reason: "x" }], { status: "closed" })?.id, "3");
  assert.ok(lockProblems({ kind: "DATE_RANGE", dateField: "nope", reason: "" }, new Set(["on"])).length >= 2);
});

test("access rules: nothing set means as before; once set, only what a rule gives; an administrator is never locked out", () => {
  const me = { userId: "u1", role: "FIELD_OFFICER", unrestricted: false };
  const mine = { createdById: "u1", values: { district: "Mardan" } };
  const theirs = { createdById: "u2", values: { district: "Dir" } };
  assert.equal(canAct([], me, "SEE", theirs), true);
  const own = [{ id: "r", roles: ["FIELD_OFFICER"], kind: "OWN", ops: ["SEE", "ADD", "CHANGE"] }];
  assert.equal(canAct(own, me, "SEE", mine), true);
  assert.equal(canAct(own, me, "SEE", theirs), false);
  assert.equal(canAct(own, me, "RETIRE", mine), false, "an operation no rule gives");
  assert.equal(canAct(own, me, "ADD", null), true);
  assert.equal(canAct(own, { ...me, unrestricted: true }, "SEE", theirs), true);
  assert.deepEqual(readClauses(own, me), [{ createdById: "u1" }]);
  assert.equal(readClauses(own, { ...me, unrestricted: true }), null);
  const district = [{ id: "d", roles: [], kind: "FIELD_IS_MY_VALUE", ops: ["SEE"], field: "district", userValues: { u1: "Mardan" } }];
  assert.equal(canAct(district, me, "SEE", mine), true); assert.equal(canAct(district, me, "SEE", theirs), false);
  assert.deepEqual(readClauses(district, { ...me, userId: "u9" }), [], "a person with no answer sees nothing");
  assert.equal(accessRuleSentence(district[0], { district: "District" }), "Everyone may see the entries where District is their own");
  assert.ok(accessRuleProblems({ id: "x", roles: [], kind: "FIELD_IS_MY_VALUE", ops: [] }, new Set()).length >= 2);
});

test("a field officer or a partner has a list only when a rule names them; everyone else keeps the old default", () => {
  const fo = { userId: "f", role: "FIELD_OFFICER", unrestricted: false, needsGrant: true };
  const partner = { userId: "k", role: "PARTNER", unrestricted: false, needsGrant: true };
  const pm = { userId: "p", role: "PROJECT_MANAGER", unrestricted: false, needsGrant: false };
  const entry = { createdById: "x", values: {} };
  assert.deepEqual([canAct([], fo, "SEE", entry), canAct([], partner, "SEE", entry), canAct([], pm, "SEE", entry)], [false, false, true]);
  assert.deepEqual([readClauses([], fo), readClauses([], partner), readClauses([], pm)], [[], [], null]);
  assert.deepEqual([mayUseList([], fo), mayUseList([], partner), mayUseList([], pm)], [false, false, true]);
  const rules = [{ id: "a", roles: ["FIELD_OFFICER"], kind: "ALL", ops: ["SEE"] }, { id: "b", roles: ["PARTNER"], kind: "OWN", ops: ["SEE", "ADD"] }];
  assert.deepEqual([mayUseList(rules, fo), mayUseList(rules, partner), mayUseList(rules, pm)], [true, true, false], "a rule for others does not hand a list to a project manager");
  assert.equal(canAct(rules, fo, "ADD", null), false, "an operation no rule gives");
  assert.equal(canAct([{ id: "c", roles: [], kind: "ALL", ops: ["SEE"] }], partner, "SEE", entry), true, "a rule for everyone includes partners");
  assert.equal(mayUseList(rules, { userId: "l", role: "LINK", unrestricted: false, needsGrant: false }), true, "a public link is an explicit grant");
  assert.equal(accessRuleSentence(rules[1], {}), "outside partners may see, add the entries they added themselves");
});

test("when-then rules fire on the right event, fill words from the entry and stop at the chain limit", () => {
  const a = { id: "a", listId: "l", name: "Urgent", active: true, trigger: { kind: "ANSWER_BECAME", field: "status", equals: "urgent" }, actions: [{ kind: "NOTIFY", to: "ENTRY_CREATOR", message: "{Name} is urgent" }] };
  const lab = { status: "Status", name: "Name" };
  const planned = planRun(a, { kind: "CHANGED", before: { status: "open" }, after: { status: "urgent", name: "Case 7" } }, lab);
  assert.equal(planned.length, 1); assert.equal(planned[0].resolved.message, "Case 7 is urgent");
  assert.equal(planRun(a, { kind: "CHANGED", before: { status: "urgent" }, after: { status: "urgent" } }, lab).length, 0, "already urgent: it did not become urgent");
  assert.equal(planRun({ ...a, active: false }, { kind: "ADDED", before: null, after: { status: "urgent" } }, lab).length, 0);
  assert.equal(planRun({ ...a, filter: { field: "name", op: "EQ", value: "zzz" } }, { kind: "ADDED", before: null, after: { status: "urgent", name: "x" } }, lab).length, 0);
  assert.equal(fillTemplate("Hi {Missing}!", {}, lab), "Hi !");
  const due = dueByDate({ id: "d", listId: "l", name: "d", active: true, trigger: { kind: "DATE_APPROACHES", dateField: "due", daysBefore: 2 }, actions: [] }, [{ id: "1", values: { due: "2026-12-14" } }, { id: "2", values: { due: "2026-12-15" } }, { id: "3", values: {} }], "2026-12-12");
  assert.deepEqual(due.map((x) => x.id), ["1"]);
  assert.equal(MAX_CHAIN, 3);
  assert.ok(automationProblems({ name: "", trigger: { kind: "ANSWER_BECAME" }, actions: [] }, new Set()).length >= 3);
});

test("review moves follow a table; sending back needs a reason and a reviewer", () => {
  assert.deepEqual(checkEntryReviewMove("DRAFT", "SUBMIT", false), { ok: true, to: "SUBMITTED" });
  assert.equal(checkEntryReviewMove("SUBMITTED", "APPROVE", false).ok, false);
  assert.equal(checkEntryReviewMove("SUBMITTED", "RETURN", true, "x").ok, false);
  assert.deepEqual(checkEntryReviewMove("SUBMITTED", "RETURN", true, "Please check the date"), { ok: true, to: "RETURNED" });
  assert.equal(checkEntryReviewMove("DRAFT", "APPROVE", true).ok, false);
});

test("work out never turns a gap into 0, refuses a total of text, and combine leaves a missing column blank", () => {
  const def = { fields: [{ key: "dist", label: "District", type: "TEXT" }, { key: "n", label: "Count", type: "NUMBER" }, { key: "t", label: "Note", type: "TEXT" }] };
  const rows = [{ dist: "A", n: 2 }, { dist: "A", n: 4 }, { dist: "B" }, { n: 1 }];
  const r = workOut(def, rows, { groupBy: ["dist"], measures: [{ kind: "COUNT" }, { kind: "SUM", field: "n" }, { kind: "AVERAGE", field: "n" }] });
  assert.deepEqual(r.rows.map((x) => [x.group[0], ...x.figures]), [["A", 2, 6, 3], ["B", 1, null, null], [null, 1, 1, 1]]);
  assert.match(r.notes[0], /Not answered/);
  assert.ok(workOutProblems(def, { groupBy: [], measures: [{ kind: "SUM", field: "t" }] })[0].includes("not a number"));
  const c = combineLists([{ name: "One", rows: [{ a: 1 }], columns: { Name: "a" } }, { name: "Two", rows: [{ b: 2 }], columns: { Name: "b", Extra: "b" } }]);
  assert.deepEqual(c.columns, ["Source", "Name", "Extra"]);
  assert.deepEqual(c.rows, [{ Source: "One", Name: 1, Extra: null }, { Source: "Two", Name: 2, Extra: 2 }]);
});

test("a spreadsheet becomes a proposed list with what was read; nothing is applied without a person", () => {
  const p = proposeListFromSheet("Schools", ["Name", "Opened", "Pupils", "Type", ""], [["Alpha", "2020-01-02", "120", "Public", ""], ["Beta", "2019-05-06", "1,200", "Private", ""], ["Gamma", "2018-01-01", "80", "Public", ""], ["Delta", "2017-02-03", "60", "Public", ""], ["Eps", "2016-02-03", "55", "Private", ""], ["Zeta", "2015-02-03", "40", "Public", ""]]);
  assert.deepEqual(p.fields.map((f) => [f.label, f.type]), [["Name", "TEXT"], ["Opened", "DATE"], ["Pupils", "NUMBER"], ["Type", "SELECT"]]);
  assert.ok(p.skipped[0].includes("Column 5"));
  assert.deepEqual(p.noRepeats, [{ id: "once_name", fields: ["name"] }]);
  assert.ok(p.suggestions.some((s) => s.id === "once_name"));
  assert.deepEqual(checkListSchema({ id: "x", name: "Schools", definition: { fields: p.fields }, noRepeats: p.noRepeats }).map((x) => x.message), []);
});

test("an XLSForm becomes a list: types, choices, repeats and simple rules are read; the rest is listed", () => {
  const survey = [
    { type: "text", name: "name", label: "Name", required: "yes" }, { type: "select_one yn", name: "visited", label: "Visited?" },
    { type: "text", name: "why", label: "Why not", relevant: "${visited} = 'no'" }, { type: "integer", name: "age", label: "Age", relevant: "string-length(${name}) > 3" },
    { type: "begin_repeat", name: "kids", label: "Children" }, { type: "text", name: "kid", label: "Child" }, { type: "end_repeat" }, { type: "barcode", name: "code", label: "Code" },
  ];
  const choices = [{ list_name: "yn", name: "yes", label: "Yes" }, { list_name: "yn", name: "no", label: "No" }];
  const p = parseXlsForm("Visit", survey, choices);
  const by = Object.fromEntries(p.fields.map((f) => [f.key, f]));
  assert.equal(by.name.required, true); assert.deepEqual(by.visited.options.map((o) => o.value), ["yes", "no"]);
  assert.deepEqual(by.why.relevantWhen, { field: "visited", op: "EQ", value: "no" });
  assert.equal(by.age.relevantWhen, undefined); assert.ok(p.skipped.some((s) => s.includes("too complex")));
  assert.equal(by.kids.type, "REPEAT"); assert.equal(by.kids.fields[0].key, "kid");
  assert.ok(p.skipped.some((s) => s.includes("barcode")));
});

test("guided changes plan from the words, never guess, and say what cannot convert", () => {
  const entries = [{ id: "e1", values: { school: "Alpha School" } }, { id: "e2", values: { school: "  beta  school" } }, { id: "e3", values: { school: "Nowhere" } }, { id: "e4", values: {} }, { id: "e5", values: { school: "Twin" } }];
  const targets = [{ id: "t1", label: "Alpha School" }, { id: "t2", label: "Beta School" }, { id: "t3", label: "Twin" }, { id: "t4", label: "twin" }];
  const plan = MIGRATION_STEPS.TO_CHOICE_FROM_LIST.plan({ field: "school", entries, targets });
  assert.deepEqual(plan.changes, [{ entryId: "e1", to: "t1" }, { entryId: "e2", to: "t2" }]);
  assert.deepEqual(plan.unmatched.map((u) => u.entryId), ["e3"]); assert.deepEqual(plan.ambiguous.map((u) => u.entryId), ["e5"]); assert.equal(plan.unchanged, 1);
  const retarget = MIGRATION_STEPS.RETARGET_LIST.plan({ field: "s", entries: [{ id: "x", values: { s: "old1" } }], targets: [{ id: "n1", label: "Alpha" }], currentLabels: { old1: "alpha" } });
  assert.deepEqual(retarget.changes, [{ entryId: "x", to: "n1" }]);
  assert.deepEqual(MIGRATION_STEPS.TEXT_TO_NUMBER.plan({ field: "q", entries: [{ id: "a", values: { q: "1,250" } }, { id: "b", values: { q: "lots" } }] }).changes, [{ entryId: "a", to: 1250 }]);
  assert.deepEqual(MIGRATION_STEPS.TEXT_TO_DATE.plan({ field: "d", entries: [{ id: "a", values: { d: "2026-03-01" } }, { id: "b", values: { d: "1 March" } }] }).unmatched.map((u) => u.entryId), ["b"]);
});

test("the facility register becomes a list plan: entry id = place id, duplicates are skipped and named", () => {
  const place = (id, name, extra = {}) => ({ id, name, facility: true, archived: false, ...extra });
  const plan = planFacilityConvergence([place("p1", "Mardan BHU", { code: "F1", facilityType: "BHU", attributes: { beds: 12, level: "Primary care" } }), place("p2", "Copy", { code: "F1" }), place("p3", "Not one", { facility: false }), place("p4", "Old", { archived: true })], [{ key: "beds", label: "Beds", kind: "NUMBER" }, { key: "level", label: "Level", kind: "CHOICE", options: ["Primary care", "Hospital"] }]);
  assert.deepEqual(plan.entries.map((e) => e.entryId), ["p1"]);
  assert.deepEqual(plan.entries[0].values, { name: "Mardan BHU", code: "F1", facility_type: "BHU", beds: 12, level: "primary_care" });
  assert.equal(plan.skipped.length, 1);
  assert.deepEqual(checkListSchema({ id: "x", name: plan.design.name, noun: plan.design.noun, definition: { fields: plan.design.fields }, noRepeats: plan.design.noRepeats, displayFields: plan.design.displayFields }).map((p) => p.message), []);
});

test("an older version is found by undoing later changes; history downloads defuse spreadsheet formulas", () => {
  const history = [
    { version: 1, changes: [{ path: "name", to: "A" }] }, { version: 2, changes: [{ path: "name", from: "A", to: "B" }, { path: "city", to: "X" }] },
    { version: 3, changes: [{ path: "_state", from: "LIVE", to: "RETIRED" }] }, { version: 4, changes: [{ path: "name", from: "B", to: "C" }] },
  ];
  assert.deepEqual(valuesAtVersion({ name: "C", city: "X" }, history, 1), { name: "A" });
  assert.deepEqual(valuesAtVersion({ name: "C", city: "X" }, history, 2), { name: "B", city: "X" });
  const csv = historyCsv([{ version: 1, actorId: "u", via: "FORM", at: "2026-01-01T00:00:00Z", changes: [{ path: "name", to: "=HYPERLINK(1)" }] }]);
  assert.ok(csv.includes("'=HYPERLINK(1)"));
});

test("the list tables for OData: one row per answer, a gap has no row, a choice shows its words and a chosen entry its name", () => {
  const list = { id: "l1", name: "Visits", noun: "visit", definition: { fields: [
    { key: "who", label: "Who", type: "REFERENCE", list: "l0" }, { key: "n", label: "People", type: "NUMBER" }, { key: "on", label: "On", type: "DATE" }, { key: "ok", label: "Fine", type: "YES_NO" },
    { key: "kind", label: "Kind", type: "SELECT", options: [{ value: "a", label: "Alpha kind" }] }, { key: "tags", label: "Tags", type: "MULTI_SELECT", options: [{ value: "x", label: "Ex" }, { value: "y", label: "Why" }] }, { key: "note", label: "Note", type: "TEXT" }, { key: "h", label: "Part", type: "SECTION" },
  ] } };
  assert.deepEqual(odataListRows([list]), [{ ListId: "l1", Name: "Visits", Noun: "visit", Questions: 7 }]);
  const entry = { id: "e1", label: "Visit one", state: "LIVE", version: 2, updatedAt: new Date("2026-12-12T00:00:00Z"), values: { who: "p1", n: 0, on: "2026-12-01", ok: false, kind: "a", tags: ["x", "y"] } };
  assert.equal(odataEntryRows(list, [entry])[0].UpdatedAt, "2026-12-12T00:00:00.000Z");
  const rows = odataAnswerRows(list, [entry], new Map([["p1", "Alpha School"]]));
  const by = (k, i = 0) => rows.find((r) => r.QuestionKey === k && r.Position === i);
  assert.equal(by("who").Text, "Alpha School"); assert.equal(by("who").LinkedEntryId, "p1");
  assert.equal(by("n").Number, 0, "a real 0 is a 0");
  assert.equal(by("on").Date, "2026-12-01"); assert.equal(by("ok").YesNo, false);
  assert.equal(by("kind").Text, "Alpha kind"); assert.deepEqual([by("tags", 0).Text, by("tags", 1).Text], ["Ex", "Why"]);
  assert.equal(rows.some((r) => r.QuestionKey === "note" || r.QuestionKey === "h"), false, "an unanswered question and a heading have no row");
  assert.ok(["Lists", "ListEntries", "ListAnswers"].every((n) => ODATA_SETS[n].scope === "lists:read" && !ODATA_SETS[n].perProject));
  assert.match(metadataXml(), /<EntitySet Name="ListAnswers" EntityType="DonorDesk\.ListAnswer"\/>/);
});

test("a form's accepted records become entries; photos and places are left out and said so; waiting records stay", async () => {
  const { planFormConvergence } = await import("../dist/index.js");
  const form = { name: "Water points", subject: "FACILITY", hasScore: true, definition: { fields: [
    { key: "name", label: "Name", type: "TEXT", required: true }, { key: "photo", label: "Photo", type: "FILE" }, { key: "where", label: "Where", type: "PLACE" },
    { key: "working", label: "Working", type: "YES_NO" }, { key: "why", label: "Why not", type: "TEXT", relevantWhen: { field: "photo", op: "FILLED" } } ] } };
  const plan = planFormConvergence(form, [
    { id: "r1", status: "ACCEPTED", answers: { name: "Well 1", photo: "f1", working: "yes" } },
    { id: "r2", status: "PENDING", answers: { name: "Well 2" } }, { id: "r3", status: "REJECTED", answers: { name: "Well 3" } }]);
  assert.deepEqual(plan.design.fields.map((f) => f.key), ["name", "working", "why"]);
  assert.equal(plan.design.fields[2].relevantWhen, undefined, "a condition on a question that is not brought over is dropped, not left to hide the question");
  assert.deepEqual(plan.leftOutQuestions.map((q) => q.key), ["photo", "where"]);
  assert.deepEqual(plan.entries, [{ entryId: "r1", values: { name: "Well 1", working: "yes" } }]);
  assert.equal(plan.notAccepted, 2);
  assert.equal(plan.notCarried.length, 2);
  assert.deepEqual(plan.design.displayFields, ["name"]);
});
