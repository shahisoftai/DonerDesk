import { buildAssessmentDocument, sayAnswer, type AssessmentDocument, type DocSection, type DocTable } from "../assessment-document.js";
import type { FormDefinition } from "../form-model.js";
import type { ScoreResult } from "../scoring.js";
import { standardFor } from "./category.js";
import { PRIORITY_RANK, PRIORITY_RULE, priorityOf, readChecklists, type Priority } from "./checklist.js";
import { KP_SECONDARY_SOURCE } from "./kp-secondary-standard.js";
import { fieldsByKey, moduleName, num, plural, rowsOf, text, type Answers } from "./read-answers.js";
import { compareBeds, compareStaff } from "./standard-compare.js";
import { readInventory } from "./inventory.js";

/** One thing the facility needs, with where it came from. Sorted by priority in the report. */
interface Need { area: string; need: string; basis: string; priority: Priority }

export interface StatusReportInput {
  form: FormDefinition;
  title: string;
  answers: Answers;
  facility?: string;
  /** The facility type kept on its place (CAT_B, CAT_C, CAT_D, RHC, CIVIL…): it decides the standard. */
  facilityType?: string;
  visitedOn?: string;
  how?: Readonly<Record<string, string>>;
  score?: ScoreResult;
}

const fmt = (n: number | undefined): string => (n === undefined ? "Not recorded" : String(n));
const table = (title: string, headers: string[], rows: string[][]): DocTable => ({ title, headers, rows });
const section = (title: string, rows: DocSection["rows"], tables: DocTable[], intro?: string): DocSection => ({ title, ...(intro ? { intro } : {}), rows, tables });

/** A section's label-and-answer rows as a two-column table (the file's row layout is narrow for long labels). */
function asTables(s: DocSection, name: string): DocSection {
  if (s.rows.length === 0) return s;
  return { ...s, rows: [], tables: [table(name, ["Item", "Detail"], s.rows.map((r) => [r.label, r.answer])), ...s.tables] };
}

/**
 * The status report of one facility, written from its finished assessment: where it stands now, what is in place, what is missing and
 * short of the standard for its category, and what it needs. Pure and deterministic: every line comes from a recorded answer or from the
 * published standard, never from a model, and a figure nobody recorded reads "Not recorded", never 0. Returned as the same document
 * model the assessment files are drawn from, so it downloads as PDF, Word or Excel like any assessment.
 */
export function buildFacilityStatusReport(input: StatusReportInput): AssessmentDocument {
  const { form, answers } = input;
  const base = buildAssessmentDocument(form, input.title, answers, input.how ?? {}, input.score, { ...(input.facility ? { facility: input.facility } : {}), ...(input.visitedOn ? { visitedOn: input.visitedOn } : {}) });
  const fields = fieldsByKey(form, answers);
  const std = standardFor(input.facilityType);
  const needs: Need[] = [];
  const say = (key: string): string => { const f = fields.get(key); return f ? sayAnswer(f, answers[key]) : "Not asked"; };
  const modules = readChecklists(form, answers);

  // 1 Profile
  const standardLine = std.kind === "SECONDARY" ? `Hospital Category ${std.category} (${KP_SECONDARY_SOURCE})${std.provisional ? ". Provisional: " + std.provisional : ""}`
    : std.kind === "PRIMARY_CARE" ? `${std.label}: the primary care standard is not loaded, so staffing and beds are not compared with a standard (the facility's own recorded figures are used)`
      : `No standard applies to a facility of type "${std.label}"`;
  const profile = section("1. Facility profile", [
    { label: "Facility", answer: input.facility ?? say("b_name") },
    { label: "Type recorded", answer: say("b_type") },
    { label: "Standard applied", answer: standardLine },
    { label: "Assessment date", answer: say("a_date") },
    { label: "Visit type", answer: say("a_type") },
    { label: "In-charge", answer: say("a_head_name") },
    { label: "Service status", answer: say("b_status") },
    { label: "Catchment population", answer: say("b_catchment") },
  ], []);

  // 2 Present status
  const counted = modules.filter((m) => m.items.length > 0);
  const total = (s: "MEETS" | "MINOR" | "MAJOR" | "ABSENT" | "NOT_ASSESSED" | "OPEN") => counted.reduce((a, m) => a + m.count[s], 0);
  const keyFigures: DocSection["rows"] = [];
  for (const [k, label] of [["f_fill_rate", "Staffing fill rate (%)"], ["h_availability", "Essential medicine availability (%)"], ["p_occupancy", "Bed occupancy rate (%)"], ["k_utilisation", "Budget utilisation (%)"]] as const) if (fields.has(k) && text(answers[k]) !== "") keyFigures.push({ label, answer: say(k) });
  const status = section("2. Present status", [
    { label: "Checklist items that meet the requirement", answer: `${total("MEETS")} of ${counted.reduce((a, m) => a + m.items.length, 0)}` },
    { label: "Items with a gap (minor, major or absent)", answer: String(total("MINOR") + total("MAJOR") + total("ABSENT")) },
    { label: "Items not assessed or not answered", answer: String(total("NOT_ASSESSED") + total("OPEN")) },
    ...keyFigures,
  ], [table("Module results", ["Module", "Meets", "Minor or moderate gap", "Major deficiency", "Absent or not working", "Not assessed or not answered"], counted.map((m) => [m.title, String(m.count.MEETS), String(m.count.MINOR), String(m.count.MAJOR), String(m.count.ABSENT), String(m.count.NOT_ASSESSED + m.count.OPEN)]))],
  "The module results count the assessor's own ratings. The scores in this report are illustrative: they help to compare modules and are not an official rating.");

  // 3 In place
  const inPlace = section("3. What is in place", [], [table("Items that meet the requirement", ["Module", "Items"], counted.filter((m) => m.count.MEETS > 0).map((m) => [`${m.title} (${m.count.MEETS} of ${m.items.length})`, m.items.filter((i) => i.state === "MEETS").map((i) => i.name).join("; ")]))]);
  if (inPlace.tables[0]!.rows.length === 0) inPlace.rows.push({ label: "Result", answer: "No checklist item was rated as meeting the requirement." });

  // 4 Gaps
  const gapRows: Array<{ p: Priority; cells: string[] }> = [];
  for (const m of counted) for (const i of m.items) {
    const p = priorityOf(i.state, i.critical);
    if (!p) continue;
    gapRows.push({ p, cells: [m.title, i.name, i.ratingLabel, i.critical ? "Yes" : "No", i.remarks || "—"] });
    needs.push({ area: m.title, need: `Bring up to the requirement: ${i.name}${i.remarks ? ` (assessor: ${i.remarks})` : ""}`, basis: `Rated "${i.ratingLabel}"`, priority: p });
  }
  gapRows.sort((a, b) => PRIORITY_RANK[a.p] - PRIORITY_RANK[b.p]);
  const gapTables: DocTable[] = [table("Checklist items with a gap, most urgent first", ["Module", "Item", "Rating", "Critical or safety-related", "Assessor's remarks"], gapRows.map((g) => g.cells))];
  const notAssessed = counted.flatMap((m) => m.items.filter((i) => i.state === "NOT_ASSESSED" || i.state === "OPEN").map((i) => [m.title, i.name, i.state === "OPEN" ? "Not answered" : "Not assessed"]));
  if (notAssessed.length) gapTables.push(table("Not assessed or not answered: these need a visit or an answer before the gaps are known", ["Module", "Item", "Status"], notAssessed));

  const inv = readInventory(form, answers, fields);
  if (inv.services.length) {
    gapTables.push(table("Services the facility is meant to provide but does not", ["Service", "Position", "Reason recorded"], inv.services.map((s) => [s.service, s.position, s.reason || "—"])));
    for (const s of inv.services) needs.push({ area: s.service, need: `${s.position === "Mandated, temporarily suspended" ? "Restore" : "Start"} the service: ${s.service}${s.reason ? ` (${s.reason})` : ""}`, basis: s.position, priority: "High" });
  }

  const establishment = rowsOf(answers, "f_establishment");
  if (establishment.length) {
    gapTables.push(table("Posts recorded by the facility: sanctioned, filled and present", ["Cadre", "Sanctioned", "Filled", "Present on the day", "Vacant posts"], establishment.map((r) => {
      const s = num(r["sanctioned"]), f = num(r["filled"]);
      return [text(r["cadre"]), fmt(s), fmt(f), fmt(num(r["present"])), s !== undefined && f !== undefined ? String(Math.max(0, s - f)) : "Not recorded"];
    })));
  }
  if (std.kind === "SECONDARY") {
    const staff = compareStaff(establishment, std.category);
    const short = staff.lines.filter((l) => l.gap > 0);
    gapTables.push(table(`Staff against the Category ${std.category} standard`, ["Group", "Cadre", "Standard", "Posts filled", "Short by"], staff.lines.map((l) => [l.group, l.cadre, String(l.standard), l.recorded ? fmt(l.filled) : "None recorded", String(l.gap)])));
    gapTables.push(table("Staff group totals against the standard", ["Group", "Standard", "Posts filled", "Short by"], staff.groups.map((g) => [g.group, String(g.standard), fmt(g.filled), g.gap === undefined ? "Not recorded" : String(g.gap)])));
    if (staff.unmatched.length) gapTables.push(table("Cadres recorded that the standard does not name (not compared)", ["Cadre", "Sanctioned", "Filled"], staff.unmatched.map((u) => [u.cadre, fmt(u.sanctioned), fmt(u.filled)])));
    for (const l of short) needs.push({ area: "Staffing", need: `Fill ${plural(l.gap, "post")} for ${l.cadre}`, basis: `Standard ${l.standard}, posts filled ${l.recorded ? fmt(l.filled) : "none recorded"}`, priority: l.group === "Specialists" || l.group === "Management" ? "High" : "Medium" });
    const beds = compareBeds(rowsOf(answers, "v_wards"), std.category);
    if (rowsOf(answers, "v_wards").length || fields.has("svc_v")) {
      gapTables.push(table(`Beds against the Category ${std.category} standard`, ["Ward", "Standard beds", "Functional beds recorded", "Short by"], [...beds.lines.map((b) => [b.ward, String(b.standard), b.recorded ? fmt(b.functional) : "None recorded", String(b.gap)]), ["All wards", String(beds.totalStandard), fmt(beds.totalFunctional), beds.totalFunctional === undefined ? "Not recorded" : String(Math.max(0, beds.totalStandard - beds.totalFunctional))]]));
      for (const b of beds.lines.filter((x) => x.gap > 0)) needs.push({ area: "Beds and wards", need: `Provide ${plural(b.gap, "more functional bed")} in ${b.ward}`, basis: `Standard ${b.standard}, functional ${b.recorded ? fmt(b.functional) : "none recorded"}`, priority: "Medium" });
    }
  } else {
    gapTables.push(table("Staff and beds", ["Note"], [[std.kind === "PRIMARY_CARE" ? "The primary care standard is not loaded, so staff and beds are not compared with a standard. The vacancies above are against the facility's own sanctioned posts." : `No standard applies to a facility of type "${std.kind === "NONE" ? std.label : ""}".`]]));
    for (const r of establishment) { const s = num(r["sanctioned"]), f = num(r["filled"]); if (s !== undefined && f !== undefined && s > f) needs.push({ area: "Staffing", need: `Fill ${plural(s - f, "vacant post")} for ${text(r["cadre"])}`, basis: `Sanctioned ${s}, filled ${f}`, priority: "Medium" }); }
  }
  if (inv.equipment.length) {
    gapTables.push(table("Equipment that is short, broken or only partly working", ["Item", "Department", "Required", "Available", "Functional", "Partly functional", "Non-functional", "Short of required", "Reason recorded"], inv.equipment.map((e) => [e.name, e.department || "—", fmt(e.required), fmt(e.available), fmt(e.functional), fmt(e.partial), fmt(e.broken), e.short === undefined ? "Not recorded" : String(e.short), e.reason || "—"])));
    for (const e of inv.equipment) needs.push({ area: "Equipment", need: `${e.short && e.short > 0 ? `Supply ${e.short} more` : "Repair or replace"} ${e.name}${e.department ? ` (${e.department})` : ""}`, basis: `Required ${fmt(e.required)}, functional ${fmt(e.functional)}${e.broken ? `, ${e.broken} not working` : ""}`, priority: "Medium" });
  }
  if (inv.medicines.length) {
    gapTables.push(table("Tracer medicines not available on the day", ["Medicine", "Strength", "Days out of stock"], inv.medicines.map((m) => [m.name, m.strength || "—", fmt(m.stockoutDays)])));
    for (const m of inv.medicines) needs.push({ area: "Medicines and supplies", need: `Stock ${m.name}${m.strength ? ` ${m.strength}` : ""}`, basis: "Required and not available on the day of the visit", priority: "High" });
  }
  const gaps = section("4. What is missing and the gaps", [], gapTables, `Compared with ${standardLine}. A figure the assessors did not record reads "Not recorded"; it is never counted as 0.`);

  // 5 Needs
  for (const f of inv.findings) needs.push({ area: f.category || "Assessor findings", need: f.title + (f.where ? ` (${f.where})` : ""), basis: `Assessor's finding${f.severityWhy ? `: ${f.severityWhy}` : ""}`, priority: f.priority });
  needs.sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || a.area.localeCompare(b.area));
  const needTables: DocTable[] = [table("Needs, most urgent first", ["Priority", "Area", "What is needed", "Why (from the assessment)"], needs.map((n) => [n.priority, n.area, n.need, n.basis]))];
  if (inv.proposals.length) needTables.push(table("Development proposals made during the assessment", ["Proposal", "Type", "Problem it solves", "Scope", "Capital cost (PKR)", "Priority"], inv.proposals.map((p) => [p.title, p.type, p.problem || "—", p.scope || "—", fmt(p.capital), p.priority || "—"])));
  const needsSection = section("5. Needs and requirements", [{ label: "How the priority is set", answer: PRIORITY_RULE }, { label: "Needs listed", answer: String(needs.length) }], needTables, "Each need below is taken from a recorded answer or from the standard above. Nothing is added that the assessment does not show, and no cost is estimated here: costs appear only where the assessors proposed one.");

  // 6 Sign-off
  const signoff = section("6. Notes, photographs and sign-off", [
    ...(["ae_data_quality", "ae_facility_review", "ae_reviewer"] as const).filter((k) => fields.has(k) && text(answers[k]) !== "").map((k) => ({ label: moduleName(fields.get(k)!.label), answer: text(answers[k]) })),
    ...base.signatures.map((s) => ({ label: `Signed by ${s.signer}`, answer: s.signed ? "Yes" : "No" })),
    { label: "Photographs", answer: base.attachments.some((a) => a.kind === "PHOTO") ? `${base.attachments.filter((a) => a.kind === "PHOTO").length} attached at the end of the report` : "None attached" },
  ], []);

  return { ...base, title: `Facility status report: ${input.facility ?? input.title}`, sections: [[profile, "Facility details"], [status, "Summary"], [inPlace, ""], [gaps, ""], [needsSection, "About these needs"], [signoff, "Notes and sign-off"]].map(([sec, name]) => asTables(sec as DocSection, name as string)) };
}

