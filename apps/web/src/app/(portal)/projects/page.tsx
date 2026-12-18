import Link from "next/link";
import { RowMenu } from "@/components/ui/RowMenu";
import { HoverCard } from "@/components/ui/HoverCard";
import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { ProjectsResponseSchema } from "@/lib/server/schemas";
import { InlineError, EmptyState } from "@/components/feedback/PageState";
import { Badge } from "@/components/data/Badge";
import { Pagination } from "@/components/data/Pagination";
import { projectStatusTone } from "@/lib/shared/tone";
import { PermissionGate } from "@/components/permissions/PermissionGate";
import {
  filterProjects,
  sortProjects,
  PROJECT_PAGE_SIZE,
  DEFAULT_PROJECT_FILTERS,
  type ProjectFilters,
  type PortfolioProject,
} from "@/features/projects/presentation/project-portfolio";
import { SECTOR_LABEL } from "@/lib/labels";
import { RememberFilters } from "@/components/data/RememberFilters";

import { Tx } from "@/components/i18n/Tx";
export const dynamic = "force-dynamic";

export default async function ProjectsList({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const ctx = await requireSession();
  const result = await gatewayRequest("/v1/projects", ProjectsResponseSchema, ctx.token);

  const raw = (key: string) => {
    const v = params[key];
    return typeof v === "string" ? v : "";
  };
  const filters: ProjectFilters = {
    query: raw("q") || DEFAULT_PROJECT_FILTERS.query,
    status: raw("status") || DEFAULT_PROJECT_FILTERS.status,
    sector: raw("sector") || DEFAULT_PROJECT_FILTERS.sector,
    donor: raw("donor") || DEFAULT_PROJECT_FILTERS.donor,
    country: raw("country") || DEFAULT_PROJECT_FILTERS.country,
    sort: isSort(raw("sort")) ? (raw("sort") as ProjectFilters["sort"]) : DEFAULT_PROJECT_FILTERS.sort,
    page: Math.max(1, Number.parseInt(raw("page"), 10) || 1),
    archived: raw("archived") === "true",
  };

  const projects: PortfolioProject[] = result.ok ? result.value.items : [];
  const sectors = [...new Set(projects.map((p) => p.sector).filter((s): s is string => Boolean(s)))];
  const donors = [...new Set(projects.map((p) => p.donorName).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const countries = [...new Set(projects.map((p) => p.country).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const filtered = result.ok ? filterProjects(projects, filters) : [];
  const sorted = result.ok ? sortProjects(filtered, filters.sort) : [];
  const total = sorted.length;
  const rows = result.ok ? sorted.slice((filters.page - 1) * PROJECT_PAGE_SIZE, filters.page * PROJECT_PAGE_SIZE) : [];

  const qs = (patch: Partial<ProjectFilters>) => {
    const url = new URLSearchParams();
    const next = { ...filters, ...patch };
    if (next.query) url.set("q", next.query);
    if (next.status !== "all") url.set("status", next.status);
    if (next.sector !== "all") url.set("sector", next.sector);
    if (next.donor !== "all") url.set("donor", next.donor);
    if (next.country !== "all") url.set("country", next.country);
    if (next.sort !== "deadline") url.set("sort", next.sort);
    if (next.page > 1) url.set("page", String(next.page));
    if (next.archived) url.set("archived", "true");
    return `/projects${url.toString() ? `?${url.toString()}` : ""}`;
  };

  const currentQuery = new URLSearchParams(Object.entries(params).flatMap(([k, v]): Array<[string, string]> => (typeof v === "string" ? [[k, v]] : []))).toString();

  return (
    <div className="animate-fade-in">
      <RememberFilters scope="projects" userId={ctx.userId} baseUrl="/projects" current={currentQuery} />
      <header className="flex items-center justify-between">
        <h1 className="page-title"><Tx s="Projects" /></h1>
        <PermissionGate capabilities={ctx.capabilities} capability="project.create">
          <div className="flex gap-2"><Link className="btn-secondary" href="/programmes"><Tx s="Programmes and grants" /></Link><Link className="btn-secondary" href="/portfolio"><Tx s="Portfolio dashboard" /></Link><Link className="btn-secondary" href="/portfolio/indicators"><Tx s="Indicators across projects" /></Link><Link className="btn" href="/projects/new"><Tx s="New project" /></Link></div>
        </PermissionGate>
      </header>

      <form method="get" action="/projects" className="mt-6 flex flex-wrap items-end gap-3">
        <label className="flex-1 min-w-[200px] text-xs font-medium text-slate-500 dark:text-slate-400"><Tx s="Search" /><input name="q" defaultValue={filters.query} placeholder="Title, code, donor, country" className="input mt-1" autoFocus={raw("focus") === "search"} />
        </label>
        <label className="text-xs font-medium text-slate-500 dark:text-slate-400"><Tx s="Status" /><select name="status" defaultValue={filters.status} className="input mt-1">
            <option value="all"><Tx s="All" /></option>
            {["DRAFT", "ACTIVE", "PAUSED", "COMPLETED", "ARCHIVED"].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label className="text-xs font-medium text-slate-500 dark:text-slate-400"><Tx s="Sector" /><select name="sector" defaultValue={filters.sector} className="input mt-1">
            <option value="all"><Tx s="All" /></option>
            {sectors.map((s) => <option key={s} value={s}>{SECTOR_LABEL[s] ?? s}</option>)}
          </select>
        </label>
        <label className="text-xs font-medium text-slate-500 dark:text-slate-400"><Tx s="Donor" /><select name="donor" defaultValue={filters.donor} className="input mt-1">
            <option value="all"><Tx s="All" /></option>
            {donors.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
        <label className="text-xs font-medium text-slate-500 dark:text-slate-400"><Tx s="Country" /><select name="country" defaultValue={filters.country} className="input mt-1">
            <option value="all"><Tx s="All" /></option>
            {countries.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="text-xs font-medium text-slate-500 dark:text-slate-400"><Tx s="Sort" /><select name="sort" defaultValue={filters.sort} className="input mt-1">
            <option value="deadline"><Tx s="Soonest deadline" /></option>
            <option value="title"><Tx s="Title" /></option>
            <option value="updated"><Tx s="End date" /></option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <input type="checkbox" name="archived" value="true" defaultChecked={filters.archived} className="mt-1" /><Tx s="Show archived" /></label>
        <button className="btn-secondary" type="submit"><Tx s="Apply" /></button>
        {filters.query || filters.status !== "all" || filters.sector !== "all" || filters.donor !== "all" || filters.country !== "all" || filters.archived ? (
          <Link className="btn-secondary" href="/projects"><Tx s="Clear" /></Link>
        ) : null}
      </form>

      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">{total} project{total === 1 ? "" : "s"}</p>

      {!result.ok && <div className="mt-4"><InlineError title={result.error.message} referenceId={result.error.referenceId} /></div>}

      {result.ok && rows.length === 0 && <div className="mt-4"><EmptyState><Tx s="No projects match these filters." /></EmptyState></div>}

      {result.ok && rows.length > 0 && (
        <>
          <div className="table-shell mt-4 hidden md:block">
            <table className="w-full text-sm">
              <caption className="sr-only"><Tx s="Projects" /></caption>
              <thead className="thead">
                <tr>
                  <th className="px-3 py-2 text-left"><Tx s="Project" /></th>
                  <th className="px-3 py-2 text-left"><Tx s="Donor" /></th>
                  <th className="px-3 py-2 text-left"><Tx s="Status" /></th>
                  <th className="px-3 py-2 text-left"><Tx s="Days left" /></th>
                  <th className="w-10 px-3 py-2"><span className="sr-only"><Tx s="Actions" /></span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id} className="trow">
                    <td className="px-3 py-2"><HoverCard trigger={<Link className="link-quiet" href={`/projects/${p.id}`} prefetch={false}>{p.title}</Link>}>
                      <span className="block font-semibold text-slate-900 dark:text-white">{p.title}</span>
                      <span className="mt-1 block text-xs text-slate-500">{[p.projectCode, p.donorName, p.country].filter(Boolean).join(" · ")}</span>
                      <span className="mt-2 block">{p.status.toLowerCase()} · {p.reportingFrequency.replace(/_/g, " ").toLowerCase()} reporting · {p.daysRemaining} days left</span>
                    </HoverCard><div className="text-xs text-slate-400">{p.country} · {p.sector ? (SECTOR_LABEL[p.sector] ?? p.sector) : "—"}</div></td>
                    <td className="px-3 py-2">{p.donorName}</td>
                    <td className="px-3 py-2"><Badge tone={projectStatusTone(p.status)}>{p.status}</Badge></td>
                    <td className="px-3 py-2">{p.daysRemaining}</td>
                    <td className="px-3 py-2 text-end">
                      <RowMenu label={p.title} actions={[
                        { label: "Open", href: `/projects/${p.id}` },
                        { label: "Results framework", href: `/projects/${p.id}/logframe` },
                        { label: "Enter data", href: `/projects/${p.id}/enter` },
                        { label: "Reports", href: `/projects/${p.id}/reports` },
                        { label: "Project settings", href: `/projects/${p.id}/settings` },
                      ]} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 grid gap-3 md:hidden">
            {rows.map((p) => (
              <Link key={p.id} href={`/projects/${p.id}`} prefetch={false} className="card transition hover:border-brand-400/40 dark:hover:border-brand-400/30">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-medium">{p.title}</span>
                  <Badge tone={projectStatusTone(p.status)}>{p.status}</Badge>
                </div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{p.donorName} · {p.country}</div>
                <div className="mt-2 text-xs text-slate-400"><Tx s="{daysRemaining} days remaining" v={{ daysRemaining: p.daysRemaining }} /></div>
              </Link>
            ))}
          </div>
          <div className="mt-4">
            <Pagination page={filters.page} pageSize={PROJECT_PAGE_SIZE} total={total} basePath={qs({})} />
          </div>
        </>
      )}
    </div>
  );
}

function isSort(v: string): v is ProjectFilters["sort"] {
  return v === "updated" || v === "deadline" || v === "title";
}
