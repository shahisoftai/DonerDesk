import type { FormField } from "@donordesk/domain/contexts/collection/index.js";
import { blankDraft, fieldOf, freshKey, slug, toDraft, type Draft } from "../../collection/domain/designer-model.ts";

/**
 * The list builder's working copy (Phase 72). Pure; no React. Questions are the form designer's own drafts, so a list and a form are
 * built with the same cards. "No repeats" is one tick per question; the engine's rule allows more (several questions, per period),
 * kept as they were when the builder cannot show them.
 */
export interface ListBuilderState {
  name: string;
  noun: string;
  questions: Draft[];
  /** Question keys that may not repeat on their own ("no two facilities with the same name"). */
  noRepeats: string[];
  /** Rules the builder does not show (several questions, per period) are kept unchanged. */
  keptRules: ReadonlyArray<{ id: string; fields: string[]; per?: { dateField: string; period: string } | undefined; message?: string | undefined }>;
  /** The question whose answer names an entry; "" = the first question. */
  nameQuestion: string;
  /** Keys already saved: answers are stored under them, so they never change. */
  savedKeys: string[];
  /** Entries are handed in for review: each starts as a draft and a reviewer approves or sends it back. */
  review: boolean;
}

export interface ListDesign {
  name: string;
  noun?: string;
  definition: { fields: FormField[] };
  noRepeats?: Array<{ id: string; fields: string[]; per?: { dateField: string; period: string } | undefined; message?: string | undefined }>;
  displayFields?: string[];
  review?: boolean;
}

/** "Facilities" → "facility", "Schools" → "school", "Staff" → "staff". A suggestion only; the person can change it. */
export function suggestNoun(name: string): string {
  const w = name.trim().toLowerCase();
  if (w.endsWith("ies")) return `${w.slice(0, -3)}y`;
  if (/(ss|sh|ch|x)es$/.test(w)) return w.slice(0, -2);
  if (w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

export function newListState(): ListBuilderState {
  const first = blankDraft("name", "TEXT");
  return { name: "", noun: "", questions: [{ ...first, label: "Name" }], noRepeats: ["name"], keptRules: [], nameQuestion: "", savedKeys: [], review: false };
}

const single = (r: { fields: string[]; per?: unknown }): boolean => r.fields.length === 1 && !r.per;

export function stateOfList(list: ListDesign): ListBuilderState {
  const rules = list.noRepeats ?? [];
  return {
    name: list.name, noun: list.noun ?? "", questions: list.definition.fields.map(toDraft),
    noRepeats: rules.filter(single).map((r) => r.fields[0]!), keptRules: rules.filter((r) => !single(r)), nameQuestion: list.displayFields?.[0] ?? "", savedKeys: list.definition.fields.map((f) => f.key), review: list.review === true,
  };
}

export function addQuestion(state: ListBuilderState): ListBuilderState {
  const key = freshKey(state.questions.map((q) => q.key));
  return { ...state, questions: [...state.questions, { ...blankDraft(key, "TEXT") }] };
}

/** A question's key follows its wording until the list is saved with entries; the builder never renames a saved key. */
export function setQuestion(state: ListBuilderState, index: number, next: Draft): ListBuilderState {
  const before = state.questions[index]!;
  let key = next.key;
  if (!state.savedKeys.includes(before.key) && next.label !== before.label) {
    const wanted = slug(next.label) || key;
    const taken = new Set(state.questions.filter((_, i) => i !== index).map((q) => q.key));
    key = /^[a-z]/.test(wanted) && !taken.has(wanted) ? wanted : key;
  }
  const renamed = (k: string) => (k === before.key ? key : k);
  return { ...state, questions: state.questions.map((q, i) => (i === index ? { ...next, key } : q)), noRepeats: state.noRepeats.map(renamed), nameQuestion: renamed(state.nameQuestion) };
}

export function removeQuestion(state: ListBuilderState, index: number): ListBuilderState {
  const gone = state.questions[index]!.key;
  return { ...state, questions: state.questions.filter((_, i) => i !== index), noRepeats: state.noRepeats.filter((k) => k !== gone), nameQuestion: state.nameQuestion === gone ? "" : state.nameQuestion };
}

export function toggleNoRepeat(state: ListBuilderState, key: string): ListBuilderState {
  return { ...state, noRepeats: state.noRepeats.includes(key) ? state.noRepeats.filter((k) => k !== key) : [...state.noRepeats, key] };
}

/** The design the API receives. Empty optional parts are left out. */
export function designOf(state: ListBuilderState): ListDesign {
  const fields = state.questions.map(fieldOf);
  const keys = new Set(fields.map((f) => f.key));
  const rules = [...state.noRepeats.filter((k) => keys.has(k)).map((k) => ({ id: `once_${k}`, fields: [k] })), ...state.keptRules];
  const display = state.nameQuestion && keys.has(state.nameQuestion) ? [state.nameQuestion] : fields[0] ? [fields[0].key] : [];
  return {
    name: state.name.trim(), ...(state.noun.trim() ? { noun: state.noun.trim() } : {}), definition: { fields },
    ...(rules.length ? { noRepeats: rules } : {}), ...(display.length ? { displayFields: display } : {}), ...(state.review ? { review: true } : {}),
  };
}

/** What the builder must say before saving, in plain words (the server checks again). */
export function builderProblems(state: ListBuilderState): string[] {
  const out: string[] = [];
  if (!state.name.trim()) out.push("Give the list a name, for example \"Schools\".");
  if (state.questions.length === 0) out.push("Add at least one question.");
  state.questions.forEach((q, i) => {
    if (!q.label.trim()) out.push(`Question ${i + 1} needs wording.`);
    if ((q.type === "REFERENCE" || q.type === "MULTI_REFERENCE") && !q.list) out.push(`"${q.label || `Question ${i + 1}`}": choose the list to choose from.`);
  });
  return out;
}
