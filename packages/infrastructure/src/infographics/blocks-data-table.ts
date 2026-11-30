import type { InfographicSectionConfig } from "@donordesk/domain";
import { fmt, framed, notReported, r, text, wrapText, type RenderCtx, type Slot } from "./kit.js";
import { chartSvg, titleFor } from "./blocks-core.js";

/**
 * A dataset block as a file holds it: the table it showed when the file was made, with a bar under the first figure column when the
 * block compared groups. A missing figure is "Not reported", never 0; text wraps and is never cut.
 */
const SIZE = 10.5;
const SHORT_PREFIX = /^Score \(%\):\s*/;

export function dataTableBlock(c: RenderCtx, section: InfographicSectionConfig, width: number): Slot {
  const title = titleFor(c, section);
  const t = section.dataTable;
  if (!t || t.columns.length === 0 || t.rows.length === 0) return notReported(c, title, width, 84);
  const { s, t: theme } = c;
  const pad = 16 * s;
  // A card: one big number with its name under it ("Not yet reported" when nothing was recorded).
  if (t.figure) {
    const big = t.figure.value === null ? c.l.notYetReported : fmt(c, t.figure.value);
    const lines = wrapText(t.figure.label, width - 2 * pad, 10.5 * s, 0);
    let body = text(c, pad, 40 * s, big, { size: (t.figure.value === null ? 15 : 34) * s, bold: true, fill: t.figure.value === null ? theme.subtle : theme.accent, ...(t.figure.value === null ? { italic: true } : {}) });
    lines.forEach((ln, k) => { body += text(c, pad, 62 * s + k * 13 * s, ln, { size: 10.5 * s, fill: theme.muted }); });
    return framed(c, undefined, width, 70 * s + lines.length * 13 * s, body);
  }
  // A picture when the file was asked for charts and the block has one; otherwise the table below.
  if (t.option) {
    const h = Math.max(220, Math.min(380, 140 + t.rows.length * 22)) * s;
    let body = chartSvg(c, t.option, pad, 10 * s, width - 2 * pad, h);
    let y = h + 20 * s;
    for (const n of t.notes) { const ls = wrapText(n, width - 2 * pad, 9 * s, 0); ls.forEach((ln, k) => { body += text(c, pad, y + k * 12 * s, ln, { size: 9 * s, fill: theme.muted }); }); y += ls.length * 12 * s + 4 * s; }
    return framed(c, title, width, y + 4 * s, body);
  }
  const inner = width - 2 * pad;
  const first = t.columns[0]!.numeric ? 0 : 1;
  const labelW = t.columns.length > 2 ? Math.min(inner * 0.32, 220 * s) : inner * 0.5;
  const figureCols = t.columns.length - first;
  const colW = (inner - (first ? labelW : 0)) / Math.max(1, figureCols);
  const x0 = (i: number): number => pad + (i < first ? 0 : labelW + (i - first) * colW);
  const w0 = (i: number): number => (i < first ? labelW : colW) - 10 * s;
  const barCol = t.bars ? t.columns.findIndex((col) => col.numeric) : -1;
  const barMax = barCol >= 0 ? Math.max(0, ...t.rows.map((row) => (typeof row[barCol] === "number" ? (row[barCol] as number) : 0))) : 0;
  const line = 13.5 * s;
  let body = "";
  let y = 22 * s;
  const heads = t.columns.map((col) => wrapText(col.label.replace(SHORT_PREFIX, ""), w0(t.columns.indexOf(col)), 9.5 * s, 0, true));
  const headLines = Math.max(...heads.map((h) => h.length));
  heads.forEach((lines, i) => lines.forEach((ln, k) => { body += text(c, t.columns[i]!.numeric ? x0(i) + w0(i) : x0(i), y + k * 12 * s, ln, { size: 9.5 * s, bold: true, fill: theme.muted, ...(t.columns[i]!.numeric ? { anchor: "end" as const } : {}) }); }));
  y += (headLines - 1) * 12 * s + 8 * s;
  body += `<line x1="${r(pad)}" y1="${r(y)}" x2="${r(width - pad)}" y2="${r(y)}" stroke="${theme.line}"/>`;
  for (const row of t.rows) {
    const cells = t.columns.map((col, i) => {
      const v = row[i] ?? null;
      return col.numeric ? [v === null ? c.l.notReported : typeof v === "number" ? fmt(c, v) : String(v)] : wrapText(v === null ? c.l.notReported : String(v), w0(i), SIZE * s, 0);
    });
    const lines = Math.max(...cells.map((x) => x.length));
    const top = y + 8 * s;
    cells.forEach((ls, i) => ls.forEach((ln, k) => {
      const missing = row[i] === null || row[i] === undefined;
      body += text(c, t.columns[i]!.numeric ? x0(i) + w0(i) : x0(i), top + 8 * s + k * line, ln, { size: SIZE * s, fill: missing ? theme.subtle : theme.ink, ...(t.columns[i]!.numeric ? { anchor: "end" as const } : {}) });
    }));
    const rowH = lines * line + 6 * s;
    const v = barCol >= 0 ? row[barCol] : null;
    if (typeof v === "number" && barMax > 0) {
      const full = w0(barCol);
      body += `<rect x="${r(x0(barCol))}" y="${r(top + rowH - 2 * s)}" width="${r(full)}" height="${r(4 * s)}" rx="${r(2 * s)}" fill="${theme.line}"/><rect x="${r(x0(barCol))}" y="${r(top + rowH - 2 * s)}" width="${r(Math.max(0, Math.min(1, v / barMax)) * full)}" height="${r(4 * s)}" rx="${r(2 * s)}" fill="${theme.accent}"/>`;
    }
    y = top + rowH + 6 * s;
    body += `<line x1="${r(pad)}" y1="${r(y)}" x2="${r(width - pad)}" y2="${r(y)}" stroke="${theme.line}"/>`;
  }
  for (const n of t.notes) {
    const ls = wrapText(n, inner, 9 * s, 0);
    ls.forEach((ln, k) => { body += text(c, pad, y + 16 * s + k * 12 * s, ln, { size: 9 * s, fill: theme.muted }); });
    y += ls.length * 12 * s + 4 * s;
  }
  return framed(c, title, width, y + 14 * s, body);
}
