import test from "node:test";
import assert from "node:assert/strict";
import { validateSubmission, validateFormDefinition, collectFileIds, formTakesFiles, parseWeek, formatWeek, weekRange, weeksInYear, parseFortnight, fortnightRange, parseMonth, monthRange, PERIOD_KINDS, serialText, stampedFields, metadataAnswers, listFieldsToCarry } from "../dist/index.js";

const form = (fields) => ({ fields });

test("epi weeks: start on Sunday, week 1 has at least four days in the year, 52 or 53 weeks", () => {
  assert.equal(weekRange(2026, 1).from, "2026-01-04", "1 Jan 2026 is a Thursday: the week of 28 Dec has only three days in 2026, so week 1 starts the next Sunday");
  assert.equal(new Date(weekRange(2026, 1).from).getUTCDay(), 0);
  assert.equal(weekRange(2025, 1).from, "2024-12-29");
  assert.equal(weekRange(2027, 1).from, "2027-01-03", "1 Jan 2027 is a Friday: the partial week belongs to the old year");
  assert.equal(weeksInYear(2026) === 52 || weeksInYear(2026) === 53, true);
  assert.equal(weeksInYear(2020), 53);
  assert.deepEqual(parseWeek("2026w7"), { year: 2026, week: 7 });
  assert.equal(parseWeek("2026W00"), null);
  assert.equal(parseWeek("2026W54"), null);
  assert.equal(formatWeek(2026, 7), "2026W07");
  assert.deepEqual(weekRange(2026, 7), { from: "2026-02-15", to: "2026-02-21" });
});

test("fortnights start on an odd week; a 53-week year ends on week 53 alone; months have their real last day", () => {
  assert.deepEqual(parseFortnight("2026W07-W08"), { year: 2026, week: 7 });
  assert.equal(parseFortnight("2026W08-W09"), null);
  assert.equal(parseFortnight("2026W07-W09"), null);
  assert.deepEqual(fortnightRange(2026, 7), { from: "2026-02-15", to: "2026-02-28" });
  assert.deepEqual(parseFortnight("2020W53-W53"), { year: 2020, week: 53 });
  assert.deepEqual(monthRange(2024, 2), { from: "2024-02-01", to: "2024-02-29" });
  assert.deepEqual(parseMonth("2026-3"), { year: 2026, month: 3 });
  assert.equal(parseMonth("2026-13"), null);
});

test("week, fortnight and month answers are written one way, and a bad one is refused with a sentence", () => {
  const f = form([{ key: "w", label: "Week", type: "WEEK" }, { key: "f", label: "Fortnight", type: "FORTNIGHT" }, { key: "m", label: "Month", type: "MONTH" }]);
  const ok = validateSubmission(f, { w: "2026w7", f: "2026W7-8", m: "2026-3" });
  assert.deepEqual(ok.values, { w: "2026W07", f: "2026W07-W08", m: "2026-03" });
  const bad = validateSubmission(f, { w: "next week", m: "March" });
  assert.equal(bad.problems.length, 2);
  assert.match(bad.problems[0].message, /Week must be a week such as 2026W07/);
  assert.equal(PERIOD_KINDS.MONTH.range("2026-02").to, "2026-02-28");
});

test("serial number and metadata: nothing a client sends is kept; the definition is checked; one serial per form", () => {
  const f = form([{ key: "n", label: "Visit no", type: "SERIAL_NUMBER", serial: { prefix: "VIS-", digits: 4 } }, { key: "by", label: "Added by", type: "METADATA", metadata: "ADDED_BY" }, { key: "x", label: "X", type: "TEXT" }]);
  const r = validateSubmission(f, { n: "HACK", by: "someone", x: "a" });
  assert.deepEqual(r.values, { x: "a" });
  assert.deepEqual(validateFormDefinition(f), []);
  assert.match(validateFormDefinition(form([{ key: "a", label: "A", type: "SERIAL_NUMBER" }, { key: "b", label: "B", type: "SERIAL_NUMBER" }])).map((p) => p.message).join(), /only one serial number/);
  assert.ok(validateFormDefinition(form([{ key: "a", label: "A", type: "SERIAL_NUMBER", serial: { digits: 99 } }])).length > 0);
  assert.ok(validateFormDefinition(form([{ key: "a", label: "A", type: "SERIAL_NUMBER", required: true }])).length > 0);
  assert.ok(validateFormDefinition(form([{ key: "a", label: "A", type: "METADATA" }])).length > 0, "a metadata question must say which fact");
  assert.equal(serialText({ serial: { prefix: "VIS-", digits: 4 } }, 41), "VIS-0041");
  assert.equal(serialText({}, 7), "000007");
});

test("stamped answers: who added it comes from the record, a link has no person, who changed it comes from the review", () => {
  const def = form([{ key: "by", label: "Added by", type: "METADATA", metadata: "ADDED_BY" }, { key: "rv", label: "Reviewed by", type: "METADATA", metadata: "LAST_CHANGED_BY" }]);
  assert.deepEqual(stampedFields(def).metadata.map((f) => f.key), ["by", "rv"]);
  assert.deepEqual(metadataAnswers(def, { source: "USER", submittedById: "u-amina-1" }), { by: "u-amina-1" });
  assert.deepEqual(metadataAnswers(def, { source: "LINK", submittedById: "link:abc" }), {});
  assert.deepEqual(metadataAnswers(def, { source: "USER", submittedById: "u1", reviewedById: "u-mia-02" }, ["LAST_CHANGED_BY"]), { rv: "u-mia-02" });
});

test("audio and signatures are files the form must own; a person question holds an id; a number can carry a unit", () => {
  const f = form([{ key: "clip", label: "Clip", type: "AUDIO" }, { key: "sig", label: "Sig", type: "SIGNATURE" }, { key: "who", label: "Who", type: "USER" }, { key: "kids", label: "Children", type: "NUMBER", unit: "children" }]);
  assert.equal(formTakesFiles(f), true);
  const answers = validateSubmission(f, { clip: "file-0001", sig: "file-0002", who: "user-0001", kids: "4" });
  assert.deepEqual(answers.problems, []);
  assert.deepEqual(collectFileIds(f, answers.values).map((x) => x.id).sort(), ["file-0001", "file-0002"]);
  assert.equal(validateSubmission(f, { clip: "not a file id!" }).problems.length, 1);
  assert.equal(validateSubmission(f, { who: "x" }).problems.length, 1);
  assert.ok(validateFormDefinition(form([{ key: "k", label: "K", type: "NUMBER", unit: "" }])).length > 0);
  assert.equal(formTakesFiles(form([{ key: "a", label: "A", type: "WEEK" }])), false);
});

test("what a phone carries for lists a form chooses from is worked out beside the reference types", () => {
  const forms = [[{ key: "fac", label: "F", type: "REFERENCE", list: "L1", narrowBy: { field: "district", by: "d" } }, { key: "dist", label: "D", type: "LOOKED_UP", lookup: { from: "fac", field: "tehsil" } }]];
  const out = listFieldsToCarry(forms);
  assert.deepEqual([...out.get("L1")].sort(), ["district", "tehsil"]);
});
