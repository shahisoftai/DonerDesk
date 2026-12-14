import { fortnightRange, formatFortnight, formatMonth, formatWeek, monthRange, parseFortnight, parseMonth, parseWeek, weekRange, type PeriodRange } from "../period-values.js";
import type { FormField } from "../form-model.js";
import { bad, ok, type FieldCtx, type FieldTypeDef } from "./contract.js";

const at = (f: FormField, ctx: FieldCtx): string => ctx.prefix + f.key;

/** One row per period type: how to read an answer, write it in its one form, and the days it covers. */
interface PeriodKind { sentence: string; normalise(text: string): string | null; range(text: string): PeriodRange | null }

export const PERIOD_KINDS: Readonly<Record<"WEEK" | "FORTNIGHT" | "MONTH", PeriodKind>> = {
  WEEK: {
    sentence: "a week such as 2026W07",
    normalise: (t) => { const w = parseWeek(t); return w ? formatWeek(w.year, w.week) : null; },
    range: (t) => { const w = parseWeek(t); return w ? weekRange(w.year, w.week) : null; },
  },
  FORTNIGHT: {
    sentence: "two weeks such as 2026W07-W08, starting on an odd week",
    normalise: (t) => { const w = parseFortnight(t); return w ? formatFortnight(w.year, w.week) : null; },
    range: (t) => { const w = parseFortnight(t); return w ? fortnightRange(w.year, w.week) : null; },
  },
  MONTH: {
    sentence: "a month such as 2026-03",
    normalise: (t) => { const m = parseMonth(t); return m ? formatMonth(m.year, m.month) : null; },
    range: (t) => { const m = parseMonth(t); return m ? monthRange(m.year, m.month) : null; },
  },
};

const period = (kind: keyof typeof PERIOD_KINDS): FieldTypeDef => ({
  asks: true,
  validate(f, raw, ctx) {
    const value = PERIOD_KINDS[kind].normalise(String(raw));
    return value ? ok(value) : bad(at(f, ctx), `${f.label} must be ${PERIOD_KINDS[kind].sentence}.`, "DATE", { label: f.label });
  },
});

export const PERIOD_FIELD_TYPES = { WEEK: period("WEEK"), FORTNIGHT: period("FORTNIGHT"), MONTH: period("MONTH") } as const;
