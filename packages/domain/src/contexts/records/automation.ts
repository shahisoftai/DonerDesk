import type { Condition } from "../collection/form-model.js";
import { conditionHolds } from "../collection/conditions.js";

/**
 * "When ... then ..." (Phase 72.6). A trigger, an optional condition written as a rule, and actions. Nothing here runs anything: `planRun`
 * says which actions an event calls for, and the application runs them through the one write path (so validation is never skipped).
 */
export type TriggerKind = "ENTRY_ADDED" | "ENTRY_CHANGED" | "ANSWER_BECAME" | "ENTRY_RETIRED" | "DATE_APPROACHES";

export interface Trigger {
  kind: TriggerKind;
  /** ANSWER_BECAME: the question and the answer it became. */
  field?: string | undefined;
  equals?: string | undefined;
  /** DATE_APPROACHES: the date question, and how many days ahead (0 = on the day). */
  dateField?: string | undefined;
  daysBefore?: number | undefined;
}

export type AutomationAction =
  | { kind: "NOTIFY"; to: string; message: string }
  | { kind: "SET_ANSWER"; field: string; value: string | number | boolean }
  | { kind: "ADD_ENTRY"; listId: string; answers: Record<string, string> };

export interface Automation { id: string; listId: string; name: string; active: boolean; trigger: Trigger; filter?: Condition | undefined; actions: AutomationAction[] }

export type EntryEvent = { kind: "ADDED" | "CHANGED" | "RETIRED"; before: Readonly<Record<string, unknown>> | null; after: Readonly<Record<string, unknown>> };

const same = (a: unknown, b: unknown) => String(a ?? "") === String(b ?? "");

/** One row per trigger kind: whether an event fires it, and how it reads. A new trigger is a row. */
export const TRIGGER_DEFS: Readonly<Record<TriggerKind, { words: (t: Trigger, labels: Readonly<Record<string, string>>) => string; fires(t: Trigger, e: EntryEvent): boolean }>> = {
  ENTRY_ADDED: { words: () => "an entry is added", fires: (_t, e) => e.kind === "ADDED" },
  ENTRY_CHANGED: { words: () => "an entry is changed", fires: (_t, e) => e.kind === "CHANGED" },
  ENTRY_RETIRED: { words: () => "an entry is retired", fires: (_t, e) => e.kind === "RETIRED" },
  ANSWER_BECAME: {
    words: (t, l) => `${l[t.field ?? ""] ?? "an answer"} becomes ${t.equals ?? ""}`,
    fires: (t, e) => !!t.field && e.kind !== "RETIRED" && same(e.after[t.field], t.equals) && !same(e.before?.[t.field], t.equals),
  },
  DATE_APPROACHES: { words: (t, l) => `${t.daysBefore ?? 0} day(s) before ${l[t.dateField ?? ""] ?? "a date"}`, fires: () => false },
};

/** Fills "{Question}" in a sentence with the entry's answers; an unknown or blank question stays out rather than showing a code. */
export function fillTemplate(text: string, values: Readonly<Record<string, unknown>>, labels: Readonly<Record<string, string>>): string {
  const byLabel = new Map(Object.entries(labels).map(([k, l]) => [l, k]));
  return text.replace(/\{([^{}]+)\}/g, (_m, name: string) => { const key = byLabel.get(name) ?? name; const v = values[key]; return v === undefined || v === null ? "" : Array.isArray(v) ? v.join(", ") : String(v); });
}

export interface PlannedAction { action: AutomationAction; /** NOTIFY's message and ADD_ENTRY's answers with the entry's own answers put in. */ resolved: { message?: string; answers?: Record<string, string> } }

/** The actions an event calls for under one automation (none when it is off, the trigger does not fire, or the condition does not hold). */
export function planRun(a: Automation, e: EntryEvent, labels: Readonly<Record<string, string>>): PlannedAction[] {
  if (!a.active || !TRIGGER_DEFS[a.trigger.kind].fires(a.trigger, e)) return [];
  if (a.filter && !conditionHolds(a.filter, e.after)) return [];
  return a.actions.map((action) => ({
    action,
    resolved: action.kind === "NOTIFY" ? { message: fillTemplate(action.message, e.after, labels) }
      : action.kind === "ADD_ENTRY" ? { answers: Object.fromEntries(Object.entries(action.answers).map(([k, v]) => [k, fillTemplate(v, e.after, labels)])) } : {},
  }));
}

/** Entries a date trigger calls for today: the date question is `daysBefore` days after `today`. A blank date never fires. */
export function dueByDate<E extends { id: string; values: Readonly<Record<string, unknown>> }>(a: Automation, entries: ReadonlyArray<E>, today: string): E[] {
  if (!a.active || a.trigger.kind !== "DATE_APPROACHES" || !a.trigger.dateField) return [];
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + (a.trigger.daysBefore ?? 0));
  const target = d.toISOString().slice(0, 10);
  return entries.filter((e) => e.values[a.trigger.dateField!] === target && (!a.filter || conditionHolds(a.filter, e.values)));
}

/** An action may not set off its own automation again: chains stop here. */
export const MAX_CHAIN = 3;

export function automationProblems(a: Pick<Automation, "name" | "trigger" | "actions">, fieldKeys: ReadonlySet<string>): string[] {
  const out: string[] = [];
  if (!a.name.trim()) out.push("Give the rule a name.");
  if (a.actions.length === 0) out.push("Choose at least one thing to do.");
  const t = a.trigger;
  if (t.kind === "ANSWER_BECAME" && (!t.field || !fieldKeys.has(t.field) || !t.equals)) out.push("Choose the question and the answer that starts the rule.");
  if (t.kind === "DATE_APPROACHES" && (!t.dateField || !fieldKeys.has(t.dateField))) out.push("Choose the date question to count from.");
  for (const x of a.actions) {
    if (x.kind === "NOTIFY" && (!x.to.trim() || !x.message.trim())) out.push("A message needs someone to tell and some words.");
    if (x.kind === "SET_ANSWER" && !fieldKeys.has(x.field)) out.push("Choose the question to fill in.");
    if (x.kind === "ADD_ENTRY" && !x.listId) out.push("Choose the list to add an entry to.");
  }
  return out;
}
