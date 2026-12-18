import Link from "next/link";
import { Badge } from "@/components/data/Badge";
import { getTranslator } from "@/lib/server/locale";
import { dateText } from "../home-text";
import { workItemHref, workItemMeta, workItemTitle } from "@/features/work-items/presentation/work-items-view";
import { NotificationsList, Panel, QuickLinks } from "../HomeParts";
import { DeliverySparkline, StatList } from "../HomeWidgets";
import type { PortfolioHomeData } from "../../application/portfolio-home-model";

const sum = (d: PortfolioHomeData, pick: (r: PortfolioHomeData["rows"][number]) => number) => d.rows.reduce((n, r) => n + pick(r), 0);
const workCount = (d: PortfolioHomeData, kind: string) => (d.work.ok ? String(d.items.filter((i) => i.kind === kind).length) : "—");

export async function DeliveryPanel(d: PortfolioHomeData) {
  if (!d.overview.ok) return null;
  const { t } = await getTranslator();
  const late = sum(d, (r) => r.delivery.lateActivities);
  return (
    <Panel title={t("home.panel.delivery")} href="/inbox" linkLabel={t("home.panel.workPlanLink")}>
      <div className="mb-3"><DeliverySparkline points={d.extra.deliveryWeeks} /></div>
      <StatList rows={[
        { label: t("home.stat.lateActivities"), value: String(late), href: "/inbox", tone: late > 0 ? "danger" : undefined },
        { label: t("home.stat.activitiesToReview"), value: workCount(d, "activity"), href: "/inbox?type=activity" },
        { label: t("home.stat.projectsDelayed"), value: String(d.rows.filter((r) => r.delivery.band === "OFF_TRACK" || r.delivery.band === "AT_RISK").length), href: "/portfolio" },
      ]} />
    </Panel>
  );
}

export async function DataEvidencePanel(d: PortfolioHomeData) {
  if (!d.overview.ok) return null;
  const { t } = await getTranslator();
  const overdue = sum(d, (r) => r.delivery.valuesOverdue);
  const files = d.snapshot.pendingEvidence.ok && d.snapshot.pendingEvidence.value !== null ? String(d.snapshot.pendingEvidence.value) : "—";
  return (
    <Panel title={t("home.panel.data")} href="/portfolio/indicators" linkLabel={t("home.panel.indicatorsLink")}>
      <StatList rows={[
        { label: t("home.stat.valuesOverdue"), value: String(overdue), href: "/portfolio/indicators", tone: overdue > 0 ? "warning" : undefined },
        { label: t("home.stat.filesToVerify"), value: files, href: "/evidence" },
        { label: t("home.stat.blockers"), value: workCount(d, "checklist"), href: "/compliance" },
      ]} />
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{t("home.panel.data.note")}</p>
    </Panel>
  );
}

export async function YourWorkPanel(d: PortfolioHomeData) {
  if (d.items.length === 0) return null;
  const { t } = await getTranslator();
  return (
    <Panel title={t("home.panel.yourWork")} href="/inbox" linkLabel={t("home.panel.viewAll")}>
      <ul className="space-y-2">
        {d.items.slice(0, 4).map((i) => (
          <li key={`${i.kind}-${i.id}`}>
            <Link href={workItemHref(i)} className="card block transition hover:border-brand-400/40">
              <Badge tone="info" className="mr-2">{i.kind}</Badge><span className="text-sm font-medium">{workItemTitle(i)}</span>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{workItemMeta(i)}</div>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export async function NotificationsPanel(d: PortfolioHomeData) {
  if (d.notifications.length === 0) return null;
  const { t } = await getTranslator();
  return <Panel title={t("home.panel.notifications")} href="/inbox?tab=updates" linkLabel={t("home.panel.openInbox")}><NotificationsList items={d.notifications} /></Panel>;
}

export async function GrantsPanel(d: PortfolioHomeData) {
  if (!d.director || d.grants.length === 0) return null;
  const tr = await getTranslator();
  const { t } = tr;
  return (
    <Panel title={t("home.panel.grants")} href="/programmes" linkLabel={t("home.panel.programmesLink")}>
      <div className="grid gap-3 sm:grid-cols-2">
        {d.grants.slice(0, 6).map((g) => (
          <Link key={g.id} href="/programmes" className="card min-w-0 transition hover:border-brand-400/40">
            <div className="break-words text-sm font-medium leading-5">{g.title}</div>
            <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{g.donorName}{g.endDate ? ` · ${t("home.grant.ends", { date: dateText(tr, g.endDate) })}` : ""}</div>
            {g.amount && <div className="mt-2 text-sm tabular-nums">{g.currency ?? ""} {Number(g.amount).toLocaleString()}</div>}
          </Link>
        ))}
      </div>
    </Panel>
  );
}

export function QuickLinksPanel(d: PortfolioHomeData) {
  return <QuickLinks links={[...d.links]} />;
}
