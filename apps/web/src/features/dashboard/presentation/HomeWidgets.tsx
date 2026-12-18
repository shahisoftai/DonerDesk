import Link from "next/link";
import { Badge } from "@/components/data/Badge";
import { getTranslator } from "@/lib/server/locale";
import { dateText, dueText } from "./home-text";
import { dateTile, urgencyTone, type PaceReading, type UpcomingReport, type WeekPoint } from "../domain/home-derive";
import type { HomeInsights } from "../application/home-insights";
import type { ProjectDeadline } from "../application/dashboard-read-model";
import { pipelineBoard } from "../domain/home-derive";

/** A bar with a tick for the share of time that has passed. A missing value is a dashed track, never an empty bar. */
export async function PaceBar({ reading, tone }: { reading: PaceReading; tone: "results" | "budget" }) {
  const { t } = await getTranslator();
  const fill = tone === "results" ? "bg-[var(--viz-1)]" : "bg-[var(--viz-2)]";
  if (reading.value === null) return <span className="text-xs text-slate-400 dark:text-slate-500">{t("home.pace.notMeasured")}</span>;
  return (
    <div className="min-w-[110px]" title={t("home.pace.title", { value: reading.value, elapsed: reading.timeElapsed })}>
      <div className="relative h-2 rounded-full bg-[var(--tile-border)]" role="img" aria-label={t("home.pace.aria", { value: reading.value, elapsed: reading.timeElapsed })}>
        <div className={`h-full rounded-full ${fill}`} style={{ width: `${reading.value}%` }} />
        <div className="absolute -top-1 -bottom-1 w-0.5 rounded bg-[var(--tile-title)]" style={{ left: `${reading.timeElapsed}%` }} />
      </div>
      <div className="mt-1 flex justify-between text-[11px] tabular-nums text-[var(--tile-meta)]"><span>{reading.value}%</span><span>{t("home.pace.time", { elapsed: reading.timeElapsed })}</span></div>
    </div>
  );
}

export async function PaceLegend() {
  const { t } = await getTranslator();
  return (
    <p className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
      <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm bg-[var(--viz-1)] align-[-1px]" />{t("home.legend.results")}</span>
      <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm bg-[var(--viz-2)] align-[-1px]" />{t("home.legend.budget")}</span>
      <span><i className="mr-1.5 inline-block h-3 w-0.5 bg-[var(--tile-title)] align-[-2px]" />{t("home.legend.time")}</span>
    </p>
  );
}

export async function DeadlineTiles({ items }: { items: ReadonlyArray<UpcomingReport> }) {
  const tr = await getTranslator();
  const { t } = tr;
  if (items.length === 0) return <p className="text-sm text-slate-500 dark:text-slate-400">{t("home.deadlines.empty")}</p>;
  return (
    <ul className="space-y-1">
      {items.map((u) => {
        const tile = dateTile(u.deadline);
        return (
          <li key={u.periodId}>
            <Link href={`/projects/${u.projectId}/reports/${u.periodId}`} className="grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-3 rounded-lg p-2 transition hover:bg-slate-100 dark:hover:bg-white/5">
              <span className="rounded-md bg-slate-100 py-1 text-center leading-tight dark:bg-white/10"><b className="block text-base tabular-nums">{tile.day}</b><span className="text-[10px] uppercase tracking-wide text-slate-500 dark:text-slate-400">{tile.month}</span></span>
              <span className="min-w-0"><span className="block break-words text-sm font-medium leading-5">{u.title}</span><span className="block text-xs text-slate-500 dark:text-slate-400">{t("home.deadline.ready", { score: u.readinessScore })}</span></span>
              <Badge tone={urgencyTone(u.daysUntil)}>{dueText(tr, u.daysUntil)}</Badge>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export async function PipelineBoard({ periods }: { periods: HomeInsights["periods"] }) {
  const tr = await getTranslator();
  const { t } = tr;
  const stages = pipelineBoard(periods, 2);
  return (
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      {stages.map((s) => (
        <div key={s.stage} className="min-w-0 rounded-lg bg-slate-100 p-3 dark:bg-white/5">
          <Link href="/reports" className="block"><span className="text-2xl font-semibold tabular-nums">{s.count}</span><span className="block text-xs text-slate-500 dark:text-slate-400">{t(`home.stage.${s.stage}`)}</span></Link>
          <ul className="mt-2 space-y-1.5">
            {s.items.map((p) => (
              <li key={p.periodId}><Link href={`/projects/${p.projectId}/reports/${p.periodId}`} className="block rounded-md border border-slate-200/70 bg-white px-2 py-1.5 text-xs transition hover:border-brand-400/40 dark:border-white/10 dark:bg-slate-900"><span className="block break-words font-medium">{p.projectTitle}</span><span className="text-slate-500 dark:text-slate-400">{dueText(tr, p.daysUntil)}</span></Link></li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export async function RisksList({ risks }: { risks: HomeInsights["risks"] }) {
  const tr = await getTranslator();
  const { t } = tr;
  if (risks.length === 0) return <p className="text-sm text-slate-500 dark:text-slate-400">{t("home.risks.empty")}</p>;
  const tone = { HIGH: "danger", MEDIUM: "warning", LOW: "success" } as const;
  return (
    <ul className="divide-y divide-slate-200/70 rounded-lg border border-slate-200/70 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-white/[0.03]">
      {risks.slice(0, 5).map((r) => (
        <li key={r.id}>
          <Link href={`/projects/${r.projectId}`} className="flex items-center justify-between gap-3 px-3 py-2.5 transition hover:bg-slate-50 dark:hover:bg-white/5">
            <span className="min-w-0"><span className="block break-words text-sm font-medium leading-5">{r.title}</span><span className="text-xs text-slate-500 dark:text-slate-400">{r.projectTitle}{r.reviewBy ? t("home.risk.review", { date: dateText(tr, r.reviewBy) }) : ""}</span></span>
            <Badge tone={tone[r.seriousness]} className="shrink-0">{t(`home.seriousness.${r.seriousness}`)}</Badge>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export async function ResultsBars({ rows }: { rows: Array<{ projectId: string; title: string; reading: PaceReading }> }) {
  const { t } = await getTranslator();
  return (
    <ul className="space-y-1">
      {rows.map((r) => (
        <li key={r.projectId}>
          <Link href={`/projects/${r.projectId}/indicators`} className="grid grid-cols-[minmax(90px,150px)_minmax(0,1fr)_44px] items-center gap-3 rounded-md px-1 py-1.5 transition hover:bg-slate-100 dark:hover:bg-white/5">
            <span className="min-w-0 break-words text-sm leading-5">{r.title}</span>
            {r.reading.value === null ? <span className="text-xs text-slate-400">{t("home.pace.notMeasured")}</span> : <span className="h-2 overflow-hidden rounded-full bg-[var(--tile-border)]"><span className="block h-full rounded-full bg-[var(--viz-1)]" style={{ width: `${r.reading.value}%` }} /></span>}
            <span className="text-right text-sm tabular-nums">{r.reading.value === null ? "—" : `${r.reading.value}%`}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function StatList({ rows }: { rows: Array<{ label: string; value: string; href: string; tone?: "danger" | "warning" }> }) {
  return (
    <ul className="divide-y divide-slate-200/70 rounded-lg border border-slate-200/70 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-white/[0.03]">
      {rows.map((r) => (
        <li key={r.label}><Link href={r.href} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm transition hover:bg-slate-50 dark:hover:bg-white/5"><span>{r.label}</span><span className={`font-semibold tabular-nums ${r.tone === "danger" ? "text-danger-600 dark:text-danger-400" : r.tone === "warning" ? "text-warning-600 dark:text-warning-400" : ""}`}>{r.value}</span></Link></li>
      ))}
    </ul>
  );
}

export type { ProjectDeadline };

/** Share of planned work finished on time, per week, for the last weeks that are over. A week with nothing judged is a gap, not a zero. */
export async function DeliverySparkline({ points }: { points: ReadonlyArray<WeekPoint> }) {
  const { t } = await getTranslator();
  const judged = points.filter((p) => p.percent !== null);
  if (judged.length === 0) return <p className="text-sm text-slate-500 dark:text-slate-400">{t("home.sparkline.empty")}</p>;
  const w = 300, h = 80, pad = 6;
  const x = (i: number) => (points.length <= 1 ? w / 2 : (i / (points.length - 1)) * w);
  const y = (v: number) => h - pad - (v / 100) * (h - pad * 2);
  const runs: Array<Array<{ i: number; v: number }>> = [];
  let run: Array<{ i: number; v: number }> = [];
  points.forEach((p, i) => {
    if (p.percent === null) { if (run.length) runs.push(run); run = []; } else run.push({ i, v: p.percent });
  });
  if (run.length) runs.push(run);
  const last = [...points].reverse().find((p) => p.percent !== null)!;
  const lastIndex = points.indexOf(last);
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={t("home.sparkline.aria", { percent: last.percent! })} className="block h-20 w-full overflow-visible">
        {[25, 50, 75].map((g) => <line key={g} x1="0" x2={w} y1={y(g)} y2={y(g)} style={{ stroke: "var(--tile-border)" }} strokeWidth="1" strokeDasharray="3 3" />)}
        {runs.map((r, k) => (
          <polyline key={k} fill="none" style={{ stroke: "var(--viz-1)" }} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" points={r.map((p) => `${x(p.i)},${y(p.v)}`).join(" ")} />
        ))}
        <circle cx={x(lastIndex)} cy={y(last.percent!)} r="4" style={{ fill: "var(--viz-1)", stroke: "var(--tile-bg)" }} strokeWidth="2" />
      </svg>
      <p className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">{t("home.sparkline.summary", { percent: last.percent!, judged: points.reduce((n, p) => n + p.judged, 0) })}</p>
    </div>
  );
}
