export type RepeatPeriodKey = "" | "DAY" | "WEEK" | "MONTH" | "QUARTER" | "YEAR";
/** "Only one … per …": the questions that must differ between records, and (optionally) the period a date question puts them in. */
export interface NoRepeatDraft { id: string; fields: string[]; dateField: string; period: RepeatPeriodKey }
export const PERIOD_LABEL: Record<Exclude<RepeatPeriodKey, "">, string> = { DAY: "day", WEEK: "week", MONTH: "month", QUARTER: "quarter", YEAR: "year" };

/** The rule as a plain sentence, so the person reads what will be refused. */
export function noRepeatSentence(r: NoRepeatDraft, label: (k: string) => string): string {
  const names = r.fields.map(label).join(" and ") || "…";
  return `Only one record for the same ${names}${r.period && r.dateField ? ` in the same ${PERIOD_LABEL[r.period]} of ${label(r.dateField)}` : ""}.`;
}
