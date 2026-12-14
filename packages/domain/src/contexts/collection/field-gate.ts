import type { Actor } from "../records/access-rules.js";
import { parseFormFormula } from "./calc-expression.js";
import type { FormField } from "./form-model.js";

/**
 * Who can see and change which questions (Phase 74.1). A rule says, for some roles, which questions they may VIEW or EDIT. With no rule
 * for a role and operation everything is allowed, as before. A question a person may not view is absent for them everywhere (never
 * blank, never 0); one they may view but not edit is shown read-only. An administrator is never held to rules. Pure: every reader of a
 * record's answers asks `fieldGate`, so a new reader is one call, not a new rule.
 */
export type FieldOp = "VIEW" | "EDIT";
export const FIELD_OPS: readonly FieldOp[] = ["VIEW", "EDIT"];

/** `ONLY`: exactly these questions. `ALL_EXCEPT`: every question but these. */
export type FieldRuleMode = "ONLY" | "ALL_EXCEPT";

export interface FieldAccessRule {
  id: string;
  /** Roles the rule is for; empty = every role. An outside partner is "PARTNER"; a person on a public link is "LINK". */
  roles: string[];
  op: FieldOp;
  mode: FieldRuleMode;
  fields: string[];
}

export interface FieldGate {
  visible(key: string): boolean;
  editable(key: string): boolean;
  /** Top-level questions this person may not view (including calculated ones built from them). */
  readonly hidden: ReadonlySet<string>;
  /** Top-level questions this person may view but not change. */
  readonly readOnly: ReadonlySet<string>;
}

const OPEN: FieldGate = { visible: () => true, editable: () => true, hidden: new Set(), readOnly: new Set() };
export const OPEN_FIELD_GATE: FieldGate = OPEN;

const applies = (r: FieldAccessRule, role: string, op: FieldOp) => r.op === op && (r.roles.length === 0 || r.roles.includes(role));

/** The questions a role may use for one operation: everything when no rule applies, else the union of what the applying rules allow. */
function allowed(rules: ReadonlyArray<FieldAccessRule>, role: string, op: FieldOp, all: ReadonlyArray<string>): Set<string> {
  const mine = rules.filter((r) => applies(r, role, op));
  if (mine.length === 0) return new Set(all);
  const out = new Set<string>();
  for (const r of mine) for (const k of all) if (r.mode === "ONLY" ? r.fields.includes(k) : !r.fields.includes(k)) out.add(k);
  return out;
}

/** Questions a calculated question reads (top-level keys). Unparseable formulas read nothing. */
export function calculatedInputs(field: FormField): string[] {
  if (field.type !== "CALCULATED" || !field.formula) return [];
  const parsed = parseFormFormula(field.formula);
  return parsed.ok ? [...new Set(parsed.refs.map((r) => r.split(/[.[]/)[0]!))] : [];
}

/**
 * The gate for one person on one form. A calculated question built from a question the person may not view is hidden for them too
 * (the server works it out; showing it would give the hidden answer back). Hiding is transitive through calculated questions.
 */
export function fieldGate(rules: ReadonlyArray<FieldAccessRule> | undefined, actor: Pick<Actor, "role" | "unrestricted">, fields: ReadonlyArray<FormField>): FieldGate {
  if (!rules || rules.length === 0 || actor.unrestricted) return OPEN;
  const keys = fields.map((f) => f.key);
  const canView = allowed(rules, actor.role, "VIEW", keys);
  const hidden = new Set(keys.filter((k) => !canView.has(k)));
  for (let changed = true; changed;) {
    changed = false;
    for (const f of fields) if (!hidden.has(f.key) && calculatedInputs(f).some((i) => hidden.has(i))) { hidden.add(f.key); changed = true; }
  }
  const canEdit = allowed(rules, actor.role, "EDIT", keys);
  const readOnly = new Set(keys.filter((k) => !hidden.has(k) && !canEdit.has(k)));
  return { visible: (k) => !hidden.has(k), editable: (k) => !hidden.has(k) && !readOnly.has(k), hidden, readOnly };
}

/** The answers a person may see: hidden questions are removed (absent, never ""). */
export function redactAnswers<T extends Readonly<Record<string, unknown>>>(answers: T, gate: FieldGate): Record<string, unknown> {
  if (gate === OPEN || gate.hidden.size === 0) return { ...answers };
  return Object.fromEntries(Object.entries(answers).filter(([k]) => gate.visible(k)));
}

/** What a person sends when adding: answers to questions they may not change are ignored and named, so the screen can say so. */
export function dropUneditable(answers: Readonly<Record<string, unknown>>, gate: FieldGate): { answers: Record<string, unknown>; ignored: string[] } {
  if (gate === OPEN) return { answers: { ...answers }, ignored: [] };
  const kept: Record<string, unknown> = {};
  const ignored: string[] = [];
  for (const [k, v] of Object.entries(answers)) (gate.editable(k) ? (kept[k] = v) : ignored.push(k));
  return { answers: kept, ignored };
}

/** A question the person may not change starts at its starting answer when it has one (never invented otherwise): the form can still be filled. */
export function fillGatedDefaults(answers: Readonly<Record<string, unknown>>, fields: ReadonlyArray<FormField>, gate: FieldGate): Record<string, unknown> {
  if (gate === OPEN) return { ...answers };
  const out: Record<string, unknown> = { ...answers };
  for (const f of fields) if (!gate.editable(f.key) && f.defaultValue !== undefined && out[f.key] === undefined) out[f.key] = f.defaultValue;
  return out;
}

/** A role that cannot view a required question, and has no starting answer for it, could never fill the form: say so when the rule is saved. */
export function fieldAccessProblems(rules: ReadonlyArray<FieldAccessRule>, fields: ReadonlyArray<FormField>): string[] {
  const out: string[] = [];
  const keys = new Set(fields.map((f) => f.key));
  const seen = new Set<string>();
  for (const r of rules) {
    if (seen.has(r.id)) out.push("Two rules share an id.");
    seen.add(r.id);
    if (!FIELD_OPS.includes(r.op)) out.push("Choose whether the rule is about seeing or changing.");
    if (r.fields.length === 0 && r.mode === "ONLY") out.push("Choose at least one question, or let the role use every question.");
    for (const k of r.fields) if (!keys.has(k)) out.push(`The rule names a question that is not on the form (${k}).`);
  }
  if (out.length > 0) return out;
  const roles = new Set<string>(["*"]);
  for (const r of rules) for (const role of r.roles) roles.add(role);
  for (const role of roles) {
    const gate = fieldGate(rules, { role, unrestricted: false }, fields);
    const blocked = fields.filter((f) => (f.required === true || f.requiredWhen !== undefined) && f.type !== "SECTION" && f.type !== "NOTE" && f.type !== "CALCULATED" && gate.hidden.has(f.key) && f.defaultValue === undefined);
    for (const f of blocked) out.push(`${f.label}: give it a starting answer, or let ${role === "*" ? "every role" : role.toLowerCase().replace(/_/g, " ")} see it, so the form can still be filled.`);
  }
  return [...new Set(out)];
}

/** The rule as a sentence, for the designer. */
export function fieldRuleSentence(rule: FieldAccessRule, labels: Readonly<Record<string, string>>): string {
  const who = rule.roles.length ? rule.roles.map((r) => (r === "PARTNER" ? "outside partners" : r.toLowerCase().replace(/_/g, " "))).join(" and ") : "Everyone";
  const verb = rule.op === "VIEW" ? "see" : "change";
  const names = rule.fields.map((k) => labels[k] ?? k).join(", ");
  return rule.mode === "ONLY" ? `${who} may ${verb} only: ${names}` : `${who} may ${verb} every question except: ${names}`;
}
