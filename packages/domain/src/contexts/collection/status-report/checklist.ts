import { isNotApplicable } from "../answer-values.js";
import type { FormDefinition } from "../form-model.js";
import { visibleFields } from "../form-rules.js";
import { itemName, moduleName, optionLabel, text, type Answers, type Row } from "./read-answers.js";

/** A rating a checklist item can hold. Not applicable and not assessed are never counted as a gap and never as 0. */
export type ItemState = "MEETS" | "MINOR" | "MAJOR" | "ABSENT" | "NOT_ASSESSED" | "NOT_APPLICABLE" | "OPEN";

const STATE_OF: Readonly<Record<string, ItemState>> = { s3: "MEETS", s2: "MINOR", s1: "MAJOR", s0: "ABSENT", not_assessed: "NOT_ASSESSED" };

export interface ChecklistItem {
  name: string;
  state: ItemState;
  /** The rating in the form's own words ("1 Major deficiency"). */
  ratingLabel: string;
  critical: boolean;
  remarks: string;
}

export interface ChecklistModule {
  title: string;
  items: ChecklistItem[];
  count: Readonly<Record<ItemState, number>>;
}

const STATES: readonly ItemState[] = ["MEETS", "MINOR", "MAJOR", "ABSENT", "NOT_ASSESSED", "NOT_APPLICABLE", "OPEN"];

/** Every module checklist of the form (a grid of rated items), only for the modules that were asked for these answers. */
export function readChecklists(form: FormDefinition, answers: Answers): ChecklistModule[] {
  const out: ChecklistModule[] = [];
  for (const f of visibleFields(form, answers)) {
    if (f.type !== "GRID" || !f.columns?.some((c) => c.key === "rating")) continue;
    const rating = f.columns.find((c) => c.key === "rating");
    const grid = (answers[f.key] ?? {}) as Record<string, Row>;
    const items: ChecklistItem[] = (f.rows ?? []).map((r) => {
      const cell = grid[r.key] ?? {};
      const v = cell["rating"];
      const state: ItemState = isNotApplicable(v) ? "NOT_APPLICABLE" : STATE_OF[text(v)] ?? "OPEN";
      return { name: itemName(r.label), state, ratingLabel: state === "OPEN" ? "Not answered" : optionLabel(rating, v) || "Not applicable", critical: cell["critical"] === true, remarks: text(cell["remarks"]) };
    });
    const count = Object.fromEntries(STATES.map((s) => [s, items.filter((i) => i.state === s).length])) as Record<ItemState, number>;
    out.push({ title: moduleName(f.label), items, count });
  }
  return out;
}

export type Priority = "Critical" | "High" | "Medium" | "Low";
export const PRIORITY_RANK: Readonly<Record<Priority, number>> = { Critical: 0, High: 1, Medium: 2, Low: 3 };

/** Absent or not working = High, a major deficiency = Medium, a minor or moderate gap = Low; a critical or safety-related item moves up one step. */
export function priorityOf(state: ItemState, critical: boolean): Priority | undefined {
  const base: Priority | undefined = state === "ABSENT" ? "High" : state === "MAJOR" ? "Medium" : state === "MINOR" ? "Low" : undefined;
  if (!base) return undefined;
  if (!critical) return base;
  return base === "High" ? "Critical" : base === "Medium" ? "High" : "Medium";
}

export const PRIORITY_RULE = "Priority: an item that is absent or not working is High, a major deficiency is Medium and a minor or moderate gap is Low; an item the assessor marked critical or safety-related moves up one step.";
