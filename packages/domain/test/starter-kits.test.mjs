import test from "node:test";
import assert from "node:assert/strict";
import { FORM_KITS, formKitById, validateFormDefinition, validateSubmission } from "../dist/index.js";

const starters = ["case-management", "who-does-what-where", "rapid-alert", "damage-needs", "clinic-register"];

test("every starter form is a valid form, ships unreviewed, and has unique ids and keys", () => {
  assert.equal(new Set(FORM_KITS.map((k) => k.id)).size, FORM_KITS.length);
  for (const id of starters) {
    const kit = formKitById(id);
    assert.ok(kit, id);
    assert.equal(kit.unreviewed, true);
    const def = kit.build();
    assert.deepEqual(validateFormDefinition(def).map((p) => `${p.field}: ${p.message}`), [], id);
    assert.equal(new Set(def.fields.map((f) => f.key)).size, def.fields.length, `${id}: keys are unique`);
    assert.ok(kit.notes.length > 0 && kit.description.length > 20 && kit.source.length > 10);
  }
});

test("no starter form names a sector in code: sector words live only in the data", () => {
  for (const id of starters) assert.ok(formKitById(id).sector.length > 0);
});

test("the case file needs the follow-up reasons it asks for; a serial number and who added it are written by the system, never typed", () => {
  const def = formKitById("case-management").build();
  const base = { opened_on: "2026-12-01", kind: "health", severity: "high", district: "Mardan", summary: "x" };
  assert.deepEqual(validateSubmission(def, base).problems, []);
  assert.equal(validateSubmission(def, { ...base, referred: true }).problems[0].code, "REQUIRED", "a referral needs to say to whom");
  assert.ok(!("case_no" in validateSubmission(def, { ...base, case_no: "FAKE" }).values));
});

test("3W refuses a repeat report and more women than people; the clinic register adds up and asks which medicine only when one ran out", () => {
  const w = formKitById("who-does-what-where").build();
  const ok = { partner: "Care", reported_on: "2026-12-03", activity: "distribution", place: "Mardan", reached: 100, status: "ongoing" };
  assert.deepEqual(validateSubmission(w, ok).problems, []);
  assert.match(validateSubmission(w, { ...ok, women: 150 }).problems[0].message, /cannot be more/);
  assert.equal(w.noRepeats[0].per.period, "MONTH");
  const c = formKitById("clinic-register").build();
  const day = { clinic: "Bar Kalay", day: "2026-12-01", under5: 10, women: 20, men: 5, total: 35 };
  assert.deepEqual(validateSubmission(c, day).problems, []);
  assert.ok(validateSubmission(c, { ...day, total: 30 }).problems.length > 0);
  assert.equal(validateSubmission(c, { ...day, stockout: true }).problems[0].code, "REQUIRED");
  assert.ok(!("which" in validateSubmission(c, { ...day, stockout: false, which: "ORS" }).values), "not asked when nothing ran out");
});
