import { getTranslator } from "@/lib/server/locale";
import { HomeFinance } from "@/features/finance/presentation/HomeFinance";
import { HomeCard, Panel } from "../HomeParts";
import { PortfolioMapPanel } from "../PortfolioMapPanel";
import { ProjectBreakdown } from "../ProjectBreakdown";
import { reportsDueWithin } from "../../domain/home-derive";
import type { PortfolioHomeData } from "../../application/portfolio-home-model";

export async function HeadlinesPanel(d: PortfolioHomeData) {
  if (!d.overview.ok || !d.totals) return null;
  const { t } = await getTranslator();
  const { rows, totals, health, snapshot } = d;
  const lateActivities = rows.reduce((n, r) => n + r.delivery.lateActivities, 0);
  const valuesOverdue = rows.reduce((n, r) => n + r.delivery.valuesOverdue, 0);
  const pendingEvidence = snapshot.pendingEvidence.ok && snapshot.pendingEvidence.value !== null ? String(snapshot.pendingEvidence.value) : "—";
  return (
    <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5" aria-label={t("home.headlines.aria")}>
      <HomeCard label={t("home.card.delivery")} value={t("home.card.delivery.value", { count: health.onTrack })} hint={t("home.card.delivery.hint", { atRisk: health.atRisk, offTrack: health.offTrack })} href="/portfolio" />
      <HomeCard label={t("home.card.reportsDue")} value={String(reportsDueWithin(rows, 30))} hint={totals.reportsOverdue > 0 ? t("home.card.reportsDue.overdue", { count: totals.reportsOverdue }) : t("home.card.reportsDue.none")} href="/reports" />
      <HomeCard label={t("home.card.risks")} value={String(totals.openRisks)} hint={t("home.card.risks.hint", { count: totals.highRisks })} href="/portfolio" />
      <HomeCard label={t("home.card.evidence")} value={pendingEvidence} hint={t("home.card.evidence.hint")} href="/evidence" />
      <HomeCard label={t("home.card.lateActivities")} value={String(lateActivities)} hint={t("home.card.lateActivities.hint", { count: valuesOverdue })} href="/inbox" />
    </section>
  );
}

export function FundingPanel(d: PortfolioHomeData) {
  return d.finance.ok ? HomeFinance({ f: d.finance.value }) : null;
}

export async function MapPanel(d: PortfolioHomeData) {
  if (!d.portfolioMap || d.rows.length === 0) return null;
  const { t } = await getTranslator();
  return <Panel title={t("home.panel.map")} href="/portfolio" linkLabel={t("home.panel.openPortfolio")}><PortfolioMapPanel data={d.portfolioMap.data} total={d.portfolioMap.total} /></Panel>;
}

export async function BreakdownsPanel(d: PortfolioHomeData) {
  if (!d.overview.ok || d.rows.length === 0) return null;
  const { t } = await getTranslator();
  return <Panel title={t("home.panel.breakdowns")} href="/portfolio" linkLabel={t("home.panel.openPortfolio")}><ProjectBreakdown rows={[...d.rows]} filter={d.filter} /></Panel>;
}
