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

/* ---------- Phase 72.11: lists ---------- */
export interface FeedList { id: string; name: string; noun?: string | undefined; definition: { fields: ReadonlyArray<{ key: string; label: string; type: string; options?: ReadonlyArray<{ value: string; label: string }> | undefined; list?: string | undefined }> } }
export interface FeedEntry { id: string; label: string; state: string; version: number; updatedAt: string | Date; values: Readonly<Record<string, unknown>> }

export const odataListRows = (lists: ReadonlyArray<FeedList>) => lists.map((l) => ({ ListId: l.id, Name: l.name, Noun: l.noun ?? null, Questions: l.definition.fields.filter((f) => f.type !== "SECTION" && f.type !== "NOTE").length }));

export const odataEntryRows = (list: FeedList, entries: ReadonlyArray<FeedEntry>) => entries.map((e) => ({
  EntryId: e.id, ListId: list.id, ListName: list.name, Label: e.label, State: e.state, Version: e.version, UpdatedAt: e.updatedAt instanceof Date ? e.updatedAt.toISOString() : String(e.updatedAt),
}));

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * One row per answer. A chosen entry shows its name in Text when the name is known to this feed (`names`), and its id in LinkedEntryId; a
 * choice shows its option's words; a number question fills Number; a date fills Date; Yes/No fills YesNo. Anything not answered has no row.
 */
export function odataAnswerRows(list: FeedList, entries: ReadonlyArray<FeedEntry>, names: ReadonlyMap<string, string>) {
  const rows: Array<Record<string, unknown>> = [];
  for (const e of entries) {
    for (const f of list.definition.fields) {
      const raw = e.values[f.key];
      if (raw === undefined || raw === null || raw === "" || f.type === "SECTION" || f.type === "NOTE" || f.type === "REPEAT" || f.type === "GRID" || f.type === "FILE" || f.type === "SIGNATURE") continue;
      const base = { EntryId: e.id, QuestionKey: f.key, ListId: list.id, ListName: list.name, Question: f.label, Type: f.type };
      const empty = { Text: null, Number: null, Date: null, YesNo: null, LinkedEntryId: null };
      (Array.isArray(raw) ? raw : [raw]).forEach((v, i) => {
        const row = { ...base, Position: i, ...empty } as Record<string, unknown>;
        if (f.type === "NUMBER" || f.type === "CALCULATED") row.Number = odataNumber(typeof v === "number" ? v : String(v));
        else if (f.type === "DATE") { row.Date = ISO_DAY.test(String(v)) ? String(v) : null; row.Text = String(v); }
        else if (f.type === "YES_NO") row.YesNo = v === true || v === "yes";
        else if (f.type === "REFERENCE" || f.type === "MULTI_REFERENCE") { row.LinkedEntryId = String(v); row.Text = names.get(String(v)) ?? null; }
        else if (f.type === "SELECT" || f.type === "MULTI_SELECT") row.Text = f.options?.find((o) => o.value === v)?.label ?? String(v);
        else row.Text = typeof v === "object" ? null : String(v);
        rows.push(row);
      });
    }
  }
  return rows;
}

/* ---------- Phase 74.4: forms ---------- */
export interface FeedForm { id: string; projectId: string; name: string; columns: ReadonlyArray<{ id: string; label: string; kind: string }> }

export const odataFormRows = (forms: ReadonlyArray<FeedForm>) => forms.map((f) => ({ FormId: f.id, ProjectId: f.projectId, Name: f.name, Columns: f.columns.length }));

const NUMERIC_KINDS = new Set(["COUNT", "AMOUNT", "RATE"]);

/** One row per answered column of each record; `rows` is what the forms API returns (a gap is null or absent, and has no row). */
export function odataFormAnswerRows(form: Pick<FeedForm, "id" | "name" | "columns">, rows: ReadonlyArray<Readonly<Record<string, unknown>>>, offset = 0) {
  const out: Array<Record<string, unknown>> = [];
  rows.forEach((values, i) => {
    for (const c of form.columns) {
      const raw = values[c.id];
      if (raw === undefined || raw === null || raw === "") continue;
      const row: Record<string, unknown> = { FormId: form.id, Row: offset + i + 1, ColumnId: c.id, FormName: form.name, Question: c.label, Kind: c.kind, Text: null, Number: null, Date: null, YesNo: null };
      if (NUMERIC_KINDS.has(c.kind)) row.Number = odataNumber(typeof raw === "number" ? raw : String(raw));
      else if (c.kind === "FLAG") row.YesNo = raw === true || String(raw).toLowerCase() === "yes";
      else { row.Text = String(raw); if (c.kind === "DATE" && ISO_DAY.test(String(raw))) row.Date = String(raw); }
      out.push(row);
    }
  });
  return out;
}
