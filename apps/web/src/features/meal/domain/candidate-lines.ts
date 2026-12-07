/** Figures to check, pasted as lines: "Site, Indicator code, Period, Reported figure" (comma, semicolon or tab). A figure that is empty stays unknown, never 0. Pure. */
export interface Candidate { siteKey: string; indicatorId: string; periodId: string; reported: number | null }
/** A problem with a typed line, as a code the screen translates; `problems` keeps the same thing in English for tests and logs. */
export interface LineIssue { code: "siteMissing" | "badIndicator" | "badPeriod" | "badNumber"; line: number; value: string }
export interface CandidateResult { candidates: Candidate[]; problems: string[]; issues: LineIssue[] }

export function parseCandidateLines(text: string, indicators: ReadonlyArray<{ id: string; code: string }>, periods: ReadonlyArray<{ id: string; label: string }>): CandidateResult {
  const candidates: Candidate[] = [], problems: string[] = [], issues: LineIssue[] = [];
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  lines.forEach((line, i) => {
    // The figure is everything after the third separator, so "1,200" stays one figure. A comma is read only as a thousands separator.
    const [site = "", code = "", period = "", ...rest] = line.split(/[,;\t]/).map((c) => c.trim());
    const figure = rest.join(",");
    const ind = indicators.find((x) => x.code.toLowerCase() === code.toLowerCase());
    const per = periods.find((p) => p.label.toLowerCase() === period.toLowerCase());
    const thousands = /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(figure);
    const n = figure === "" ? null : figure.includes(",") && !thousands ? Number.NaN : Number(figure.replace(/,/g, ""));
    if (!site) { problems.push(`Line ${i + 1}: the site is missing.`); issues.push({ code: "siteMissing", line: i + 1, value: "" }); }
    else if (!ind) { problems.push(`Line ${i + 1}: “${code}” is not an indicator code of this project.`); issues.push({ code: "badIndicator", line: i + 1, value: code }); }
    else if (!per) { problems.push(`Line ${i + 1}: “${period}” is not one of this project's periods.`); issues.push({ code: "badPeriod", line: i + 1, value: period }); }
    else if (n !== null && !Number.isFinite(n)) { problems.push(`Line ${i + 1}: “${figure}” is not a clear number. Write 1200 or 1,200, and a decimal with a point.`); issues.push({ code: "badNumber", line: i + 1, value: figure }); }
    else candidates.push({ siteKey: site, indicatorId: ind.id, periodId: per.id, reported: n });
  });
  return { candidates, problems, issues };
}
