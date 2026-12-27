import test from "node:test";
import assert from "node:assert/strict";
import { buildFacilityStatusReport, standardFor, compareStaff, compareBeds } from "../dist/index.js";

const rating = { key: "rating", label: "Rating", type: "SELECT", allowNotApplicable: true, options: [{ value: "s3", label: "3 Meets the requirement" }, { value: "s2", label: "2 Minor or moderate gap" }, { value: "s1", label: "1 Major deficiency" }, { value: "s0", label: "0 Absent or not working" }, { value: "not_assessed", label: "Not assessed (say why)" }] };
const cols = [rating, { key: "critical", label: "Critical", type: "YES_NO" }, { key: "remarks", label: "Remarks", type: "TEXT" }];
const yn = (key, label) => ({ key, label, type: "YES_NO" });
const form = {
  fields: [
    { key: "sec_e", label: "Module E: Utilities", type: "SECTION" },
    { key: "e_items", label: "Module E: Utilities", type: "GRID", columns: cols, rows: [{ key: "e_01", label: "E-01 Electricity: grid and backup" }, { key: "e_02", label: "E-02 Water: supply" }, { key: "e_03", label: "E-03 Waste: disposal" }, { key: "e_04", label: "E-04 Ramps: access" }] },
    { key: "f_establishment", label: "Establishment", type: "REPEAT", fields: [{ key: "cadre", label: "Cadre", type: "TEXT" }, { key: "sanctioned", label: "S", type: "NUMBER" }, { key: "filled", label: "F", type: "NUMBER" }, { key: "present", label: "P", type: "NUMBER" }] },
    { key: "svc_v", label: "Module V: Emergency And Inpatient Care. Is the service mandated or provided here?", type: "SELECT", options: [{ value: "provided", label: "Mandated and provided" }, { value: "not_provided", label: "Mandated, not provided" }] },
    { key: "svc_v_gap", label: "Why", type: "TEXT" },
    { key: "v_wards", label: "Wards", type: "REPEAT", fields: [{ key: "name", label: "Ward", type: "TEXT" }, { key: "functional", label: "Functional", type: "NUMBER" }, { key: "sanctioned", label: "Sanctioned", type: "NUMBER" }] },
    { key: "g_equipment", label: "Equipment", type: "REPEAT", fields: [{ key: "name", label: "Item", type: "TEXT" }, { key: "required", label: "R", type: "NUMBER" }, { key: "available", label: "A", type: "NUMBER" }, { key: "functional", label: "F", type: "NUMBER" }, { key: "broken", label: "B", type: "NUMBER" }, { key: "department", label: "D", type: "TEXT" }, { key: "reason", label: "Why", type: "TEXT" }] },
    { key: "h_stock", label: "Stock", type: "REPEAT", fields: [{ key: "name", label: "Medicine", type: "TEXT" }, yn("required", "R"), yn("available", "A"), { key: "strength", label: "S", type: "TEXT" }] },
    { key: "ad_findings", label: "Findings", type: "REPEAT", fields: [{ key: "title", label: "T", type: "TEXT" }, { key: "severity", label: "S", type: "SELECT", options: [{ value: "high", label: "High" }] }, { key: "category", label: "C", type: "SELECT", options: [{ value: "safety", label: "Safety" }] }] },
  ],
};
const answers = {
  e_items: { e_01: { rating: "s0", critical: true, remarks: "No generator" }, e_02: { rating: "s3" }, e_03: { rating: { na: true, reason: "x" } } },
  f_establishment: [{ cadre: "Medical Officer", sanctioned: 16, filled: 10, present: 8 }, { cadre: "Anaesthetist", sanctioned: 2, filled: 0 }, { cadre: "Gatekeeper", sanctioned: 1, filled: 1 }],
  svc_v: "not_provided", svc_v_gap: "No ward staff",
  v_wards: [{ name: "Male medical ward", functional: 5, sanctioned: 8 }, { name: "Labour room", functional: 2 }],
  g_equipment: [{ name: "ECG machine", required: 2, available: 1, functional: 0, broken: 1, department: "OPD", reason: "Burnt out" }, { name: "Stethoscope", required: 4, functional: 4 }],
  h_stock: [{ name: "Oxytocin", required: true, available: false, strength: "10 IU" }, { name: "ORS", required: true, available: true }],
  ad_findings: [{ title: "Roof leaks over the ward", severity: "high", category: "safety" }],
};
const run = (facilityType) => buildFacilityStatusReport({ form, title: "HFA", answers, facility: "Cat-D Hospital X", facilityType });
const all = (doc) => JSON.stringify(doc.sections);

test("category: civil hospital is provisional, RHC has no secondary standard, unknown has none", () => {
  assert.equal(standardFor("CAT_B").category, "B");
  assert.ok(standardFor("CIVIL").provisional);
  assert.equal(standardFor("RHC").kind, "PRIMARY_CARE");
  assert.equal(standardFor(undefined).kind, "NONE");
});

test("report gives status, gaps, needs and never counts a missing item as 0 or a gap", () => {
  const d = run("CAT_D");
  assert.equal(d.sections.length, 6);
  const text = all(d);
  assert.match(text, /No generator/);
  assert.match(text, /Bring up to the requirement: E-01 Electricity/);
  assert.doesNotMatch(text, /Bring up to the requirement: E-03/); // not applicable
  assert.doesNotMatch(text, /Bring up to the requirement: E-02/); // meets
  assert.match(text, /Not assessed or not answered/); // E-04 was not answered
  assert.match(text, /Mandated, not provided/);
  assert.match(text, /Oxytocin/);
  assert.doesNotMatch(text, /"ORS"/);
  assert.match(text, /ECG machine/);
  assert.doesNotMatch(text, /Stethoscope/);
  assert.match(text, /Roof leaks over the ward/);
  const needs = d.sections[4].tables.find((t) => t.title === "Needs, most urgent first").rows;
  assert.equal(needs[0][0], "Critical"); // absent + critical-safety is first
});

test("staff and beds are compared with the category's standard; unrecorded is 'None recorded'", () => {
  const s = compareStaff(answers.f_establishment, "D");
  const mo = s.lines.find((l) => l.cadre === "General cadre medical officers");
  assert.deepEqual([mo.standard, mo.filled, mo.gap], [16, 10, 6]);
  const an = s.lines.find((l) => l.cadre === "Anaesthetist");
  assert.deepEqual([an.standard, an.filled, an.gap], [1, 0, 1]);
  assert.equal(s.lines.find((l) => l.cadre === "Surgeon").recorded, false);
  assert.deepEqual(s.unmatched.map((u) => u.cadre), ["Gatekeeper"]);
  const b = compareBeds(answers.v_wards, "D");
  const med = b.lines.find((x) => x.ward === "Medicine");
  assert.deepEqual([med.standard, med.functional, med.gap], [8, 5, 3]);
  assert.equal(b.lines.find((x) => x.ward === "Labour room").gap, 0);
  assert.equal(b.totalStandard, 42);
  assert.equal(b.totalFunctional, 7);
});

test("a hospital Category A has a bigger standard than D for the same answers", () => {
  const a = compareStaff(answers.f_establishment, "A").lines.find((l) => l.cadre === "General cadre medical officers");
  assert.equal(a.standard, 128);
});

test("RHC and unknown types print that no standard is loaded instead of guessing", () => {
  const text = all(run("RHC"));
  assert.match(text, /primary care standard is not loaded/);
  assert.doesNotMatch(text, /Staff against the Category/);
  assert.match(all(run("CIVIL")), /Provisional/);
});
