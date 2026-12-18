import Link from "next/link";
import { Badge } from "@/components/data/Badge";
import { Panel } from "../HomeParts";
import { DeadlineTiles, PaceBar, PaceLegend as PaceLegendBar, PipelineBoard, ResultsBars, RisksList } from "../HomeWidgets";
import { FilterNote } from "../ProjectBreakdown";
import { getTranslator } from "@/lib/server/locale";
import { dueText } from "../home-text";
import type { PortfolioHomeData } from "../../application/portfolio-home-model";

const BAND_TONE = { ON_TRACK: "success", AT_RISK: "warning", OFF_TRACK: "danger", NO_PLAN: "neutral" } as const;
/** Home shows the most pressing projects; the whole table is on the Portfolio page. */
export const HEALTH_ROWS_SHOWN = 5;

export async function ProjectHealthPanel(d: PortfolioHomeData) {
  if (!d.overview.ok) return null;
  const tr = await getTranslator();
  const { t } = tr;
  const { rows, shownRows, extra, filter } = d;
  return (
    <Panel title={t("home.panel.health")} href="/portfolio" linkLabel={shownRows.length > HEALTH_ROWS_SHOWN ? t("home.panel.health.all", { count: shownRows.length }) : t("home.panel.openPortfolio")}>
      <FilterNote shown={shownRows.length} total={rows.length} filter={filter} />
      {rows.length > 0 && <PaceLegendBar />}
      {rows.length === 0 ? (
        <p className="card text-sm text-slate-600 dark:text-slate-300">{t("home.panel.health.empty")} <Link className="font-medium text-brand-600 hover:underline dark:text-brand-400" href="/projects/new">{t("home.panel.health.create")}</Link>.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200/70 bg-white dark:border-white/10 dark:bg-white/[0.03]">
          <table className="w-full min-w-[600px] text-sm">
            <thead>
              <tr className="text-left text-[10px] uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
                <th className="px-3 py-2 font-medium">{t("home.th.project")}</th><th className="px-3 py-2 font-medium">{t("home.th.delivery")}</th><th className="px-3 py-2 font-medium">{t("home.th.results")}</th><th className="px-3 py-2 font-medium">{t("home.th.budget")}</th><th className="px-3 py-2 font-medium">{t("home.th.risks")}</th><th className="px-3 py-2 font-medium">{t("home.th.nextReport")}</th>
              </tr>
            </thead>
            <tbody>
              {shownRows.slice(0, HEALTH_ROWS_SHOWN).map((r) => {
                const insight = extra.insights.get(r.projectId);
                return (
                  <tr key={r.projectId} className="border-t border-slate-200/70 hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5">
                    <td className="px-3 py-2.5"><Link href={`/projects/${r.projectId}`} className="block font-medium hover:underline">{r.title}</Link><span className="text-xs text-slate-500 dark:text-slate-400">{r.donorName} · {r.country}</span></td>
                    <td className="px-3 py-2.5"><Badge tone={BAND_TONE[r.delivery.band]}>{t(`home.band.${r.delivery.band}`)}</Badge>{r.delivery.reason && <div className="mt-1 max-w-[220px] text-xs text-slate-500 dark:text-slate-400">{r.delivery.reason}</div>}</td>
                    <td className="px-3 py-2.5">{insight ? <PaceBar reading={insight.results} tone="results" /> : <span className="text-xs text-slate-400">—</span>}</td>
                    <td className="px-3 py-2.5">{insight ? <PaceBar reading={insight.budget} tone="budget" /> : <span className="text-xs text-slate-400">—</span>}</td>
                    <td className="px-3 py-2.5 tabular-nums">{r.risks.open}{r.risks.high > 0 && <span className="ml-1 text-xs text-danger-600 dark:text-danger-400">{t("home.risks.serious", { count: r.risks.high })}</span>}</td>
                    <td className="px-3 py-2.5">{r.reporting ? <Link href={`/projects/${r.projectId}/reports/${r.reporting.periodId}`} className="hover:underline"><span className={r.reporting.daysUntil < 0 ? "font-medium text-danger-600 dark:text-danger-400" : ""}>{dueText(tr, r.reporting.daysUntil)}</span><span className="block text-xs text-slate-500 dark:text-slate-400">{t("home.deadline.ready", { score: r.reporting.readinessScore })}</span></Link> : <span className="text-xs text-slate-500 dark:text-slate-400">{t("home.report.none")}</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}

export async function UpcomingReportsPanel(d: PortfolioHomeData) {
  if (!d.overview.ok) return null;
  if (d.upcoming.length === 0) return null;
  const { t } = await getTranslator();
  return <Panel title={t("home.panel.upcoming")} href="/reports" linkLabel={t("home.panel.allReports")}><DeadlineTiles items={d.upcoming} /></Panel>;
}

export async function PipelinePanel(d: PortfolioHomeData) {
  if (!d.overview.ok) return null;
  if (d.extra.periods.length === 0) return null;
  const { t } = await getTranslator();
  return <Panel title={t("home.panel.pipeline")} href="/reports" linkLabel={t("home.panel.allReports")}><PipelineBoard periods={d.extra.periods} /></Panel>;
}

export async function RisksPanel(d: PortfolioHomeData) {
  if (!d.overview.ok) return null;
  if (d.extra.risks.length === 0) return null;
  const { t } = await getTranslator();
  return <Panel title={t("home.panel.risks")} href="/portfolio" linkLabel={t("home.panel.portfolioLink")}><RisksList risks={d.extra.risks} /></Panel>;
}

export async function ResultsPanel(d: PortfolioHomeData) {
  if (!d.overview.ok) return null;
  if (d.rows.length === 0) return null;
  const { t } = await getTranslator();
  return (
    <Panel title={t("home.panel.results")} href="/portfolio/indicators" linkLabel={t("home.panel.indicatorsLink")}>
      <ResultsBars rows={d.rows.slice(0, 6).map((r) => ({ projectId: r.projectId, title: r.title, reading: d.extra.insights.get(r.projectId)?.results ?? { value: null, timeElapsed: 0, ahead: null } }))} />
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{t("home.panel.results.note")}</p>
    </Panel>
  );
}
