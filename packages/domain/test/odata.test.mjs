import test from "node:test";
import assert from "node:assert/strict";
import { ODATA_SETS, ODATA_SET_NAMES, parseODataQuery, odataPage, odataNumber, odataProjectRow, odataIndicatorRows, odataIndicatorValueRows, metadataXml, serviceDocument, DEFAULT_PAGE_SIZE, API_SCOPES } from "../dist/index.js";

const q = (params, set = "IndicatorValues") => parseODataQuery(params, ODATA_SETS[set]);

test("every entity set names a real scope, a key, and unique columns", () => {
  for (const name of ODATA_SET_NAMES) {
    const d = ODATA_SETS[name];
    assert.equal(d.name, name);
    assert.ok(API_SCOPES.includes(d.scope), `${name} scope`);
    assert.ok(d.props.some((p) => p.key), `${name} has a key`);
    assert.equal(new Set(d.props.map((p) => p.name)).size, d.props.length, `${name} columns are unique`);
  }
});

test("the query options we understand are read; the ones we do not are refused by name, never silently ignored", () => {
  const ok = q({ $top: "50", $skip: "10", $count: "true", $select: "IndicatorCode,PeriodValue" });
  assert.ok(ok.ok);
  assert.deepEqual([ok.query.top, ok.query.skip, ok.query.count], [50, 10, true]);
  assert.deepEqual(ok.query.select, ["IndicatorId", "PeriodId", "IndicatorCode", "PeriodValue"], "the key is always sent");
  for (const opt of ["$orderby", "$expand", "$search", "$apply", "$compute"]) {
    const r = q({ [opt]: "x" });
    assert.equal(r.ok, false, opt); assert.equal(r.status, 501); assert.match(r.message, new RegExp("\\" + opt));
  }
  assert.equal(q({ $top: "-1" }).ok, false);
  assert.equal(q({ $top: "999999" }).ok, false);
  assert.equal(q({ $skip: "x" }).ok, false);
  assert.equal(q({ $count: "maybe" }).ok, false);
  assert.match(q({ $select: "Nope" }).message, /no property "Nope"/);
  assert.equal(q({}).ok, true);
});

test("only a project filter is honoured, and only where rows belong to a project", () => {
  const ok = q({ $filter: "ProjectId eq 'abc-123'" });
  assert.ok(ok.ok); assert.equal(ok.query.projectId, "abc-123");
  assert.equal(q({ $filter: "ProjectId eq 'a' or ProjectId eq 'b'" }).ok, false);
  assert.equal(q({ $filter: "PeriodValue gt 5" }).ok, false);
  assert.equal(q({ $filter: "ProjectId eq 'a'" }, "Projects").ok, false, "the project list is not filtered by project");
  assert.equal(q({ $filter: "ProjectId eq ''; drop" }).ok, false);
});

test("paging: skip, top, the default page, a next page and a count", () => {
  const rows = Array.from({ length: 2500 }, (_, i) => ({ id: i }));
  const first = odataPage(rows, { top: null, skip: 0, count: true, select: null, projectId: null });
  assert.equal(first.value.length, DEFAULT_PAGE_SIZE);
  assert.equal(first.count, 2500);
  assert.equal(first.nextSkip, DEFAULT_PAGE_SIZE);
  const last = odataPage(rows, { top: null, skip: 2000, count: false, select: null, projectId: null });
  assert.deepEqual([last.value.length, last.nextSkip, last.count], [500, null, undefined]);
  const small = odataPage(rows, { top: 5, skip: 10, count: false, select: null, projectId: null });
  assert.deepEqual([small.value.length, small.value[0].id, small.nextSkip], [5, 10, null], "an asked-for page is complete; no next link");
  const picked = odataPage([{ a: 1, b: 2, c: 3 }], { top: null, skip: 0, count: false, select: ["a", "c", "zzz"], projectId: null });
  assert.deepEqual(picked.value[0], { a: 1, c: 3, zzz: null });
});

test("a figure that is not recorded is null, never 0, and text that is not a number is not guessed", () => {
  assert.equal(odataNumber(""), null); assert.equal(odataNumber("  "), null); assert.equal(odataNumber(undefined), null); assert.equal(odataNumber(null), null);
  assert.equal(odataNumber("0"), 0, "a real zero stays zero");
  assert.equal(odataNumber("1,200"), 1200); assert.equal(odataNumber("12.5"), 12.5); assert.equal(odataNumber("-3"), -3);
  for (const t of ["12abc", "n/a", "—", "1e3", "5%"]) assert.equal(odataNumber(t), null, t);
  assert.equal(odataNumber(Number.NaN), null);
});

const sheet = {
  periods: [{ id: "p1", label: "Q1", start: "2026-01-01", end: "2026-03-31" }, { id: "p2", label: "Q2", start: "2026-04-01", end: "2026-06-30" }],
  indicators: [{ id: "i1", code: "IND1", name: "Boreholes", level: "OUTPUT", type: "NUMBER", unit: "boreholes", baseline: "2", target: "10", isRate: false }, { id: "i2", code: "IND5", name: "Safe water", level: "OUTCOME", type: "PERCENTAGE", baseline: "50", target: "90", isRate: true, lowerIsBetter: false }],
  cells: [
    { indicatorId: "i1", periodId: "p1", periodValue: "5", cumulativeValue: "5", status: "VERIFIED" },
    { indicatorId: "i1", periodId: "p2", periodValue: "", cumulativeValue: "", status: "DRAFT" },
    { indicatorId: "i2", periodId: "p1", periodValue: "0", cumulativeValue: "0", status: "VERIFIED" },
    { indicatorId: "i2", periodId: "p2", periodValue: "80", cumulativeValue: "80", status: "VERIFIED", notApplicable: true },
    { indicatorId: "gone", periodId: "p1", periodValue: "9", cumulativeValue: "9", status: "VERIFIED" },
  ],
};
test("rows: gaps are null, a real zero is zero, not-applicable is no figure, and orphans are dropped", () => {
  const rows = odataIndicatorValueRows("proj1", sheet);
  assert.equal(rows.length, 4, "a cell of an unknown indicator is left out");
  const get = (i, p) => rows.find((r) => r.IndicatorId === i && r.PeriodId === p);
  assert.deepEqual([get("i1", "p1").PeriodValue, get("i1", "p1").Target, get("i1", "p1").PeriodStart], [5, 10, "2026-01-01"]);
  assert.equal(get("i1", "p2").PeriodValue, null, "nothing entered is null");
  assert.equal(get("i2", "p1").PeriodValue, 0, "a real zero is zero");
  assert.deepEqual([get("i2", "p2").PeriodValue, get("i2", "p2").NotApplicable], [null, true], "not applicable carries no figure");
  assert.ok(rows.every((r) => r.ProjectId === "proj1"));
  const ind = odataIndicatorRows("proj1", sheet);
  assert.deepEqual([ind[0].Baseline, ind[0].Target, ind[1].IsRate], [2, 10, true]);
  assert.deepEqual(odataProjectRow({ id: "p", code: "C", title: "T", donor: "D", country: "K", sector: "S", status: "ACTIVE", startDate: "2026-01-01T00:00:00.000Z", endDate: "bad" }).StartDate, "2026-01-01");
  assert.equal(odataProjectRow({ id: "p", code: "C", title: "T", donor: "D", country: "K", sector: "S", status: "ACTIVE", startDate: "x", endDate: "bad" }).EndDate, null);
});

test("the metadata document and the service document list exactly the entity sets, with keys", () => {
  const xml = metadataXml();
  assert.match(xml, /^<\?xml version="1.0" encoding="utf-8"\?>/);
  assert.match(xml, /<edmx:Edmx Version="4.0"/);
  for (const n of ODATA_SET_NAMES) assert.match(xml, new RegExp(`<EntitySet Name="${n}" EntityType="DonorDesk\\.${ODATA_SETS[n].entity}"/>`), n);
  assert.match(xml, /<Key><PropertyRef Name="IndicatorId"\/><PropertyRef Name="PeriodId"\/><\/Key>/, "a composite key");
  assert.match(xml, /<Property Name="PeriodValue" Type="Edm.Double" Nullable="true"\/>/);
  assert.match(xml, /<Property Name="PeriodStart" Type="Edm.Date" Nullable="true"\/>/);
  assert.equal((xml.match(/<EntityType /g) ?? []).length, ODATA_SET_NAMES.length);
  const doc = serviceDocument("https://x.test/api/v1/odata");
  assert.equal(doc["@odata.context"], "https://x.test/api/v1/odata/$metadata");
  assert.deepEqual(doc.value.map((v) => v.name), ODATA_SET_NAMES);
});

import { odataFormRows, odataFormAnswerRows } from "../dist/index.js";

test("forms feed: a form is one row; answers are one row per answered column; a gap has no row, never 0", () => {
  const form = { id: "f1", projectId: "p1", name: "Visit", columns: [{ id: "kids", label: "Children", kind: "COUNT" }, { id: "day", label: "Day", kind: "DATE" }, { id: "lab", label: "Has lab", kind: "FLAG" }, { id: "dist", label: "District", kind: "TEXT" }] };
  assert.deepEqual(odataFormRows([form]), [{ FormId: "f1", ProjectId: "p1", Name: "Visit", Columns: 4 }]);
  const rows = odataFormAnswerRows(form, [{ kids: 0, day: "2026-12-01", lab: "yes", dist: "Mardan" }, { kids: null, day: "", lab: "no" }]);
  assert.equal(rows.filter((r) => r.Row === 1).length, 4);
  assert.equal(rows.find((r) => r.Row === 1 && r.ColumnId === "kids").Number, 0, "a recorded 0 stays 0");
  assert.equal(rows.find((r) => r.Row === 1 && r.ColumnId === "day").Date, "2026-12-01");
  assert.equal(rows.find((r) => r.Row === 1 && r.ColumnId === "lab").YesNo, true);
  assert.equal(rows.filter((r) => r.Row === 2).map((r) => r.ColumnId).join(), "lab", "nothing answered for the other columns: no rows");
  assert.equal(rows.find((r) => r.Row === 2 && r.ColumnId === "lab").YesNo, false);
  assert.equal(odataFormAnswerRows(form, [{ kids: 3 }], 100)[0].Row, 101, "pages continue the row numbers");
});

test("forms feed: the forms scope exists, is described, and the two sets appear in the service document and metadata", () => {
  assert.ok(API_SCOPES.includes("forms:read"));
  assert.equal(ODATA_SETS.Forms.scope, "forms:read");
  assert.equal(ODATA_SETS.FormAnswers.scope, "forms:read");
  assert.match(metadataXml(), /EntitySet Name="FormAnswers"/);
  assert.ok(serviceDocument("https://x/api/v1/odata").value.some((s) => s.name === "Forms"));
});
