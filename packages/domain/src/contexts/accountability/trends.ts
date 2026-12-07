import { daysBetween, type PlainDate } from "../workplan/plain-date.js";
import { CATEGORIES, isSensitiveCategory, type CategoryKey } from "./categories.js";
import type { CaseState, FeedbackCase } from "./case-model.js";
import { caseClocks } from "./sla.js";

/** A count that hides itself when it could point at a person: a sensitive category with fewer than this many cases. */
export const SMALL_NUMBER = 3;

export interface Count<K extends string> { key: K; /** Null when hidden because the number is small and sensitive. */ count: number | null; hidden: boolean }
export interface CaseTrends {
  total: number;
  open: number;
  breached: number;
  byCategory: Count<CategoryKey>[];
  byState: Count<CaseState>[];
  byPlace: Count<string>[];
  /** Median days from receipt to acknowledgement, or null when nobody has been acknowledged yet (never 0). */
  medianDaysToAcknowledge: number | null;
}

const isOpen = (c: FeedbackCase) => c.state !== "CLOSED" && c.state !== "SET_ASIDE";

function median(xs: number[]): number | null {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

/** What the team can learn from its cases: no names, small sensitive numbers hidden, and sensitive cases never placed on a place. */
export function caseTrends(cases: ReadonlyArray<FeedbackCase>, today: PlainDate): CaseTrends {
  const bump = (m: Map<string, number>, k: string) => m.set(k, (m.get(k) ?? 0) + 1);
  const cat = new Map<string, number>(), st = new Map<string, number>(), pl = new Map<string, number>();
  for (const c of cases) { bump(cat, c.category); bump(st, c.state); if (c.placeId && !isSensitiveCategory(c.category)) bump(pl, c.placeId); }
  const hide = (category: CategoryKey, n: number) => isSensitiveCategory(category) && n < SMALL_NUMBER;
  const byCategory = (Object.keys(CATEGORIES) as CategoryKey[]).filter((k) => cat.has(k)).map((k) => {
    const n = cat.get(k)!;
    return hide(k, n) ? { key: k, count: null, hidden: true } : { key: k, count: n, hidden: false };
  });
  return {
    total: cases.length,
    open: cases.filter(isOpen).length,
    // Past their time limit NOW: a step taken late is history, not a case that still needs attention.
    breached: cases.filter((c) => isOpen(c) && (() => { const k = caseClocks(c, today); return [k.acknowledge, k.resolve].some((x) => !x.done && x.state === "BREACHED"); })()).length,
    byCategory,
    byState: [...st.entries()].map(([key, n]) => ({ key: key as CaseState, count: n, hidden: false })),
    byPlace: [...pl.entries()].map(([key, n]) => ({ key, count: n, hidden: false })),
    medianDaysToAcknowledge: median(cases.filter((c) => c.acknowledgedOn).map((c) => daysBetween(c.receivedOn, c.acknowledgedOn!))),
  };
}
