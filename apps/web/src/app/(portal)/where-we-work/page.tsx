import Link from "next/link";
import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { InlineError } from "@/components/feedback/PageState";
import { PortfolioOverviewSchema } from "@/lib/server/schemas";
import { loadPortfolioMap } from "@/features/dashboard/application/portfolio-map-read-model";
import { PortfolioMapPanel } from "@/features/dashboard/presentation/PortfolioMapPanel";
import { WhereWeWorkSchema } from "@/lib/server/schemas-place-tree";
import { WHERE_LEVELS, levelOf, whereSummary } from "@/features/places/domain/where-levels";

import { Tx } from "@/components/i18n/Tx";
export const dynamic = "force-dynamic";

/**
 * Where we work (Phase 56): the organisation's map of its work, derived from every project's areas and the places its work happened. Nobody
 * keeps it up to date by hand. Only projects the viewer may see are counted.
 */
export default async function OrganisationWhereWeWorkPage({ searchParams }: { searchParams: Promise<{ level?: string }> }) {
  const level = levelOf((await searchParams).level);
  const ctx = await requireSession();
  const r = await gatewayRequest(`/v1/where-we-work?level=${level}`, WhereWeWorkSchema, ctx.token);
  if (!r.ok) return <InlineError title={r.error.message} referenceId={r.error.referenceId} />;
  const v = r.value;
  // The map is the Home panel, reused. A project list that cannot be read hides only the map.
  const overview = await gatewayRequest("/v1/portfolio/overview", PortfolioOverviewSchema, ctx.token);
  const map = overview.ok ? await loadPortfolioMap(ctx.token, overview.value.rows.map((x) => ({ projectId: x.projectId, title: x.title, country: x.country, band: x.delivery.band }))) : null;
  return (
    <div data-tour-id="where-we-work" className="page-stack animate-fade-in">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="page-title"><Tx s="Where we work" /></h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-600 dark:text-slate-300"><Tx s="Which projects work in each area and what they did there, from every project's areas and records. Each project chooses its own areas under Plan › Where we work." /></p>
        </div>
        <div className="flex gap-2"><Link className="btn-secondary btn-sm" href="/where-we-work/facilities"><Tx s="Facilities" /></Link>{v.canManage && <Link className="btn-secondary btn-sm" href="/where-we-work/manage"><Tx s="Manage places" /></Link>}</div>
      </div>
      <nav aria-label="Level" className="flex gap-2 text-sm">
        {WHERE_LEVELS.map((l) => <Link key={l.level} href={`/where-we-work?level=${l.level}`} aria-current={l.level === level ? "page" : undefined} className={l.level === level ? "btn-primary btn-sm" : "btn-ghost btn-sm"}>{l.label}</Link>)}
      </nav>
      {map && <section aria-label="Map of where projects work" data-testid="org-where-map"><PortfolioMapPanel data={map.data} total={map.total} /></section>}
      <p data-testid="where-summary" className="text-sm text-slate-600 dark:text-slate-300">{whereSummary(v.areas.length, v.overlaps, v.notPlacedAtLevel)}</p>
      {v.areas.length === 0 ? <p className="text-sm"><Tx s="No project has chosen areas at this level yet." /></p> : (
        <table className="w-full text-sm">
          <thead><tr className="text-xs text-slate-500"><th className="py-1 text-start"><Tx s="Area" /></th><th className="py-1 text-start"><Tx s="Projects" /></th><th className="py-1 text-end"><Tx s="Planned" /></th><th className="py-1 text-end"><Tx s="Done" /></th></tr></thead>
          <tbody>
            {v.areas.map((a) => (
              <tr key={a.id} className="border-t border-slate-200 align-top dark:border-white/10">
                <td className="py-1.5"><Link className="link" href={`/places/${a.id}`}>{a.path}</Link></td>
                <td className="py-1.5">{a.projects.map((p, i) => <span key={p.id}>{i > 0 && ", "}<Link className="link-quiet" href={`/projects/${p.id}/places`}>{p.title}</Link></span>)}</td>
                <td className="py-1.5 text-end tabular-nums">{a.plannedActivities}</td>
                <td className="py-1.5 text-end tabular-nums">{a.activities}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {v.projectsWithoutAreas.length > 0 && (
        <section className="space-y-1 text-sm">
          <h2 className="section-title"><Tx s="Projects with no areas yet" /></h2>
          <ul className="flex flex-wrap gap-3">{v.projectsWithoutAreas.map((p) => <li key={p.id}><Link className="link" href={`/projects/${p.id}/places`}>{p.title}</Link></li>)}</ul>
        </section>
      )}
    </div>
  );
}
