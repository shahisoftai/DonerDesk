import test from "node:test";
import assert from "node:assert/strict";
import { configFromTemplate, validateConfig, knownTemplates } from "@donordesk/domain";
import { composeInfographicPages, rasterizePage, contextFor } from "../dist/infographics/composer.js";

const period = (id, label, start, end) => ({ id, label, start, end, reportType: "QUARTERLY", locked: false, reportStatus: "APPROVED" });

const sheet = {
  projectId: "p1",
  financeEnabled: true,
  periods: [period("q1", "Jan – Mar 2026", "2026-01-01", "2026-03-31"), period("q2", "Apr – Jun 2026", "2026-04-01", "2026-06-30")],
  indicators: [
    { id: "i1", code: "#1", name: "Boreholes rehabilitated", level: null, type: "NUMBER", unit: "", baseline: "0", target: "120", isRate: false },
  ],
  cells: [
    { indicatorId: "i1", periodId: "q1", periodValue: "30", cumulativeValue: "30", status: "VERIFIED" },
    { indicatorId: "i1", periodId: "q2", periodValue: "56", cumulativeValue: "86", status: "DRAFT" },
  ],
  finance: [],
};

const data = {
  projectId: "p1",
  project: { title: "Clean Water for Gulu District", projectCode: "UGA-2026-014", donorName: "Example Donor", sector: "WASH", country: "Uganda", start: "2026-01-01", end: "2027-12-31", status: "ACTIVE" },
  periods: sheet.periods,
  periodOrder: ["q1", "q2"],
  indicators: [
    {
      id: "i1", code: "#1", name: "Boreholes rehabilitated", type: "NUMBER", unit: "", baseline: "0", target: "120", isRate: false,
      targetBreakdowns: [
        { dimension: "LOCATION", category: "Gulu", value: "40" },
        { dimension: "LOCATION", category: "Kitgum", value: "30" },
      ],
      location: { kind: "ADDITIVE", rows: [{ key: "gulu", location: "Gulu", value: "34", verified: true, unverified: 0, series: [{ reportingPeriodId: "q2", value: "34", verified: true }] }, { key: "kitgum", location: "Kitgum", value: "21", verified: false, unverified: 1, series: [{ reportingPeriodId: "q2", value: "21", verified: false }] }] },
      targetActual: {
        kind: "WITH_TARGETS",
        rows: [
          { key: "gulu", location: "Gulu", target: "40", actual: "34", gap: "6", percentOfTarget: "85" },
          { key: "kitgum", location: "Kitgum", target: "30", actual: "21", gap: "9", percentOfTarget: "70" },
        ],
      },
      trends: { kind: "OK", periods: ["q1", "q2"], series: [] },
      projectWideValue: null,
    },
  ],
  reach: { overallUnique: 312, registeredTotal: 480, registeredByLocation: [{ key: "gulu", location: "Gulu", unique: 214 }], attendancesByActivityLocation: [{ key: "gulu", location: "Gulu", attendances: 410 }], beneficiariesWithoutLocation: 2, attendancesWithoutLocation: 1 },
  activities: { rows: [{ key: "gulu", location: "Gulu", planned: 18, done: 14, late: 2, cancelled: 1 }], unlocated: 1 },
  finance: { enabled: false, rows: [] },
  provenance: { generatedAt: "2026-10-24T12:00:00.000Z", unverifiedValues: 1, locationTrackedIndicators: 1, projectWideIndicators: 0 },
};

const provenance = {
  source: "project-records",
  periodLabels: ["Jan – Mar 2026", "Apr – Jun 2026"],
  indicatorCodes: ["#1"],
  generatedAt: "2026-10-24T12:00:00.000Z",
  unverifiedCount: 1,
  notYetReportedCount: 0,
};

const input = (config) => ({
  config,
  data,
  sheet,
  provenance,
  mapPoints: [{ name: "Gulu", lat: 2.77, lng: 32.3, worst: "DONE", count: 3 }],
  organizationName: "Org <Test> & Co",
  templateLabel: "Project Overview",
});


test("a dataset table section draws its figures, a gap as 'Not reported' (never 0), and keeps long names whole", async () => {
  const config = configFromTemplate("OVERVIEW");
  config.sections = [{ kind: "DATA_TABLE", span: 12, title: "Module scores by facility type", dataTable: {
    columns: [{ label: "Facility type", numeric: false }, { label: "Score (%): C Governance, Administration And Management Systems", numeric: true }, { label: "Score (%): X Imaging", numeric: true }],
    rows: [["civil_hospital", 87, 86.7], ["thq", 64.7, null]], notes: ["Drawn from 2 rows."], bars: true } }];
  const checked = validateConfig(config, knownTemplates());
  assert.ok(checked.ok, checked.ok ? "" : checked.error.message);
  const pages = await composeInfographicPages(input(checked.value));
  const svg = pages.join("");
  assert.ok(svg.includes("civil_hospital") && svg.includes("87") && svg.includes("86.7"));
  assert.ok(svg.includes("Not reported") || svg.includes("Not yet reported"), "a missing figure says so");
  assert.ok(svg.includes("Drawn from 2 rows."));
  assert.ok(!svg.includes("…"), "nothing is cut");
  const png = await rasterizePage(pages[0]);
  assert.ok(png.length > 1000);
});

test("a data table with too many columns is refused, with a sentence", () => {
  const config = configFromTemplate("OVERVIEW");
  config.sections = [{ kind: "DATA_TABLE", dataTable: { columns: Array.from({ length: 10 }, (_, i) => ({ label: `c${i}`, numeric: true })), rows: [], notes: [] } }];
  const checked = validateConfig(config, knownTemplates());
  assert.equal(checked.ok, false);
});

test("a card goes into a file as one big number; nothing reported says so instead of 0", async () => {
  const mk = (value) => {
    const config = configFromTemplate("OVERVIEW");
    config.sections = [{ kind: "DATA_TABLE", span: 3, dataTable: { columns: [{ label: "Facilities", numeric: true }], rows: [[value]], notes: [], figure: { value, label: "Facilities assessed" } } }];
    const checked = validateConfig(config, knownTemplates());
    assert.ok(checked.ok);
    return composeInfographicPages(input(checked.value));
  };
  const with37 = (await mk(37)).join("");
  assert.ok(with37.includes("37") && with37.includes("Facilities assessed"));
  const none = (await mk(null)).join("");
  assert.ok(none.includes("Not yet reported") && none.includes("Facilities assessed"));
});
