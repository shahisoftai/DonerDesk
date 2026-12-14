/**
 * Week, fortnight and month answers (Phase 74.5). A week is an epidemiological week: it starts on a Sunday, and week 1 of a year is the
 * first week that has at least four days in that year (the convention health reporting uses). A fortnight is two such weeks starting on
 * an odd week. Pure: parse, write, and find the days a period covers. A period is stored as text ("2026W07", "2026W07-W08", "2026-03").
 */
const pad = (n: number, w = 2) => String(n).padStart(w, "0");

const MIN_YEAR = 1000;
const MAX_YEAR = 9999;

/** The Sunday that starts epi week 1 of a year. */
function week1Start(year: number): Date {
  const jan1 = new Date(Date.UTC(year, 0, 1));
  const dow = jan1.getUTCDay(); // 0 = Sunday
  // The week containing 1 January starts on the Sunday on or before it; it is week 1 only when it has at least 4 days in the year (Jan 1 is Sun..Wed).
  const start = new Date(jan1);
  start.setUTCDate(1 - dow);
  if (dow >= 4) start.setUTCDate(start.getUTCDate() + 7); // 1 Jan is Thu..Sat: that partial week belongs to the previous year
  return start;
}

/** How many epi weeks a year has (52 or 53). */
export function weeksInYear(year: number): number {
  const span = (week1Start(year + 1).getTime() - week1Start(year).getTime()) / 86_400_000;
  return span / 7;
}

const isoDay = (d: Date): string => d.toISOString().slice(0, 10);

export interface PeriodRange { from: string; to: string }

export function parseWeek(text: string): { year: number; week: number } | null {
  const m = /^(\d{4})W(\d{1,2})$/i.exec(text.trim());
  if (!m) return null;
  const year = Number(m[1]), week = Number(m[2]);
  if (year < MIN_YEAR || year > MAX_YEAR || week < 1 || week > weeksInYear(year)) return null;
  return { year, week };
}
export const formatWeek = (year: number, week: number): string => `${year}W${pad(week)}`;

export function weekRange(year: number, week: number): PeriodRange {
  const start = week1Start(year);
  start.setUTCDate(start.getUTCDate() + (week - 1) * 7);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 6);
  return { from: isoDay(start), to: isoDay(end) };
}

/** "2026W07-W08": two weeks, the first an odd week. */
export function parseFortnight(text: string): { year: number; week: number } | null {
  const m = /^(\d{4})W(\d{1,2})-W?(\d{1,2})$/i.exec(text.trim());
  if (!m) return null;
  const first = parseWeek(`${m[1]}W${m[2]}`);
  if (!first || first.week % 2 === 0) return null;
  const second = Number(m[3]);
  // The last fortnight of a 53-week year is week 53 alone.
  const last = weeksInYear(first.year);
  if (second !== first.week + 1 && !(first.week === last && second === first.week)) return null;
  return first;
}
export const formatFortnight = (year: number, firstWeek: number): string => {
  const last = weeksInYear(year);
  return `${year}W${pad(firstWeek)}-W${pad(Math.min(firstWeek + 1, last))}`;
};
export function fortnightRange(year: number, firstWeek: number): PeriodRange {
  const a = weekRange(year, firstWeek);
  const b = weekRange(year, Math.min(firstWeek + 1, weeksInYear(year)));
  return { from: a.from, to: b.to };
}

export function parseMonth(text: string): { year: number; month: number } | null {
  const m = /^(\d{4})-(\d{1,2})$/.exec(text.trim());
  if (!m) return null;
  const year = Number(m[1]), month = Number(m[2]);
  return year >= MIN_YEAR && year <= MAX_YEAR && month >= 1 && month <= 12 ? { year, month } : null;
}
export const formatMonth = (year: number, month: number): string => `${year}-${pad(month)}`;
export function monthRange(year: number, month: number): PeriodRange {
  return { from: `${year}-${pad(month)}-01`, to: isoDay(new Date(Date.UTC(year, month, 0))) };
}
