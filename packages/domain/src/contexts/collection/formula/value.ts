import { asNumber, blank, isNotApplicable, isRealDate } from "../answer-values.js";

/**
 * What a formula works with. `null` is a missing value: the honest answer when an input is blank, not applicable or unreadable. It is
 * never turned into 0 or "": a sum of nothing is missing, a comparison with a missing value is unknown, and what is unknown stays unknown.
 */
export type V = number | string | boolean | null | V[];

/** An answer as a formula value: blank and "not applicable" are missing; everything else keeps its own kind. */
export function fromAnswer(raw: unknown): V {
  if (raw === undefined || raw === null || blank(raw) || isNotApplicable(raw)) return null;
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
  if (typeof raw === "boolean" || typeof raw === "string") return raw;
  if (Array.isArray(raw)) return raw.map(fromAnswer);
  return null;
}

export const isList = (v: V): v is V[] => Array.isArray(v);
export const num = (v: V): number | null => (typeof v === "number" ? v : typeof v === "string" ? asNumber(v) : null);
export const str = (v: V): string | null => (v === null || isList(v) ? null : typeof v === "boolean" ? (v ? "TRUE" : "FALSE") : String(v));
export const flat = (v: V): V[] => (isList(v) ? v.flatMap(flat) : [v]);
export const date = (v: V): string | null => (typeof v === "string" && isRealDate(v.trim()) ? v.trim() : null);
