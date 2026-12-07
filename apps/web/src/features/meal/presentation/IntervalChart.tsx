import { useMealText } from "./use-meal-text";
import { layoutIntervals, type IntervalOptions, type IntervalPoint } from "../domain/interval-chart";

/** Estimates with error bars as a plain SVG: a dot and a whisker per row. Hollow dots are small groups. It always comes with the same figures in words. */
export function IntervalChart({ points, title, options }: { points: ReadonlyArray<IntervalPoint>; title: string; options: IntervalOptions }) {
  const { t } = useMealText();
  const l = layoutIntervals(points, { ...options, describe: (p) => t(p.illustrative ? "meal.chart.pointSmall" : "meal.chart.point", { label: p.label, value: options.format(p.value), low: options.format(p.low), high: options.format(p.high) }) });
  if (!l) return null;
  return (
    <figure className="mt-2">
      <svg role="img" aria-label={`${title}. ${l.rows.map((r) => r.description).join(". ")}.`} viewBox={`0 0 ${l.width} ${l.height}`} className="h-auto w-full max-w-xl text-slate-700 dark:text-slate-200">
        <title>{title}</title>
        {l.ticks.map((t) => <g key={t.x}><line x1={t.x} x2={t.x} y1={l.plot.top} y2={l.plot.bottom} className="stroke-slate-200 dark:stroke-white/10" /><text x={t.x} y={l.plot.bottom + 16} textAnchor="middle" className="fill-slate-500 text-[10px]">{t.label}</text></g>)}
        {l.zeroX !== null && <line x1={l.zeroX} x2={l.zeroX} y1={l.plot.top} y2={l.plot.bottom} className="stroke-slate-400" strokeWidth={1.5} />}
        {l.rows.map((r) => (
          <g key={r.label}>
            <text x={l.plot.left - 8} y={r.y + 4} textAnchor="end" className="fill-current text-[11px]">{r.label}</text>
            <line x1={r.xLow} x2={r.xHigh} y1={r.y} y2={r.y} className="stroke-brand-600 dark:stroke-brand-300" strokeWidth={2} />
            <line x1={r.xLow} x2={r.xLow} y1={r.y - 5} y2={r.y + 5} className="stroke-brand-600 dark:stroke-brand-300" strokeWidth={2} />
            <line x1={r.xHigh} x2={r.xHigh} y1={r.y - 5} y2={r.y + 5} className="stroke-brand-600 dark:stroke-brand-300" strokeWidth={2} />
            <circle cx={r.x} cy={r.y} r={5} strokeWidth={2} className={r.illustrative ? "fill-white stroke-brand-600 dark:fill-slate-900 dark:stroke-brand-300" : "fill-brand-600 stroke-brand-600 dark:fill-brand-300 dark:stroke-brand-300"}><title>{r.description}</title></circle>
          </g>
        ))}
      </svg>
      <figcaption className="text-xs text-slate-500">{t("meal.chart.caption")}</figcaption>
    </figure>
  );
}
