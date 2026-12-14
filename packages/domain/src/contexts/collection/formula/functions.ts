import { date, flat, isList, num, str, type V } from "./value.js";

/**
 * The functions of the formula language (Phase 74.6), one row each: how many arguments it takes and what it does with them once they are
 * worked out. A function that must choose which arguments to work out (IF, COALESCE, MAP) is `lazy` and lives in `evaluate.ts`. Every
 * row follows one rule: a missing input gives a missing answer, never 0 or an empty text, unless the function exists to answer that
 * question (ISBLANK, COALESCE, COUNT).
 */
export interface FunctionDef { min: number; max: number; lazy?: true; run?(args: V[]): V }

const nums = (args: V[]): number[] => flat(args).map(num).filter((n): n is number => n !== null);
const one = (f: (n: number) => number) => (a: V[]): V => { const n = num(a[0]!); return n === null ? null : f(n); };
const text = (f: (s: string) => V) => (a: V[]): V => { const s = str(a[0]!); return s === null ? null : f(s); };
const real = (n: number | null): V => (n !== null && Number.isFinite(n) ? n : null);
const MS_DAY = 86_400_000;

export const FUNCTION_DEFS: Readonly<Record<string, FunctionDef>> = {
  // logic (IF, COALESCE and MAP choose what to work out, so they are `lazy`)
  IF: { min: 2, max: 3, lazy: true }, COALESCE: { min: 1, max: Infinity, lazy: true }, MAP: { min: 2, max: 2, lazy: true },
  AND: { min: 1, max: Infinity, run: (a) => { const v = flat(a); if (v.some((x) => x === false)) return false; return v.some((x) => x === null) ? null : true; } },
  OR: { min: 1, max: Infinity, run: (a) => { const v = flat(a); if (v.some((x) => x === true)) return true; return v.some((x) => x === null) ? null : false; } },
  NOT: { min: 1, max: 1, run: (a) => (typeof a[0] === "boolean" ? !a[0] : null) },
  ISBLANK: { min: 1, max: 1, run: (a) => { const v = a[0]!; return v === null || (typeof v === "string" && v.trim() === "") || (isList(v) && flat(v).every((x) => x === null)); } },
  // numbers
  ROUND: { min: 1, max: 2, run: (a) => { const n = num(a[0]!); const d = a[1] === undefined ? 0 : num(a[1]); if (n === null || d === null) return null; const f = 10 ** Math.min(Math.max(Math.trunc(d), 0), 10); return Math.round(n * f) / f; } },
  CEIL: { min: 1, max: 1, run: one(Math.ceil) }, FLOOR: { min: 1, max: 1, run: one(Math.floor) }, ABS: { min: 1, max: 1, run: one(Math.abs) },
  POWER: { min: 2, max: 2, run: (a) => { const x = num(a[0]!), y = num(a[1]!); return x === null || y === null ? null : real(x ** y); } },
  // over any number of values or lists: missing ones are left out; nothing left is missing, never 0
  SUM: { min: 1, max: Infinity, run: (a) => { const n = nums(a); return n.length === 0 ? null : n.reduce((s, x) => s + x, 0); } },
  AVERAGE: { min: 1, max: Infinity, run: (a) => { const n = nums(a); return n.length === 0 ? null : n.reduce((s, x) => s + x, 0) / n.length; } },
  MIN: { min: 1, max: Infinity, run: (a) => { const n = nums(a); return n.length === 0 ? null : Math.min(...n); } },
  MAX: { min: 1, max: Infinity, run: (a) => { const n = nums(a); return n.length === 0 ? null : Math.max(...n); } },
  COUNT: { min: 1, max: Infinity, run: (a) => flat(a).filter((x) => x !== null && !(typeof x === "string" && x.trim() === "")).length },
  COUNTDISTINCT: { min: 1, max: Infinity, run: (a) => new Set(flat(a).filter((x) => x !== null).map((x) => String(x).trim().toLowerCase())).size },
  // text
  CONCAT: { min: 1, max: Infinity, run: (a) => { const parts = flat(a).map(str).filter((s): s is string => s !== null); return parts.length === 0 ? null : parts.join(""); } },
  TEXTJOIN: { min: 2, max: Infinity, run: (a) => { const sep = str(a[0]!) ?? ""; const parts = flat(a.slice(1)).map(str).filter((s): s is string => s !== null && s !== ""); return parts.length === 0 ? null : parts.join(sep); } },
  LEN: { min: 1, max: 1, run: text((s) => s.length) }, LOWER: { min: 1, max: 1, run: text((s) => s.toLowerCase()) }, UPPER: { min: 1, max: 1, run: text((s) => s.toUpperCase()) }, TRIM: { min: 1, max: 1, run: text((s) => s.trim().replace(/\s+/g, " ")) },
  LEFT: { min: 2, max: 2, run: (a) => { const s = str(a[0]!), n = num(a[1]!); return s === null || n === null ? null : s.slice(0, Math.max(0, Math.trunc(n))); } },
  RIGHT: { min: 2, max: 2, run: (a) => { const s = str(a[0]!), n = num(a[1]!); return s === null || n === null ? null : n <= 0 ? "" : s.slice(-Math.trunc(n)); } },
  MID: { min: 3, max: 3, run: (a) => { const s = str(a[0]!), at = num(a[1]!), n = num(a[2]!); return s === null || at === null || n === null ? null : s.slice(Math.max(0, Math.trunc(at) - 1), Math.max(0, Math.trunc(at) - 1) + Math.max(0, Math.trunc(n))); } },
  VALUE: { min: 1, max: 1, run: (a) => num(a[0]!) },
  TEXT: { min: 1, max: 1, run: (a) => str(a[0]!) },
  // days, written YYYY-MM-DD
  YEAR: { min: 1, max: 1, run: (a) => { const d = date(a[0]!); return d === null ? null : Number(d.slice(0, 4)); } },
  MONTH: { min: 1, max: 1, run: (a) => { const d = date(a[0]!); return d === null ? null : Number(d.slice(5, 7)); } },
  DAY: { min: 1, max: 1, run: (a) => { const d = date(a[0]!); return d === null ? null : Number(d.slice(8, 10)); } },
  DAYS: { min: 2, max: 2, run: (a) => { const e = date(a[0]!), s = date(a[1]!); return e === null || s === null ? null : Math.round((Date.parse(`${e}T00:00:00Z`) - Date.parse(`${s}T00:00:00Z`)) / MS_DAY); } },
  ADDDATE: { min: 2, max: 2, run: (a) => { const d = date(a[0]!), n = num(a[1]!); return d === null || n === null ? null : new Date(Date.parse(`${d}T00:00:00Z`) + Math.trunc(n) * MS_DAY).toISOString().slice(0, 10); } },
  DATE: { min: 3, max: 3, run: (a) => { const y = num(a[0]!), m = num(a[1]!), d = num(a[2]!); if (y === null || m === null || d === null) return null; const t = new Date(Date.UTC(Math.trunc(y), Math.trunc(m) - 1, Math.trunc(d))); return t.getUTCFullYear() === Math.trunc(y) && t.getUTCMonth() === Math.trunc(m) - 1 && t.getUTCDate() === Math.trunc(d) ? t.toISOString().slice(0, 10) : null; } },
};
