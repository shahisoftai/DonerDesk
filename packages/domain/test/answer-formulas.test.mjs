import test from "node:test";
import assert from "node:assert/strict";
import { parseAnswerFormula, evaluateAnswerFormula, validateSubmission, validateFormDefinition, ANSWER_FUNCTION_DEFS, MAX_FORMULA_CHARS, resolvePath } from "../dist/index.js";

const run = (text, answers = {}) => {
  const p = parseAnswerFormula(text);
  assert.ok(p.ok, p.ok ? "" : p.reason);
  return evaluateAnswerFormula(p.ast, { read: (path) => resolvePath(answers, path).map((n) => n.value) });
};
const bad = (text) => { const p = parseAnswerFormula(text); assert.equal(p.ok, false, text); return p.reason; };

test("arithmetic: a missing input gives a missing answer, never 0; division by zero is missing", () => {
  assert.equal(run("a + b * 2", { a: 1, b: 3 }), 7);
  assert.equal(run("a + b", { a: 1 }), null, "b is missing");
  assert.equal(run("a + b", { a: 1, b: "" }), null, "a blank is missing");
  assert.equal(run("a / b", { a: 4, b: 0 }), null);
  assert.equal(run("-a", { a: "3" }), -3, "a number written as text is read");
  assert.equal(run("a + b", { a: "x", b: 1 }), null);
});

test("aggregates over answers and tables: missing ones are left out; nothing left is missing, never 0; a real 0 stays 0", () => {
  const wards = [{ beds: 10 }, { beds: "" }, { beds: 5 }];
  assert.equal(run("SUM(wards.*.beds)", { wards }), 15);
  assert.equal(run("AVERAGE(wards.*.beds)", { wards }), 7.5);
  assert.equal(run("COUNT(wards.*.beds)", { wards }), 2);
  assert.equal(run("MAX(wards.*.beds)", { wards }), 10);
  assert.equal(run("SUM(wards.*.beds)", { wards: [{ beds: "" }] }), null);
  assert.equal(run("SUM(x)", { x: 0 }), 0);
  assert.equal(run("COUNTDISTINCT(a, b, c)", { a: "Yes", b: " yes ", c: "No" }), 2);
});

test("logic is three-valued: unknown stays unknown unless the other side settles it", () => {
  assert.equal(run("a > 1 && b > 1", { a: 5 }), null);
  assert.equal(run("a > 1 && b > 1", { a: 0 }), false);
  assert.equal(run("a > 1 || b > 1", { a: 5 }), true);
  assert.equal(run("a > 1 || b > 1", { a: 0 }), null);
  assert.equal(run("!(a > 1)", { a: 0 }), true);
  assert.equal(run("!(a > 1)", {}), null);
  assert.equal(run("IF(a > 1, \"big\", \"small\")", { a: 3 }), "big");
  assert.equal(run("IF(a > 1, \"big\", \"small\")", { a: 0 }), "small");
  assert.equal(run("IF(a > 1, \"big\", \"small\")", {}), null, "an unknown condition takes neither branch");
  assert.equal(run("IF(a > 1, 1)", { a: 0 }), null);
});

test("blank tests and fallbacks: ISBLANK answers yes or no, COALESCE takes the first real value", () => {
  assert.equal(run("ISBLANK(a)", {}), true);
  assert.equal(run("ISBLANK(a)", { a: "  " }), true);
  assert.equal(run("ISBLANK(a)", { a: 0 }), false);
  assert.equal(run("COALESCE(a, b, 7)", { b: "" }), 7);
  assert.equal(run("COALESCE(a, b)", {}), null);
});

test("comparisons: numbers compare as numbers, words ignore case and spacing, a missing side is unknown", () => {
  assert.equal(run("a == 5", { a: "5" }), true);
  assert.equal(run("s == \"Yes\"", { s: " yes " }), true);
  assert.equal(run("s != \"No\"", { s: "yes" }), true);
  assert.equal(run("10 > 9"), true);
  assert.equal(run("a == 5", {}), null);
});

test("text functions: missing in, missing out; joins skip blanks", () => {
  assert.equal(run("CONCAT(a, \"-\", b)", { a: "KP", b: 7 }), "KP-7");
  assert.equal(run("CONCAT(a, b)", {}), null);
  assert.equal(run("TEXTJOIN(\", \", a, b, c)", { a: "x", b: "", c: "z" }), "x, z");
  assert.equal(run("LEFT(a, 2)", { a: "Mardan" }), "Ma");
  assert.equal(run("RIGHT(a, 3)", { a: "Mardan" }), "dan");
  assert.equal(run("MID(a, 2, 3)", { a: "Mardan" }), "ard");
  assert.equal(run("UPPER(TRIM(a))", { a: "  dir  lower " }), "DIR LOWER");
  assert.equal(run("LEN(a)", {}), null);
  assert.equal(run("VALUE(a) + 1", { a: "4" }), 5);
});

test("days: real days only; an impossible one is missing", () => {
  assert.equal(run("YEAR(d)", { d: "2026-03-15" }), 2026);
  assert.equal(run("DAYS(b, a)", { a: "2026-03-01", b: "2026-03-15" }), 14);
  assert.equal(run("ADDDATE(d, 30)", { d: "2026-01-31" }), "2026-03-02");
  assert.equal(run("DATE(2026, 2, 30)"), null);
  assert.equal(run("YEAR(d)", { d: "March" }), null);
});

test("lists: MAP works through a table once; a loop variable is one value", () => {
  const members = [{ age: 4 }, { age: 40 }, { age: "" }];
  assert.deepEqual(run("MAP(members.*.age, a -> a > 18)", { members }), [false, true, null]);
  assert.equal(run("COUNT(MAP(members.*.age, a -> IF(a > 18, 1)))", { members }), 1);
  assert.equal(run("SUM(MAP(members.*.age, a -> a * 2))", { members }), 88);
  assert.equal(run("MAP(5, a -> a)"), null, "not a list");
});

test("the parser says what is wrong in plain words and refuses unsafe or oversized formulas", () => {
  assert.match(bad("a +"), /ends too soon/);
  assert.match(bad("SUM(a"), /not closed/);
  assert.match(bad("FOO(1)"), /not a function/);
  assert.match(bad("IF(1)"), /IF takes 2 to 3/);
  assert.match(bad("a @ b"), /not part of the formula language/);
  assert.match(bad("\"open"), /not closed/);
  assert.match(bad("a ->"), /only be used inside MAP/);
  assert.match(bad("x".repeat(MAX_FORMULA_CHARS + 1)), /at most 1024/);
  assert.match(bad("(".repeat(60) + "1" + ")".repeat(60)), /nested too deeply/);
  assert.ok(Object.keys(ANSWER_FUNCTION_DEFS).length >= 30);
  assert.deepEqual(parseAnswerFormula("a + MAP(rows.*.x, v -> v + b)").refs.sort(), ["a", "b", "rows"], "a loop variable is not a question");
});

test("a formula that would run away stops and answers missing", () => {
  const big = Array.from({ length: 4000 }, (_, i) => ({ v: i }));
  assert.equal(run("SUM(MAP(MAP(MAP(rows.*.v, a -> a + 1), a -> a + 1), a -> a + 1))", { rows: big }), null, "over the step budget: missing, never a partial sum");
  assert.equal(run("CONCAT(a, a)", { a: "x".repeat(1500) }), null, "an answer far too long is missing");
});

const f = (fields) => ({ fields });

test("rules as formulas: shown when, required when, accepted when; an unknown formula never blocks or invents a failure", () => {
  const form = f([
    { key: "kids", label: "Children", type: "NUMBER" },
    { key: "why", label: "Why none", type: "TEXT", relevantFormula: "kids == 0", requiredFormula: "kids == 0" },
    { key: "age", label: "Age", type: "NUMBER", validFormula: { formula: "age < 120", message: "Check the age: it should be under 120." } },
  ]);
  assert.deepEqual(validateFormDefinition(form), []);
  assert.deepEqual(validateSubmission(form, { kids: 3, age: 30 }).problems, []);
  assert.deepEqual(validateSubmission(form, { kids: 3, why: "x", age: 30 }).ignored, ["why"], "not shown when kids is not 0");
  assert.equal(validateSubmission(form, { kids: 0, age: 30 }).problems[0].code, "REQUIRED");
  assert.deepEqual(validateSubmission(form, { kids: 0, why: "none", age: 30 }).problems, []);
  assert.equal(validateSubmission(form, { age: 30 }).problems.length, 0, "kids is missing: the question is asked, not required");
  const refused = validateSubmission(form, { kids: 3, age: 150 });
  assert.equal(refused.problems[0].message, "Check the age: it should be under 120.");
  assert.equal(refused.problems[0].code, "CONSTRAINT");
  assert.deepEqual(validateSubmission(f([{ key: "age", label: "Age", type: "NUMBER", validFormula: { formula: "age < other", message: "x" } }]), { age: 150 }).problems.length, 0, "unknown is not a failure");
});

test("formula rules are checked when the form is designed", () => {
  const msgs = (fields) => validateFormDefinition(f(fields)).map((p) => p.message).join(" | ");
  assert.match(msgs([{ key: "a", label: "A", type: "TEXT", relevantFormula: "b == 1" }]), /"b" must be an earlier question/);
  assert.match(msgs([{ key: "b", label: "B", type: "NUMBER" }, { key: "a", label: "A", type: "TEXT", relevantFormula: "b ==" }]), /ends too soon/);
  assert.match(msgs([{ key: "a", label: "A", type: "NUMBER", validFormula: { formula: "a > 0", message: "" } }]), /short sentence/);
  assert.match(msgs([{ key: "a", label: "A", type: "NUMBER", requiredFormula: "a > 0" }]), /earlier question/, "a question cannot depend on itself");
});

test("calculated questions use the wider language when plain arithmetic is not enough, and keep only figures", () => {
  const form = f([
    { key: "a", label: "A", type: "NUMBER" }, { key: "b", label: "B", type: "NUMBER" },
    { key: "share", label: "Share", type: "CALCULATED", formula: "IF(b > 0, a / b * 100, 0)", decimals: 1 },
    { key: "label", label: "Label", type: "CALCULATED", formula: "CONCAT(a, \" of \", b)" },
    { key: "plain", label: "Plain", type: "CALCULATED", formula: "a + b" },
  ]);
  assert.deepEqual(validateFormDefinition(form), []);
  const r = validateSubmission(form, { a: 3, b: 4 });
  assert.equal(r.values.share, 75);
  assert.equal("label" in r.values, false, "a text result is not a figure: missing");
  assert.equal(r.values.plain, 7);
  assert.equal(validateSubmission(form, { a: 3 }).values.share, undefined, "b is missing: the condition is unknown: missing, never 0");
});
