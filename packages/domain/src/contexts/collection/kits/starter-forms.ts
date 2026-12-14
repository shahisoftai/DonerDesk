import type { FormDefinition } from "../form-model.js";
import { choice, field, note, num, section, yesNo } from "./builders.js";
import type { FormKit } from "./model.js";

/**
 * Starter forms for work that many organisations do (Phase 74.11): a case file, a "who does what where" report, a rapid alert, a damage
 * and needs report, and a clinic register. Each is data only, written from the common shape of such tools, not from any one donor's
 * form, and each ships UNREVIEWED: the organisation edits the wording, the choices and the thresholds to its own work before using it.
 */
const unreviewed = true as const;
const SEVERITY = ["Low", "Medium", "High", "Critical"] as const;

export const CASE_MANAGEMENT_KIT: FormKit = {
  id: "case-management", name: "Case file", sector: "Protection and case work", unreviewed,
  description: "One record for each person or household being supported: who, what happened, what was done, and what happens next.",
  source: "A common shape for case files in protection, health and social work. Edit the choices to your own referral pathway.",
  suggestedIndicators: [{ code: "CASES-OPEN", name: "Cases opened", unit: "cases", method: "COUNT", plain: "Counts every accepted case file." }],
  notes: ["Personal details are sensitive: limit who sees which records and which questions before anyone is invited to fill it.", "The case number is given by the system when the record is sent."],
  build: (): FormDefinition => ({
    fields: [
      field("case_no", "Case number", "SERIAL_NUMBER", { serial: { prefix: "CASE-", digits: 5 } }),
      field("opened_by", "Opened by", "METADATA", { metadata: "ADDED_BY" }),
      section("about", "About the case"),
      field("opened_on", "Date opened", "DATE", { required: true }),
      choice("kind", "Kind of case", ["Child protection", "Gender-based violence", "Health", "Livelihoods", "Legal", "Other"], { required: true }),
      choice("severity", "How serious", SEVERITY, { required: true }),
      field("district", "Where it was reported", "PLACE", { required: true }),
      yesNo("urgent", "Needs action in 24 hours"),
      section("action", "What was done"),
      field("summary", "What happened and what was done", "TEXT", { maxLength: 2000, required: true }),
      yesNo("referred", "Referred to another service"),
      field("referred_to", "Referred to", "TEXT", { maxLength: 200, relevantFormula: "referred == true", requiredFormula: "referred == true" }),
      field("follow_up", "Follow-up due", "DATE", { relevantFormula: "urgent == true || severity == \"high\" || severity == \"critical\"" }),
    ],
    noRepeats: [],
  }),
};

export const WHO_WHAT_WHERE_KIT: FormKit = {
  id: "who-does-what-where", name: "Who does what where (3W)", sector: "Coordination", unreviewed,
  description: "One record for each activity a partner carries out in a place and month, so a coordinator can see coverage and gaps.",
  source: "The common three-W (who, what, where) report used in coordination. Edit the activity choices to the sector's own list.",
  suggestedIndicators: [{ code: "3W-ACTIVITIES", name: "Activities reported", unit: "activities", method: "COUNT", plain: "Counts every accepted report." }, { code: "3W-REACHED", name: "People reached", unit: "people", method: "COUNT", plain: "Add up the people reached." }],
  notes: ["A partner should see only its own reports: add a rule that matches a question to the value set for each person.", "Report each place and month once: the form refuses a repeat."],
  build: (): FormDefinition => ({
    fields: [
      field("partner", "Organisation (who)", "TEXT", { required: true, maxLength: 120 }),
      field("reported_on", "Date of the report", "DATE", { required: true }),
      field("activity", "Activity (what)", "SELECT", { required: true, options: ["Distribution", "Training", "Clinic or service", "Construction", "Awareness", "Other"].map((l) => ({ value: l.toLowerCase().replace(/[^a-z]+/g, "_"), label: l })) }),
      field("place", "Place (where)", "PLACE", { required: true }),
      num("reached", "People reached", { required: true, unit: "people" }),
      num("women", "of them women and girls", { unit: "people" }),
      choice("status", "Status", ["Planned", "Ongoing", "Completed"], { required: true }),
      field("notes", "Notes", "TEXT", { maxLength: 1000 }),
    ],
    constraints: [{ kind: "LTE", fields: ["women", "reached"], message: "The women and girls cannot be more than all the people reached." }],
    noRepeats: [{ id: "once", fields: ["partner", "activity", "place"], per: { dateField: "reported_on", period: "MONTH" }, message: "This organisation has already reported this activity in this place this month." }],
  }),
};

export const RAPID_ALERT_KIT: FormKit = {
  id: "rapid-alert", name: "Rapid alert", sector: "Emergency response", unreviewed,
  description: "A short report of something that needs attention now: what, where, how serious and what is needed.",
  source: "The common shape of a rapid alert or incident report. Short on purpose: it is meant to be filled in on a phone.",
  suggestedIndicators: [{ code: "ALERTS", name: "Alerts raised", unit: "alerts", method: "COUNT", plain: "Counts every accepted alert." }],
  notes: ["Add a rule to tell the response team when an alert is sent."],
  build: (): FormDefinition => ({
    fields: [
      field("alert_no", "Alert number", "SERIAL_NUMBER", { serial: { prefix: "ALERT-", digits: 4 } }),
      field("seen_on", "Date seen", "DATE", { required: true }),
      field("where", "Where", "PLACE", { required: true }),
      field("position", "Position on the map (optional)", "GPS", { maxAccuracyM: 50, allowTyped: true }),
      choice("what", "What happened", ["Displacement", "Flood", "Fire", "Disease outbreak", "Violence", "Shortage of food or water", "Other"], { required: true }),
      choice("severity", "How serious", SEVERITY, { required: true }),
      num("affected", "People affected (best estimate)", { unit: "people" }),
      field("needs", "What is needed most", "TEXT", { maxLength: 600 }),
      field("photo", "Photo", "FILE"),
      field("voice", "Voice note", "AUDIO"),
    ],
  }),
};

export const DAMAGE_NEEDS_KIT: FormKit = {
  id: "damage-needs", name: "Damage and needs report", sector: "Emergency response", unreviewed,
  description: "A household or site visit after a shock: what was damaged, who is affected and what they need first.",
  source: "A common first-assessment shape; the choices and units are for you to edit to the response.",
  suggestedIndicators: [{ code: "HH-ASSESSED", name: "Households assessed", unit: "households", method: "COUNT", plain: "Counts every accepted visit." }],
  notes: ["A damage score is not built in: agree what counts as severe before adding one."],
  build: (): FormDefinition => ({
    fields: [
      field("visit_on", "Date of visit", "DATE", { required: true }),
      field("where", "Place", "PLACE", { required: true }),
      num("members", "People in the household", { required: true, unit: "people", min: 1 }),
      num("children", "of them under 5", { unit: "children" }),
      choice("damage", "Home damage", ["None", "Minor", "Major", "Destroyed"], { required: true }),
      yesNo("water", "Safe drinking water available"),
      yesNo("food", "Food for the next week"),
      choice("first_need", "Most urgent need", ["Shelter", "Food", "Water", "Health care", "Cash", "Protection", "Other"], { required: true }),
      note("n1", "Ask before taking any photo."),
      field("photo", "Photo of the damage", "FILE"),
    ],
    constraints: [{ kind: "LTE", fields: ["children", "members"], message: "The children under 5 cannot be more than all the people in the household." }],
  }),
};

export const CLINIC_REGISTER_KIT: FormKit = {
  id: "clinic-register", name: "Clinic daily register", sector: "Health", unreviewed,
  description: "One line for each day a clinic works: who came, what was seen and what ran short.",
  source: "A common daily-tally shape, kept to the counts a clinic can hold on one page.",
  suggestedIndicators: [{ code: "CONSULTATIONS", name: "Consultations", unit: "consultations", method: "COUNT", plain: "Add up the consultations." }],
  notes: ["It holds counts only; no names are asked."],
  build: (): FormDefinition => ({
    fields: [
      field("clinic", "Clinic", "PLACE", { required: true }),
      field("day", "Day", "DATE", { required: true }),
      num("under5", "Consultations: children under 5", { required: true, unit: "consultations" }),
      num("women", "Consultations: women", { required: true, unit: "consultations" }),
      num("men", "Consultations: men", { required: true, unit: "consultations" }),
      num("total", "Total consultations", { unit: "consultations" }),
      yesNo("stockout", "Any medicine ran out today"),
      field("which", "Which medicines", "TEXT", { maxLength: 300, relevantFormula: "stockout == true", requiredFormula: "stockout == true" }),
    ],
    constraints: [{ kind: "SUM_EQUALS", fields: ["total", "under5", "women", "men"], message: "The total must equal the three groups added up." }],
    noRepeats: [{ id: "oneday", fields: ["clinic", "day"], message: "This clinic already has a register for this day." }],
  }),
};

export const STARTER_FORM_KITS: readonly FormKit[] = [CASE_MANAGEMENT_KIT, WHO_WHAT_WHERE_KIT, RAPID_ALERT_KIT, DAMAGE_NEEDS_KIT, CLINIC_REGISTER_KIT];
