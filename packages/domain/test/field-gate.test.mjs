import test from "node:test";
import assert from "node:assert/strict";
import { fieldGate, redactAnswers, dropUneditable, fieldAccessProblems, fieldRuleSentence, calculatedInputs, OPEN_FIELD_GATE } from "../dist/index.js";

const fields = [
  { key: "name", label: "Name", type: "TEXT" },
  { key: "allergies", label: "Allergies", type: "TEXT" },
  { key: "notes", label: "Clinical notes", type: "TEXT" },
  { key: "weight", label: "Weight", type: "NUMBER" },
  { key: "bmi", label: "Risk", type: "CALCULATED", formula: "weight / 2" },
  { key: "risk2", label: "Risk 2", type: "CALCULATED", formula: "bmi + 1" },
];
const clerk = { role: "FIELD_OFFICER", unrestricted: false };
const admin = { role: "ADMIN", unrestricted: true };
const rule = (over) => ({ id: "r1", roles: ["FIELD_OFFICER"], op: "VIEW", mode: "ALL_EXCEPT", fields: ["allergies", "notes"], ...over });

test("no rule = everything is allowed and the gate is the shared open gate", () => {
  assert.equal(fieldGate(undefined, clerk, fields), OPEN_FIELD_GATE);
  assert.equal(fieldGate([], clerk, fields), OPEN_FIELD_GATE);
});

test("an administrator is never held to a rule", () => {
  assert.equal(fieldGate([rule()], admin, fields), OPEN_FIELD_GATE);
});

test("view: hidden questions are absent, not blank, and a rule for another role changes nothing", () => {
  const g = fieldGate([rule()], clerk, fields);
  assert.equal(g.visible("notes"), false);
  assert.equal(g.visible("name"), true);
  const out = redactAnswers({ name: "A", notes: "secret", weight: 0 }, g);
  assert.deepEqual(out, { name: "A", weight: 0 });
  assert.ok(!("notes" in out));
  assert.equal(fieldGate([rule({ roles: ["VIEWER"] })], clerk, fields).hidden.size, 0);
});

test("a calculated question built from a hidden one is hidden too, through other calculated questions", () => {
  const g = fieldGate([rule({ fields: ["weight"] })], clerk, fields);
  assert.deepEqual([...g.hidden].sort(), ["bmi", "risk2", "weight"]);
  assert.deepEqual(calculatedInputs(fields[4]), ["weight"]);
});

test("edit: the rest stay visible but read-only; hidden ones are not editable either; several rules for one role add up", () => {
  const g = fieldGate([rule({ op: "EDIT", mode: "ONLY", fields: ["notes"] })], clerk, fields);
  assert.equal(g.visible("name"), true);
  assert.equal(g.editable("name"), false);
  assert.equal(g.editable("notes"), true);
  const both = fieldGate([rule({ op: "EDIT", mode: "ONLY", fields: ["notes"] }), rule({ id: "r2", op: "EDIT", mode: "ONLY", fields: ["name"] })], clerk, fields);
  assert.equal(both.editable("name") && both.editable("notes"), true);
});

test("adding: answers to questions the person may not change are dropped and named", () => {
  const g = fieldGate([rule({ op: "EDIT", mode: "ONLY", fields: ["notes"] })], clerk, fields);
  const { answers, ignored } = dropUneditable({ name: "A", notes: "ok" }, g);
  assert.deepEqual(answers, { notes: "ok" });
  assert.deepEqual(ignored, ["name"]);
});

test("a rule that would make the form unfillable is refused unless the question has a starting answer", () => {
  const req = fields.map((f) => (f.key === "notes" ? { ...f, required: true } : f));
  assert.match(fieldAccessProblems([rule()], req)[0], /Clinical notes: give it a starting answer/);
  assert.deepEqual(fieldAccessProblems([rule()], req.map((f) => (f.key === "notes" ? { ...f, defaultValue: "none" } : f))), []);
});

test("rules naming an unknown question, an empty ONLY list or a repeated id are refused", () => {
  assert.match(fieldAccessProblems([rule({ fields: ["nope"] })], fields)[0], /not on the form/);
  assert.match(fieldAccessProblems([rule({ mode: "ONLY", fields: [] })], fields)[0], /at least one question/);
  assert.match(fieldAccessProblems([rule(), rule()], fields)[0], /share an id/);
});

test("the rule reads as a sentence", () => {
  assert.equal(fieldRuleSentence(rule(), { allergies: "Allergies", notes: "Clinical notes" }), "field officer may see every question except: Allergies, Clinical notes");
  assert.equal(fieldRuleSentence(rule({ roles: [], op: "EDIT", mode: "ONLY", fields: ["notes"] }), { notes: "Clinical notes" }), "Everyone may change only: Clinical notes");
});

import { canAct, readClauses, parameterAnswers, accessRuleSentence, accessRuleProblems, checkParameter, peopleWithoutValue } from "../dist/index.js";

const partnerRule = { id: "p", roles: ["PARTNER"], kind: "FIELD_IS_MY_PARAMETER", ops: ["SEE"], field: "partner", parameter: "partner" };
const actor = (parameters) => ({ userId: "u1", role: "PARTNER", unrestricted: false, needsGrant: false, ...(parameters ? { parameters } : {}) });

test("parameters: a person sees only the records whose answer is their own value; one value serves every rule", () => {
  const mine = { createdById: "x", values: { partner: "care" } };
  const other = { createdById: "x", values: { partner: "irc" } };
  assert.equal(canAct([partnerRule], actor({ partner: "care" }), "SEE", mine), true);
  assert.equal(canAct([partnerRule], actor({ partner: "care" }), "SEE", other), false);
  assert.deepEqual(readClauses([partnerRule], actor({ partner: "care" })), [{ field: "partner", equals: "care" }]);
});

test("parameters: a person with no value for the parameter gets nothing, never everything", () => {
  const mine = { createdById: "x", values: { partner: "" } };
  assert.equal(canAct([partnerRule], actor(), "SEE", mine), false);
  assert.equal(canAct([partnerRule], actor({ partner: "" }), "SEE", mine), false);
  assert.deepEqual(readClauses([partnerRule], actor()), []);
});

test("parameters: adding fixes the answer to the person's own value, only for a role the rule names", () => {
  assert.deepEqual(parameterAnswers([partnerRule], actor({ partner: "care" })), { partner: "care" });
  assert.deepEqual(parameterAnswers([partnerRule], { ...actor({ partner: "care" }), role: "PROJECT_MANAGER" }), {});
  assert.deepEqual(parameterAnswers([partnerRule], { ...actor({ partner: "care" }), unrestricted: true }), {});
  assert.deepEqual(parameterAnswers([partnerRule], actor()), {});
});

test("parameters: the rule reads as a sentence and is checked when saved", () => {
  assert.equal(accessRuleSentence(partnerRule, { partner: "Partner" }), "outside partners may see the entries where Partner is their own partner");
  assert.equal(accessRuleProblems(partnerRule, new Set(["partner"])).length, 0);
  assert.match(accessRuleProblems({ ...partnerRule, parameter: "Bad Key" }, new Set(["partner"]))[0], /person value/);
  assert.match(accessRuleProblems({ ...partnerRule, field: "nope" }, new Set(["partner"]))[0], /question/);
});

test("parameter values: key and value are checked; a person carries a limited number; blanks are listed", () => {
  assert.equal(checkParameter("partner", "Care", []), null);
  assert.equal(checkParameter("Partner", "Care", []).field, "key");
  assert.equal(checkParameter("partner", "  ", []).field, "value");
  assert.equal(checkParameter("partner", "x".repeat(101), []).field, "value");
  assert.equal(checkParameter("k11", "v", Array.from({ length: 10 }, (_, i) => `k${i}`)).field, "count");
  assert.equal(checkParameter("k1", "v", Array.from({ length: 10 }, (_, i) => `k${i}`)), null, "changing an existing value is not a new one");
  assert.deepEqual(peopleWithoutValue("partner", [{ userId: "a", parameters: { partner: "x" } }, { userId: "b", parameters: {} }]), ["b"]);
});

import { planFormMerge, mergedNote, mergedIntoOf } from "../dist/index.js";

test("merge plan: gaps fill from other records, disagreements stay as the primary had them until chosen, a choice replaces", () => {
  const primary = { id: "a", answers: { name: "Amina", phone: "", age: 30 } };
  const other = { id: "b", answers: { name: "Amina K", phone: "0300", age: 30 } };
  const plan = planFormMerge(primary, [other]);
  assert.deepEqual(plan.values, { name: "Amina", phone: "0300", age: 30 });
  assert.deepEqual(plan.filled, ["phone"]);
  assert.deepEqual(plan.unresolved, ["name"]);
  const chosen = planFormMerge(primary, [other], { name: "b" });
  assert.equal(chosen.values.name, "Amina K");
  assert.deepEqual(chosen.replaced, ["name"]);
  assert.deepEqual(chosen.unresolved, []);
  assert.equal(planFormMerge(primary, [other], { name: "a" }).values.name, "Amina", "choosing the primary's own answer keeps it");
});

test("merge plan: a blank answer never wins over a real one, and a note names the primary", () => {
  const plan = planFormMerge({ id: "a", answers: { x: 5 } }, [{ id: "b", answers: { x: "" } }], { x: "b" });
  assert.equal(plan.values.x, 5);
  assert.equal(mergedIntoOf(mergedNote("rec-1")), "rec-1");
  assert.equal(mergedIntoOf("Looks wrong"), null);
  assert.equal(mergedIntoOf(undefined), null);
});
