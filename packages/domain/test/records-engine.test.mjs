import test from "node:test";
import assert from "node:assert/strict";
import {
  checkListSchema, checkEntry, repeatKeysOf, repeatSentence, linksOf, listsPointedAt, narrowChoices, entryLabel, entryNoun,
  findBannedWords, REPEAT_PERIODS, FIELD_TYPE_DEFS, FORM_FIELD_TYPES,
} from "../dist/index.js";

const facilities = {
  id: "list-fac", name: "Facilities", noun: "facility",
  definition: { fields: [
    { key: "name", label: "Name", type: "TEXT", required: true },
    { key: "district", label: "District", type: "TEXT" },
  ] },
  noRepeats: [{ id: "r1", fields: ["name", "district"] }],
  displayFields: ["name", "district"],
};
const visits = {
  id: "list-visit", name: "Visits", noun: "visit",
  definition: { fields: [
    { key: "facility", label: "Facility", type: "REFERENCE", list: "list-fac", required: true },
    { key: "visited_on", label: "Visited on", type: "DATE", required: true },
    { key: "staff", label: "Staff met", type: "MULTI_REFERENCE", list: "list-staff", maxChoices: 2 },
  ] },
  noRepeats: [{ id: "one-a-month", fields: ["facility"], per: { dateField: "visited_on", period: "MONTH" } }],
};

test("every form field type has a row, including the two list types", () => {
  for (const t of FORM_FIELD_TYPES) assert.ok(FIELD_TYPE_DEFS[t], t);
});

test("a sound list passes; a broken one says why in plain words", () => {
  assert.deepEqual(checkListSchema(facilities), []);
  assert.deepEqual(checkListSchema(visits), []);
  const broken = { ...facilities, name: " ", displayFields: ["nope"], noRepeats: [{ id: "x", fields: ["name"], per: { dateField: "name", period: "MONTH" } }] };
  const messages = checkListSchema(broken).map((p) => p.message);
  assert.ok(messages.some((m) => /needs a name/.test(m)));
  assert.ok(messages.some((m) => /"nope" is not a question/.test(m)));
  assert.ok(messages.some((m) => /needs a date question/.test(m)));
});

test("a choose-from-list question needs its list", () => {
  const bad = { ...visits, definition: { fields: [{ key: "facility", label: "Facility", type: "REFERENCE" }] } };
  assert.ok(checkListSchema(bad).some((p) => /needs a list to choose from/.test(p.message)));
});

test("an entry's links and repeat keys come from its answers", () => {
  const c = checkEntry(visits, { facility: "fac_0000001", visited_on: "2026-03-14", staff: ["stf_0000001", "stf_0000001"] });
  assert.deepEqual(c.problems, []);
  assert.deepEqual(c.values.staff, ["stf_0000001"], "the same entry twice is one");
  assert.deepEqual(c.links.map((l) => `${l.path}>${l.list}:${l.entryId}`), ["facility>list-fac:fac_0000001", "staff>list-staff:stf_0000001"]);
  assert.deepEqual(c.repeatKeys, [{ ruleId: "one-a-month", key: "fac_0000001\u001f2026-03" }]);
});

test("a chosen entry must look like an entry, and several are capped", () => {
  assert.equal(checkEntry(visits, { facility: "x", visited_on: "2026-03-14" }).problems[0].code, "REFERENCE");
  const many = checkEntry(visits, { facility: "fac_0000001", visited_on: "2026-03-14", staff: ["stf_0000001", "stf_0000002", "stf_0000003"] });
  assert.equal(many.problems[0].code, "CHOICES_MAX");
});

test("no repeats folds text, ignores blanks and keys per period", () => {
  const r = [{ id: "r", fields: ["name"] }];
  assert.deepEqual(repeatKeysOf(r, { name: "  Mardan  BHU " }), repeatKeysOf(r, { name: "mardan bhu" }));
  assert.deepEqual(repeatKeysOf(r, { name: "" }), [], "two blanks are not a repeat");
  assert.equal(REPEAT_PERIODS.WEEK.bucket("2026-01-01"), "2026-W01");
  assert.equal(REPEAT_PERIODS.QUARTER.bucket("2026-11-30"), "2026-Q4");
  assert.equal(repeatSentence(visits.noRepeats[0], { facility: "Facility" }, "visit"), "Another visit already has the same Facility in the same month.");
});

test("links are found inside repeating groups, and narrowing filters choices", () => {
  const fields = [{ key: "rows", label: "Rows", type: "REPEAT", fields: [{ key: "who", label: "Who", type: "REFERENCE", list: "people" }] }];
  assert.deepEqual(linksOf(fields, { rows: [{ who: "p_00000001" }, { who: "p_00000002" }] }).map((l) => l.path), ["rows[0].who", "rows[1].who"]);
  assert.deepEqual(listsPointedAt([...fields, ...visits.definition.fields]), ["people", "list-fac", "list-staff"]);
  const entries = [{ id: "a", values: { district: "Mardan" } }, { id: "b", values: { district: "Dir" } }];
  assert.deepEqual(narrowChoices({ narrowBy: { field: "district", by: "d" } }, { d: "Dir" }, entries).map((e) => e.id), ["b"]);
  assert.equal(narrowChoices({ narrowBy: { field: "district", by: "d" } }, {}, entries).length, 2);
});

test("entries are named by their display questions, never by a bare id", () => {
  assert.equal(entryLabel(facilities, { id: "fac_0000001", values: { name: "Mardan BHU", district: "Mardan" } }), "Mardan BHU · Mardan");
  assert.equal(entryLabel(facilities, { id: "fac_00000ab12", values: {} }), "Entry 00ab12");
  assert.equal(entryNoun({}), "entry");
});

test("storage words are caught in interface copy", () => {
  assert.deepEqual(findBannedWords("Choose a facility from the list"), []);
  assert.deepEqual(findBannedWords("Add a subform with a Foreign  key"), ["foreign key", "subform"]);
  assert.deepEqual(findBannedWords("Joined the team"), [], "a word that only starts with a banned word is fine");
});
