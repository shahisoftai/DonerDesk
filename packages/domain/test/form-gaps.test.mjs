import test from "node:test";
import assert from "node:assert/strict";
import { validateSubmission, validateFormDefinition, formRepeatKeys, formRepeatSentence, checkGps, readXlsForm, xlsRange, formColumns, formRows, qualityFlags, isWeakFix } from "../dist/index.js";

const form = (fields, extra = {}) => ({ fields, ...extra });
const answer = (f, answers) => validateSubmission(f, answers);

test("GPS accuracy: no limit behaves as before; a limit refuses a worse fix, never rounds", () => {
  const plain = form([{ key: "g", label: "Where", type: "GPS" }]);
  assert.deepEqual(answer(plain, { g: { lat: 1, lon: 2 } }).values.g, { lat: 1, lon: 2 });
  const limited = form([{ key: "g", label: "Where", type: "GPS", maxAccuracyM: 15 }]);
  const refused = answer(limited, { g: { lat: 1, lon: 2, accuracyM: 38 } });
  assert.match(refused.problems[0].message, /accurate to 38 m; this question needs 15 m or better/);
  assert.equal(answer(limited, { g: { lat: 1, lon: 2, accuracyM: 15 } }).values.g.accuracyM, 15);
  assert.match(answer(limited, { g: { lat: 1, lon: 2 } }).problems[0].message, /phone's location/);
});

test("GPS: a typed or best-so-far fix is accepted only when the question allows it, and is kept as such", () => {
  const f = form([{ key: "g", label: "Where", type: "GPS", maxAccuracyM: 15, allowTyped: true }]);
  assert.equal(answer(f, { g: { lat: 1, lon: 2 } }).values.g.source, "TYPED");
  const best = answer(f, { g: { lat: 1, lon: 2, accuracyM: 40, source: "BEST_SO_FAR" } }).values.g;
  assert.deepEqual([best.accuracyM, best.source], [40, "BEST_SO_FAR"]);
  assert.equal(answer(f, { g: { lat: 1, lon: 2, accuracyM: 40 } }).problems.length, 1);
  assert.equal(checkGps({ lat: 95, lon: 0 }, {}).ok, false);
  assert.equal(isWeakFix({ source: "TYPED" }), true);
  assert.equal(isWeakFix({ source: "DEVICE" }), false);
  assert.ok(validateFormDefinition(form([{ key: "g", label: "G", type: "GPS", allowTyped: true }])).some((p) => /accuracy limit/.test(p.message)));
});

test("a weak fix is listed in the visit's quality flags", () => {
  const flags = qualityFlags({ submittedAt: new Date(), answered: 10, asked: 10, sameFacilityInPeriod: false, weakFix: true });
  assert.ok(flags.some((x) => x.code === "WEAK_FIX"));
  assert.equal(qualityFlags({ submittedAt: new Date(), answered: 10, asked: 10, sameFacilityInPeriod: false }).some((x) => x.code === "WEAK_FIX"), false);
});

test("BARCODE is a checked text answer", () => {
  const f = form([{ key: "b", label: "Tag", type: "BARCODE", mask: "LL-000" }]);
  assert.equal(answer(f, { b: "AB-123" }).values.b, "AB-123");
  assert.match(answer(f, { b: "zzz" }).problems[0].message, /must look like/);
});

test("LOOKED_UP: anything sent is ignored, the definition must name an earlier choose-from-a-list question", () => {
  const fields = [
    { key: "facility", label: "Facility", type: "REFERENCE", list: "list-1" },
    { key: "district", label: "District", type: "LOOKED_UP", lookup: { from: "facility", field: "district" } },
  ];
  assert.equal(validateFormDefinition(form(fields)).length, 0);
  const sent = answer(form(fields), { facility: "entry-0001", district: "Hacked" });
  assert.equal(sent.problems.length, 0);
  assert.equal("district" in sent.values, false);
  assert.ok(validateFormDefinition(form([{ key: "t", label: "T", type: "TEXT" }, { key: "d", label: "D", type: "LOOKED_UP", lookup: { from: "t", field: "x" } }])).length > 0);
  assert.ok(validateFormDefinition(form([{ key: "d", label: "D", type: "LOOKED_UP" }])).length > 0);
});

test("a looked-up snapshot is read through its value by a dataset, and never as an object", () => {
  const def = form([{ key: "facility", label: "Facility", type: "REFERENCE", list: "l" }, { key: "district", label: "District", type: "LOOKED_UP", lookup: { from: "facility", field: "d" } }]);
  const cols = formColumns(def);
  const rows = formRows([{ answers: { facility: "entry-0001", district: { value: "Mardan", entryId: "entry-0001", version: 3 } }, submittedOn: "2026-12-01" }], cols);
  assert.equal(rows[0].values.district, "Mardan");
});

test("form no-repeats: folded keys, blanks claim nothing, not-applicable claims nothing, the sentence names the rule", () => {
  const def = form([{ key: "fac", label: "Facility", type: "TEXT" }, { key: "day", label: "Day", type: "DATE" }],
    { noRepeats: [{ id: "once", fields: ["fac"], per: { dateField: "day", period: "MONTH" } }] });
  const a = formRepeatKeys(def, { fac: "Mardan BHU ", day: "2026-12-03" });
  const b = formRepeatKeys(def, { fac: "mardan bhu", day: "2026-12-28" });
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, formRepeatKeys(def, { fac: "mardan bhu", day: "2027-01-02" }));
  assert.deepEqual(formRepeatKeys(def, { fac: "", day: "2026-12-03" }), []);
  assert.deepEqual(formRepeatKeys(def, { fac: { na: true }, day: "2026-12-03" }), []);
  assert.equal(formRepeatSentence(def, "once"), "Another record already has the same Facility in the same month.");
  assert.ok(validateFormDefinition({ ...def, noRepeats: [{ id: "x", fields: ["nope"] }] }).length > 0);
});

test("XLSForm: groups, notes, geopoint, barcode, ranges, relevant, long lists, and what cannot be read is listed with its row", () => {
  const survey = [
    { type: "begin_group", name: "g1", label: "Visit" },
    { type: "text", name: "name", label: "Name", required: "yes" },
    { type: "integer", name: "age", label: "Age", constraint: ". >= 0 and . <= 120" },
    { type: "geopoint", name: "gps", label: "Position" },
    { type: "barcode", name: "tag", label: "Tag" },
    { type: "select_one yn", name: "sick", label: "Sick?" },
    { type: "text", name: "what", label: "What", relevant: "${sick} = 'yes'" },
    { type: "select_one big", name: "dist", label: "District" },
    { type: "select_one_from_file x.csv", name: "f", label: "File list" },
    { type: "calculate", name: "c", label: "C", calculation: "pulldata('a','b','c','d')" },
    { type: "note", name: "n", label: "Thanks" },
    { type: "end_group" },
  ];
  const choices = [{ list_name: "yn", name: "yes", label: "Yes" }, { list_name: "yn", name: "no", label: "No" }, ...Array.from({ length: 40 }, (_, i) => ({ list_name: "big", name: `d${i}`, label: `D${i}` }))];
  const p = readXlsForm(survey, choices);
  const by = Object.fromEntries(p.fields.map((f) => [f.key, f]));
  assert.equal(p.fields[0].type, "SECTION");
  assert.equal(by.age.max, 120);
  assert.equal(by.gps.type, "GPS"); assert.equal(by.tag.type, "BARCODE"); assert.equal(by.name.required, true);
  assert.deepEqual(by.what.relevantWhen, { field: "sick", op: "EQ", value: "yes" });
  assert.equal(p.suggestions.length, 1);
  assert.equal(p.skipped.length, 2);
  assert.ok(p.skipped.every((s) => s.row > 0 && s.text));
  assert.equal(validateFormDefinition({ fields: p.fields }).length, 0);
  assert.deepEqual(xlsRange(". > 3"), { min: 3 });
  assert.equal(xlsRange("regex(., 'x')"), null);
});

test("list lookup columns: the picked entry's answers become columns, the question shows its name, gaps are counted not guessed", async () => {
  const { withLookups, lookupGaps } = await import("../dist/index.js");
  const lists = new Map([["l1", { id: "l1", noun: "facility", fields: [
    { key: "name", label: "Name", type: "TEXT" }, { key: "district", label: "District", type: "SELECT", options: [{ value: "mardan", label: "Mardan" }] },
    { key: "beds", label: "Beds", type: "NUMBER" }, { key: "phone", label: "Phone", type: "TEXT" },
  ] }]]);
  const def = form([{ key: "facility", label: "Facility", type: "REFERENCE", list: "l1" }, { key: "score", label: "Score", type: "NUMBER" }]);
  const cols = formColumns(def, undefined, lists);
  const keys = cols.map((c) => c.key);
  assert.ok(keys.includes("facility") && keys.includes("facility__district") && keys.includes("facility__beds"));
  assert.equal(keys.includes("facility__phone"), false, "free text of the list is never copied");
  assert.equal(keys.includes("facility__name"), false);
  assert.deepEqual(formColumns(def).map((c) => c.key).filter((k) => k.startsWith("facility__")), ["facility__id"], "without the list's shape there are no extra columns");
  const resolve = (l, e) => (e === "entry-0001" ? { label: "Mardan BHU", values: { district: "Mardan", beds: 10, phone: "x" } } : e === "entry-0002" ? "HIDDEN" : "MISSING");
  const recs = [1, 2, 3].map((n) => ({ answers: { facility: `entry-000${n}`, score: n * 10 }, submittedOn: "2026-12-01" }));
  const rows = formRows(recs, cols, undefined, def, resolve);
  assert.equal(rows[0].values.facility, "Mardan BHU");
  assert.equal(rows[0].values.facility__district, "Mardan");
  assert.equal(rows[0].values.facility__beds, 10);
  assert.equal(rows[1].values.facility, null); assert.equal(rows[1].values.facility__district, null);
  assert.equal(rows[2].values.facility__beds, null, "a missing entry is a gap, never 0");
  assert.deepEqual(lookupGaps(recs, def, resolve), { missing: 1, hidden: 1 });
  assert.equal(withLookups({ facility: "entry-0001" }, def, resolve).facility__district, "Mardan");
});

test("a multi-choice list question reads as its names, a reference keeps its id column, and existing repeats are found without changing anything", async () => {
  const { withLookups, findFormRepeats, formColumns } = await import("../dist/index.js");
  const def = form([{ key: "sites", label: "Sites", type: "MULTI_REFERENCE", list: "l1" }, { key: "fac", label: "Facility", type: "REFERENCE", list: "l1" }, { key: "day", label: "Day", type: "DATE" }],
    { noRepeats: [{ id: "once", fields: ["fac"], per: { dateField: "day", period: "MONTH" } }] });
  const resolve = (_l, e) => (e === "entry-0001" ? { label: "A", values: {} } : e === "entry-0002" ? { label: "B", values: {} } : "MISSING");
  const out = withLookups({ sites: ["entry-0001", "entry-0002", "entry-0009"], fac: "entry-0001" }, def, resolve);
  assert.equal(out.sites, "A, B");
  assert.equal(out.fac__id, "entry-0001");
  assert.ok(formColumns(def).some((c) => c.key === "fac__id"));
  const recs = [
    { id: "r1", status: "PENDING", answers: { fac: "entry-0001", day: "2026-12-01" } },
    { id: "r2", status: "ACCEPTED", answers: { fac: "entry-0001", day: "2026-12-20" } },
    { id: "r3", status: "REJECTED", answers: { fac: "entry-0001", day: "2026-12-21" } },
    { id: "r4", status: "PENDING", answers: { fac: "entry-0002", day: "2026-12-02" } },
  ];
  const groups = findFormRepeats(def, recs);
  assert.equal(groups.length, 1);
  assert.deepEqual(groups[0].recordIds, ["r1", "r2"]);
});

test("a dataset column that names a list's entries: unique names match, the rest stay as typed and are counted", async () => {
  const { applyListMatches, matchListValues } = await import("../dist/index.js");
  const entries = [{ id: "e1", label: "Mardan BHU" }, { id: "e2", label: "Swat RHC" }, { id: "e3", label: "Twin" }, { id: "e4", label: "twin" }];
  assert.equal(matchListValues(["  mardan  bhu "], entries).get("  mardan  bhu ").status, "RESOLVED");
  assert.equal(matchListValues(["Twin"], entries).get("Twin").status, "AMBIGUOUS");
  const rows = ["mardan bhu", "Nowhere", "Twin", ""].map((v, i) => ({ fileRow: i + 2, values: { fac: v === "" ? null : v } }));
  const cols = [{ key: "fac", label: "Facility", sourceHeader: "Facility", kind: "TEXT", semantic: "LIST_ENTRY", matchesList: "l1", hideOnShareLinks: true }];
  const out = applyListMatches(rows, cols, new Map([["l1", entries]]));
  assert.deepEqual([rows[0].values.fac, rows[1].values.fac, rows[2].values.fac, rows[3].values.fac], ["Mardan BHU", "Nowhere", "Twin", null]);
  assert.deepEqual([out.matched, out.unmatched, out.ambiguous], [1, 1, 1]);
  assert.equal(out.findings.length, 2);
  assert.equal(applyListMatches(rows, cols, new Map()).findings.length, 0, "a list the person may not use is not matched");
});
