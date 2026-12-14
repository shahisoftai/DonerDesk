import { automationProblems, type Automation } from "../records/automation.js";
import { fieldGate, type FieldAccessRule } from "./field-gate.js";
import type { FormDefinition } from "./form-model.js";

/**
 * "When … then …" on a form (Phase 74.3d). The same rules lists use (`planRun` decides what an event calls for), restricted to what a
 * form's record can honestly do: tell someone. A record is not edited in place, so a rule cannot change an answer, and a rule
 * cannot add a record by itself (a person does). Triggers: a record is sent, a record is reviewed, an answer becomes something, or a date
 * on the record approaches. Pure.
 */
export type FormAutomation = Omit<Automation, "listId">;

/** The audit events that set a form rule off, and what they are to the engine: a record sent is an add, a review is a change. */
export const FORM_TRIGGER_EVENTS: Readonly<Record<string, "ADDED" | "CHANGED">> = {
  "collection.record.submitted": "ADDED",
  "collection.record.accepted": "CHANGED",
  "collection.record.rejected": "CHANGED",
  "collection.record.reopened": "CHANGED",
};

/** Who may be told: the person who sent the record, a role on the project, or one named person. */
export const NOTIFY_ROLE_PREFIX = "ROLE:";

export function formAutomationProblems(a: FormAutomation, def: Pick<FormDefinition, "fields">): string[] {
  const keys = new Set(def.fields.map((f) => f.key));
  const out = automationProblems({ name: a.name, trigger: a.trigger, actions: a.actions }, keys);
  if (a.trigger.kind === "ENTRY_RETIRED") out.push("A record on a form is not retired: choose when it is sent, reviewed or an answer changes.");
  for (const x of a.actions) if (x.kind !== "NOTIFY") out.push("On a form a rule can tell someone; it cannot change or add records by itself.");
  for (const x of a.actions) if (x.kind === "NOTIFY" && x.to.startsWith(NOTIFY_ROLE_PREFIX) && !/^[A-Z_]{3,40}$/.test(x.to.slice(NOTIFY_ROLE_PREFIX.length))) out.push("Choose a role to tell.");
  if (a.filter) { const bad = refsOf(a.filter).find((k) => !keys.has(k)); if (bad) out.push("The condition names a question that is not on the form."); }
  return [...new Set(out)];
}

const refsOf = (c: NonNullable<FormAutomation["filter"]>): string[] => ("field" in c ? [c.field] : ("all" in c ? c.all : c.any).flatMap(refsOf));

/**
 * The questions whose answers a message may quote. A message goes to people whose access is not known when it is sent, so it never
 * quotes a question any role is kept from seeing, and never quotes anything on a form whose records are limited by who may see them.
 */
export function quotableQuestions(def: Pick<FormDefinition, "fields" | "access" | "fieldAccess">): Set<string> {
  if ((def.access?.length ?? 0) > 0) return new Set();
  const rules: ReadonlyArray<FieldAccessRule> = def.fieldAccess ?? [];
  const roles = new Set<string>(["*", "PARTNER", "LINK"]);
  for (const r of rules) for (const role of r.roles) roles.add(role);
  const out = new Set(def.fields.map((f) => f.key));
  for (const role of roles) for (const k of fieldGate(rules, { role, unrestricted: false }, def.fields).hidden) out.delete(k);
  return out;
}
