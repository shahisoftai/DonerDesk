import type { DataSheet } from "../reporting/data-sheet.js";

/** Rows for the feed. A figure that is not recorded is null, never 0, and text that is not a number is null, never a guess. */
export const odataNumber = (v: string | number | null | undefined): number | null => {
  if (v === null || v === undefined) return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  const t = v.trim().replace(/,/g, "");
  if (t === "" || !/^-?\d+(\.\d+)?$/.test(t)) return null;
  return Number(t);
};
const day = (iso: string | undefined): string | null => (iso && /^\d{4}-\d{2}-\d{2}/.test(iso) ? iso.slice(0, 10) : null);

export type ProjectRow = { ProjectId: string; Code: string; Title: string; Donor: string; Country: string; Sector: string; Status: string; StartDate: string | null; EndDate: string | null };
export const odataProjectRow = (p: { id: string; code: string; title: string; donor: string; country: string; sector: string; status: string; startDate: string; endDate: string }): ProjectRow => ({
  ProjectId: p.id, Code: p.code, Title: p.title, Donor: p.donor, Country: p.country, Sector: p.sector, Status: p.status, StartDate: day(p.startDate), EndDate: day(p.endDate),
});

export function odataIndicatorRows(projectId: string, sheet: Pick<DataSheet, "indicators">) {
  return sheet.indicators.map((i) => ({
    IndicatorId: i.id, ProjectId: projectId, Code: i.code, Name: i.name, Level: i.level, Type: i.type, Unit: i.unit ?? null, Baseline: odataNumber(i.baseline), Target: odataNumber(i.target), IsRate: i.isRate, LowerIsBetter: i.lowerIsBetter ?? false,
  }));
}

/** One row per indicator and period that has a cell. A period nobody entered anything for has no row (an empty feed is not a feed of zeros). */
export function odataIndicatorValueRows(projectId: string, sheet: Pick<DataSheet, "indicators" | "periods" | "cells">) {
  const ind = new Map(sheet.indicators.map((i) => [i.id, i]));
  const per = new Map(sheet.periods.map((p) => [p.id, p]));
  const rows = [];
  for (const c of sheet.cells) {
    const i = ind.get(c.indicatorId), p = per.get(c.periodId);
    if (!i || !p) continue;
    rows.push({
      IndicatorId: i.id, PeriodId: p.id, ProjectId: projectId, IndicatorCode: i.code, IndicatorName: i.name, Unit: i.unit ?? null, PeriodLabel: p.label, PeriodStart: day(p.start), PeriodEnd: day(p.end),
      PeriodValue: c.notApplicable ? null : odataNumber(c.periodValue), CumulativeValue: c.notApplicable ? null : odataNumber(c.cumulativeValue), Target: odataNumber(i.target), Status: c.status, NotApplicable: c.notApplicable === true, IsRate: i.isRate,
    });
  }
  return rows;
}
