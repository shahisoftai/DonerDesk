import { blank } from "./answer-values.js";

/**
 * Saved views of a form's records (Phase 74.7): which columns to show, words to look for, and how to sort. A view only changes what is
 * shown from records the person may already see; it never reaches around who sees which records or questions. Personal views belong to
 * their owner; a shared view is made and changed only by someone who may change the project. Pure.
 */
export interface FormViewConfig {
  /** The questions to show, in order; absent = all the person may see. */
  columns?: string[] | undefined;
  /** Words a record must contain somewhere in what is shown. */
  search?: string | undefined;
  sort?: { key: string; dir: "ASC" | "DESC" } | undefined;
}
export interface FormView { id: string; formId: string; ownerId: string; name: string; shared: boolean; config: FormViewConfig; updatedAt: string }

export const MAX_VIEWS_PER_PERSON = 30;
export const SORT_SENT_ON = "_sent";

export function viewProblems(name: string, config: FormViewConfig, fieldKeys: ReadonlySet<string>): string[] {
  const out: string[] = [];
  if (!name.trim() || name.trim().length > 60) out.push("Give the view a name of up to 60 characters.");
  for (const k of config.columns ?? []) if (!fieldKeys.has(k)) out.push(`The view shows a question that is not on the form (${k}).`);
  if ((config.columns ?? []).length > 60) out.push("A view can show at most 60 questions.");
  if (config.search !== undefined && config.search.length > 100) out.push("The words to look for are too long.");
  if (config.sort && config.sort.key !== SORT_SENT_ON && !fieldKeys.has(config.sort.key)) out.push("The view sorts by a question that is not on the form.");
  return out;
}

export const canSeeView = (v: Pick<FormView, "ownerId" | "shared">, userId: string): boolean => v.shared || v.ownerId === userId;
/** A personal view is its owner's; a shared one is changed by whoever may change the project (and by its owner while they still may). */
export const canChangeView = (v: Pick<FormView, "ownerId" | "shared">, userId: string, mayShare: boolean): boolean => (v.shared ? mayShare : v.ownerId === userId);

const text = (v: unknown): string => (blank(v) ? "" : typeof v === "object" ? JSON.stringify(v) : String(v));
const key = (v: unknown): number | string => { const t = text(v); const n = Number(t.replace(/,/g, "")); return t !== "" && Number.isFinite(n) ? n : t.toLowerCase(); };

/** The records a view shows, narrowed and sorted. Records without an answer to the sort question come last, never first as if it were 0. */
export function applyFormView<R extends { answers: Readonly<Record<string, unknown>>; submittedOn: string }>(records: ReadonlyArray<R>, config: FormViewConfig, shown: ReadonlyArray<string>): R[] {
  const words = (config.search ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  const pool = config.columns?.length ? shown.filter((k) => config.columns!.includes(k)) : shown;
  let out = words.length === 0 ? [...records] : records.filter((r) => { const hay = pool.map((k) => text(r.answers[k])).join(" ").toLowerCase(); return words.every((w) => hay.includes(w)); });
  if (config.sort) {
    const { key: k, dir } = config.sort;
    const value = (r: R): number | string | null => (k === SORT_SENT_ON ? r.submittedOn : blank(r.answers[k]) ? null : key(r.answers[k]));
    const sign = dir === "ASC" ? 1 : -1;
    out = out.map((r, i) => ({ r, i })).sort((a, b) => {
      const x = value(a.r), y = value(b.r);
      if (x === null && y === null) return a.i - b.i;
      if (x === null) return 1;
      if (y === null) return -1;
      if (typeof x === typeof y) return (x < y ? -1 : x > y ? 1 : 0) * sign || a.i - b.i;
      return (typeof x === "number" ? -1 : 1) * sign || a.i - b.i;
    }).map((x) => x.r);
  }
  return out;
}
