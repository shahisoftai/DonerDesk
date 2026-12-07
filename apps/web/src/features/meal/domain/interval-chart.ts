/**
 * A chart of estimates with their error bars (Phase 70): one row per estimate, a dot at the value and a whisker from the low to the high end of
 * its interval. Only figures that have an interval are drawn (a missing one is left out, never drawn at 0). Pure: the screen only draws what this returns.
 */
export interface IntervalPoint { label: string; value: number; low: number; high: number; /** A small sample: drawn hollow, so it is not read as firmly as a large one. */ illustrative?: boolean }
export interface IntervalRow { label: string; y: number; x: number; xLow: number; xHigh: number; illustrative: boolean; description: string }
export interface IntervalLayout { width: number; height: number; plot: { left: number; right: number; top: number; bottom: number }; ticks: Array<{ x: number; label: string }>; zeroX: number | null; rows: IntervalRow[]; domain: [number, number] }

export interface IntervalOptions { /** A fixed axis (shares run 0 to 1). Otherwise the axis fits every whisker and includes zero. */ domain?: [number, number]; format: (n: number) => string; width?: number; rowHeight?: number; labelWidth?: number; /** Words for a row's description in the person's language; English when absent. */ describe?: (p: IntervalPoint) => string }

const niceStep = (span: number) => { const raw = span / 4; const mag = 10 ** Math.floor(Math.log10(raw)); const n = raw / mag; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag; };

export function layoutIntervals(points: ReadonlyArray<IntervalPoint>, o: IntervalOptions): IntervalLayout | null {
  const ok = points.filter((p) => [p.value, p.low, p.high].every(Number.isFinite) && p.low <= p.value + 1e-9 && p.value <= p.high + 1e-9);
  if (ok.length === 0) return null;
  const width = o.width ?? 560, rowH = o.rowHeight ?? 34, left = o.labelWidth ?? 150, right = 16, top = 8, bottom = 28;
  let [min, max] = o.domain ?? [Math.min(0, ...ok.map((p) => p.low)), Math.max(0, ...ok.map((p) => p.high))];
  if (!o.domain) { const pad = (max - min) * 0.08 || 1; min = min < 0 ? min - pad : 0; max = max > 0 ? max + pad : 0; }
  if (max === min) max = min + 1;
  const x = (v: number) => left + ((Math.min(Math.max(v, min), max) - min) / (max - min)) * (width - left - right);
  const step = o.domain ? (max - min) / 4 : niceStep(max - min);
  const ticks: IntervalLayout["ticks"] = [];
  for (let t = Math.ceil(min / step - 1e-9) * step; t <= max + 1e-9; t += step) ticks.push({ x: x(t), label: o.format(Math.abs(t) < 1e-9 ? 0 : t) });
  const rows = ok.map((p, i): IntervalRow => ({
    label: p.label, y: top + i * rowH + rowH / 2, x: x(p.value), xLow: x(p.low), xHigh: x(p.high), illustrative: p.illustrative === true,
    description: o.describe ? o.describe(p) : `${p.label}: ${o.format(p.value)}, likely between ${o.format(p.low)} and ${o.format(p.high)}${p.illustrative ? " (a small group, so only a rough guide)" : ""}`,
  }));
  return { width, height: top + ok.length * rowH + bottom, plot: { left, right: width - right, top, bottom: top + ok.length * rowH }, ticks, zeroX: min < 0 && max > 0 ? x(0) : null, rows, domain: [min, max] };
}
