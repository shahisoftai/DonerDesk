import type { PlainDate } from "../workplan/plain-date.js";

/**
 * A results fragment in IATI 2.03 form: the project's results, indicators, baselines, targets and actuals. It is not a whole activity file
 * (reporting organisation, status, participating organisations and budgets are not held here); it is meant to be merged into one.
 */
export interface IatiPeriod { start: PlainDate; end: PlainDate; target: number | null; actual: number | null }
export interface IatiIndicator { title: string; /** 1 unit, 2 percentage, 5 qualitative. */ measure: 1 | 2 | 5; ascending: boolean; baselineYear: number | null; baselineValue: number | null; periods: IatiPeriod[] }
export interface IatiResult { /** 1 output, 2 outcome, 3 impact, 9 other. */ type: 1 | 2 | 3 | 9; title: string; indicators: IatiIndicator[] }
export interface IatiInput { identifier: string; title: string; language?: string; results: IatiResult[] }

export const xmlEscape = (s: string): string => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);
const narrative = (s: string, lang: string) => `<narrative xml:lang="${xmlEscape(lang)}">${xmlEscape(s)}</narrative>`;
const num = (v: number) => String(Number.isInteger(v) ? v : Number(v.toFixed(6)));

export function buildIatiResults(i: IatiInput): string {
  const lang = i.language ?? "en";
  const out: string[] = [`<?xml version="1.0" encoding="UTF-8"?>`, `<iati-activities version="2.03">`, `  <iati-activity>`, `    <iati-identifier>${xmlEscape(i.identifier)}</iati-identifier>`, `    <title>${narrative(i.title, lang)}</title>`];
  for (const r of i.results) {
    out.push(`    <result type="${r.type}" aggregation-status="0">`, `      <title>${narrative(r.title, lang)}</title>`);
    for (const ind of r.indicators) {
      out.push(`      <indicator measure="${ind.measure}" ascending="${ind.ascending ? 1 : 0}">`, `        <title>${narrative(ind.title, lang)}</title>`);
      // A missing baseline is left out. It is never written as 0.
      if (ind.baselineYear !== null && ind.baselineValue !== null) out.push(`        <baseline year="${ind.baselineYear}" value="${num(ind.baselineValue)}"/>`);
      for (const p of ind.periods) {
        out.push(`        <period>`, `          <period-start iso-date="${p.start}"/>`, `          <period-end iso-date="${p.end}"/>`);
        if (p.target !== null) out.push(`          <target value="${num(p.target)}"/>`);
        if (p.actual !== null) out.push(`          <actual value="${num(p.actual)}"/>`);
        out.push(`        </period>`);
      }
      out.push(`      </indicator>`);
    }
    out.push(`    </result>`);
  }
  out.push(`  </iati-activity>`, `</iati-activities>`);
  return out.join("\n") + "\n";
}
