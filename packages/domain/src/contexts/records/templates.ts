import type { FormField } from "../collection/form-model.js";
import type { NoRepeatsRule } from "./no-repeats.js";

/**
 * Starter sets of lists (Phase 72.2), generic on purpose: nothing here names a sector. A list's "choose from" may name another list of the
 * same set as "@key"; applying a template makes the lists in order and puts the real ids in. Each template is a row.
 */
export interface TemplateList {
  key: string;
  name: string;
  noun: string;
  fields: FormField[];
  noRepeats?: NoRepeatsRule[];
  displayFields?: string[];
}
export interface TemplateDef { key: string; name: string; about: string; lists: TemplateList[] }

const text = (key: string, label: string, extra: Partial<FormField> = {}): FormField => ({ key, label, type: "TEXT", ...extra });
const date = (key: string, label: string, extra: Partial<FormField> = {}): FormField => ({ key, label, type: "DATE", ...extra });
const num = (key: string, label: string, extra: Partial<FormField> = {}): FormField => ({ key, label, type: "NUMBER", ...extra });
const pick = (key: string, label: string, list: string, extra: Partial<FormField> = {}): FormField => ({ key, label, type: "REFERENCE", list, ...extra });
const choice = (key: string, label: string, options: string[], extra: Partial<FormField> = {}): FormField => ({
  key, label, type: "SELECT", options: options.map((o) => ({ value: o.toLowerCase().replace(/[^a-z0-9]+/g, "_"), label: o })), ...extra,
});
const once = (field: string): NoRepeatsRule[] => [{ id: `once_${field}`, fields: [field] }];

export const TEMPLATE_DEFS: ReadonlyArray<TemplateDef> = [
  { key: "site-visits", name: "Site visits", about: "A list of sites, and a visit to one of them, with a note and a photo.", lists: [
    { key: "sites", name: "Sites", noun: "site", fields: [text("name", "Name", { required: true }), text("area", "Area")], noRepeats: once("name"), displayFields: ["name"] },
    { key: "visits", name: "Visits", noun: "visit", displayFields: ["site", "visited_on"], fields: [
      pick("site", "Site", "@sites", { required: true }), date("visited_on", "Visited on", { required: true }), text("notes", "Notes"), { key: "photo", label: "Photo", type: "FILE" },
    ] },
  ] },
  { key: "inspections", name: "Inspections", about: "Places to inspect, and a checklist filled in at each inspection.", lists: [
    { key: "places", name: "Places", noun: "place", fields: [text("name", "Name", { required: true }), text("owner", "Owner")], noRepeats: once("name"), displayFields: ["name"] },
    { key: "inspections", name: "Inspections", noun: "inspection", displayFields: ["place", "inspected_on"], fields: [
      pick("place", "Place", "@places", { required: true }), date("inspected_on", "Inspected on", { required: true }),
      { key: "clean", label: "Clean and tidy", type: "YES_NO" }, { key: "safe", label: "Safe to use", type: "YES_NO" }, choice("result", "Result", ["Pass", "Needs work", "Fail"], { required: true }), text("comments", "Comments"),
    ], noRepeats: [{ id: "one_a_day", fields: ["place"], per: { dateField: "inspected_on", period: "DAY" } }] },
  ] },
  { key: "case-tracking", name: "Case tracking", about: "People, and the cases opened for them, each with a status.", lists: [
    { key: "people", name: "People", noun: "person", fields: [text("name", "Name", { required: true }), date("born_on", "Date of birth"), text("contact", "Contact")], displayFields: ["name"] },
    { key: "cases", name: "Cases", noun: "case", displayFields: ["person", "opened_on"], fields: [
      pick("person", "Person", "@people", { required: true }), date("opened_on", "Opened on", { required: true }), choice("status", "Status", ["Open", "In progress", "Closed"], { required: true, defaultValue: "open" }),
      text("summary", "Summary"), { key: "decision", label: "Decision", type: "TEXT", reviewerOnly: true },
    ] },
  ] },
  { key: "training-attendance", name: "Training attendance", about: "Trainings, participants, and who attended which training.", lists: [
    { key: "trainings", name: "Trainings", noun: "training", fields: [text("title", "Title", { required: true }), date("held_on", "Held on", { required: true })], displayFields: ["title"] },
    { key: "participants", name: "Participants", noun: "participant", fields: [text("name", "Name", { required: true }), text("organisation", "Organisation")], displayFields: ["name"] },
    { key: "attendance", name: "Attendance", noun: "attendance", displayFields: ["training", "participant"], fields: [pick("training", "Training", "@trainings", { required: true }), pick("participant", "Participant", "@participants", { required: true })], noRepeats: [{ id: "once_each", fields: ["training", "participant"] }] },
  ] },
  { key: "asset-register", name: "Asset register", about: "Equipment and other assets, each with a tag that is never repeated.", lists: [
    { key: "assets", name: "Assets", noun: "asset", displayFields: ["tag", "name"], fields: [
      text("tag", "Tag", { required: true, setOnce: true }), text("name", "Name", { required: true }), choice("condition", "Condition", ["Good", "Fair", "Poor"]), text("location", "Location"), date("bought_on", "Bought on"),
    ], noRepeats: once("tag") },
  ] },
  { key: "stock-count", name: "Stock count", about: "Items, and a count of each item once a month.", lists: [
    { key: "items", name: "Items", noun: "item", fields: [text("name", "Name", { required: true }), text("unit", "Unit")], noRepeats: once("name"), displayFields: ["name"] },
    { key: "counts", name: "Counts", noun: "count", displayFields: ["item", "counted_on"], fields: [pick("item", "Item", "@items", { required: true }), date("counted_on", "Counted on", { required: true }), num("quantity", "Quantity", { required: true, min: 0 })],
      noRepeats: [{ id: "one_a_month", fields: ["item"], per: { dateField: "counted_on", period: "MONTH" } }] },
  ] },
  { key: "complaints", name: "Complaints", about: "Complaints received, with a category and a status.", lists: [
    { key: "complaints", name: "Complaints", noun: "complaint", displayFields: ["summary"], fields: [
      date("received_on", "Received on", { required: true }), choice("category", "Category", ["Service", "Staff", "Safety", "Other"], { required: true }), text("summary", "Summary", { required: true }),
      choice("status", "Status", ["New", "Looking into it", "Answered"], { required: true, defaultValue: "new" }),
    ] },
  ] },
  { key: "survey-responses", name: "Survey responses", about: "People surveyed, and what each answered.", lists: [
    { key: "respondents", name: "Respondents", noun: "respondent", displayFields: ["code"], fields: [text("code", "Code", { required: true }), date("surveyed_on", "Surveyed on", { required: true }), choice("answer", "Overall answer", ["Satisfied", "Neutral", "Not satisfied"]), text("comment", "Comment")], noRepeats: once("code") },
  ] },
];

export const templateOf = (key: string): TemplateDef | undefined => TEMPLATE_DEFS.find((t) => t.key === key);

/** A template's lists with their "@key" references replaced by the ids the lists were given. */
export function resolveTemplateLists(list: TemplateList, idOf: Readonly<Record<string, string>>): FormField[] {
  return list.fields.map((f) => (f.list?.startsWith("@") ? { ...f, list: idOf[f.list.slice(1)] ?? f.list } : f));
}
