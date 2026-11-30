import test from "node:test";
import assert from "node:assert/strict";
import { checkFacilityAttributes, facilityFieldListProblems, facilityRegistry, facilityRegistryCsv, fieldsFor, parseFacilitySheet, validatePlace, FIELD_KIND_DEFS, FACILITY_FIELD_KINDS } from "../dist/index.js";

const fields = [
  { key: "beds", label: "Beds", kind: "NUMBER" },
  { key: "has_lab", label: "Has a laboratory", kind: "YES_NO", types: ["HOSPITAL"] },
  { key: "status", label: "Status", kind: "CHOICE", options: ["Functional", "Not functional"] },
  { key: "opened_on", label: "Opened on", kind: "DATE" },
];
const types = [{ key: "PHC", label: "Primary health care" }, { key: "HOSPITAL", label: "Hospital" }];
const clinic = { id: "p1", name: "Gulu Clinic", code: "F-1", facility: true, facilityType: "PHC", parentId: "d1" };
const hospital = { id: "p2", name: "Gulu Hospital", code: "F-2", facility: true, facilityType: "HOSPITAL", parentId: "d1", latitude: 1, longitude: 2 };
const places = [{ id: "d1", name: "Gulu District" }, clinic, hospital, { id: "a", name: "Area", facility: false }];

test("every kind has a row", () => { for (const k of FACILITY_FIELD_KINDS) assert.ok(FIELD_KIND_DEFS[k]); });
test("a list is checked: duplicate key, choice without options, unknown type", () => {
  assert.deepEqual(facilityFieldListProblems(fields, types), []);
  assert.ok(facilityFieldListProblems([{ key: "x", label: "X", kind: "CHOICE", options: ["a"] }]).length);
  assert.ok(facilityFieldListProblems([fields[0], fields[0]]).some((p) => /share a key/.test(p)));
  assert.ok(facilityFieldListProblems([{ ...fields[1], types: ["NOPE"] }], types).some((p) => /does not exist/.test(p)));
});
test("fields follow the type", () => {
  assert.deepEqual(fieldsFor("PHC", fields).map((f) => f.key), ["beds", "status", "opened_on"]);
  assert.ok(fieldsFor("HOSPITAL", fields).some((f) => f.key === "has_lab"));
});
test("values are read by kind; ambiguous numbers refused; empty removes; never 0", () => {
  const ok = checkFacilityAttributes(clinic, { beds: "12", status: "functional", opened_on: "2026-03-01" }, fields);
  assert.deepEqual(ok.problems, []); assert.deepEqual(ok.values, { beds: 12, status: "Functional", opened_on: "2026-03-01" });
  assert.ok(checkFacilityAttributes(clinic, { beds: "1,250" }, fields).problems[0].includes("unclear"));
  assert.ok(checkFacilityAttributes(clinic, { opened_on: "2026-02-30" }, fields).problems.length);
  const cleared = checkFacilityAttributes({ ...clinic, attributes: { beds: 5 } }, { beds: "" }, fields);
  assert.equal(cleared.values.beds, undefined);
  assert.ok(checkFacilityAttributes(clinic, { has_lab: "yes" }, fields).problems[0].includes("does not apply"));
  assert.ok(checkFacilityAttributes({ id: "a", name: "A" }, { beds: 1 }, fields).problems[0].includes("facility"));
});
test("a value that no longer applies after a type change is dropped", () => {
  const r = checkFacilityAttributes({ ...clinic, attributes: { has_lab: true, beds: 3 } }, {}, fields);
  assert.deepEqual(r.values, { beds: 3 });
});
test("a place holds details only when it is a facility", () => {
  const base = { id: "z", name: "Z", kind: "POINT", adminLevel: 4, aliases: [], archived: false };
  assert.equal(validatePlace({ ...base, attributes: { beds: 1 } }, []).ok, false);
  assert.equal(validatePlace({ ...base, facility: true, attributes: { beds: 1 } }, []).ok, true);
});
test("registry lists live facilities with completeness and a spreadsheet that round-trips", () => {
  const rows = facilityRegistry([...places.slice(0, 1), { ...clinic, attributes: { beds: 12 } }, hospital], fields, types);
  assert.equal(rows.length, 2); assert.equal(rows[0].path, "Gulu District"); assert.equal(rows[0].filled, 1); assert.equal(rows[0].applicable, 3); assert.equal(rows[1].pinned, true);
  const csv = facilityRegistryCsv(rows, fields);
  assert.ok(csv.startsWith("Code,Name,Where,Type,Beds,"));
  const back = parseFacilitySheet(csv, [...places.slice(0, 1), { ...clinic, attributes: { beds: 12 } }, hospital], fields);
  assert.deepEqual(back.problems, []);
});
test("a sheet matches by code, then unique name; a bad row blocks everything and names its row", () => {
  const good = parseFacilitySheet("Code,Name,Beds,Status\nF-1,,20,Functional\n,Gulu Hospital,50,\n", places, fields);
  assert.deepEqual(good.problems, []); assert.equal(good.updates.length, 2);
  assert.deepEqual(good.updates[1].input, { beds: "50" });
  const bad = parseFacilitySheet("Code,Name,Beds\nF-1,,20\nF-9,,5\n,Gulu Clinic,abc\n", places, fields);
  assert.equal(bad.problems.length, 2); assert.equal(bad.problems[0].row, 3);
  const unknown = parseFacilitySheet("Code,Colour\nF-1,red\n", places, fields);
  assert.ok(unknown.notes[0].includes("Colour"));
  assert.ok(parseFacilitySheet("a,b\n1,2", places, fields).problems[0].message.includes("header"));
});
