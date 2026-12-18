import Link from "next/link";
import { MapButton } from "@/features/maps/presentation/MapButton";
import { requireSession, hasCapability } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { FrameworkDocumentSchema, LogframeResponseSchema, OrganizationSchema, ArchivedIndicatorsResponseSchema, ProjectsResponseSchema, ProjectDetailSchema } from "@/lib/server/schemas";
import { getTranslator } from "@/lib/server/locale";
import { FrameworkTable } from "@/features/logframe/presentation/FrameworkTable";
import { FrameworkViewSwitch } from "@/features/logframe/presentation/FrameworkViewSwitch";
import { CopySetupPanel } from "@/features/logframe/presentation/CopySetupPanel";
import { ArchivedIndicatorsPanel } from "@/features/logframe/presentation/ArchivedIndicatorsPanel";
import { InlineError } from "@/components/feedback/PageState";
import { DriveFolderPanel } from "@/features/evidence/presentation/DriveFolderPanel";
import { LogframeTreeEditor } from "@/features/logframe/presentation/LogframeTreeEditor";
import { SemanticsBadge } from "@/features/logframe/presentation/SemanticsBadge";
import { ConfirmSemanticsButton } from "@/features/logframe/presentation/ConfirmSemanticsButton";
import { isLogframeReorderEnabled } from "@/lib/shared/feature-flags";
import { ProjectLibraryPanel } from "@/features/sector-library/presentation/ProjectLibraryPanel";
import { ReferenceTag } from "@/features/sector-library/presentation/ReferenceTag";
import { loadReportingProfileAction } from "@/lib/actions/setup";
import { LOGFRAME_LEVELS } from "@donordesk/domain/contexts/logframe/logframe-item.js";
import { levelName } from "@donordesk/domain/contexts/logframe/framework-vocabulary.js";
import { isFrameworkLens } from "@donordesk/domain/contexts/logframe/framework-lenses.js";
import { findSector } from "@donordesk/domain/contexts/sector-library/sectors.js";

import { Tx } from "@/components/i18n/Tx";
export const dynamic = "force-dynamic";

export default async function LogframePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ view?: string }> }) {
  const resolvedParams = await params;
  const { view } = await searchParams;
  const ctx = await requireSession();
  const { t } = await getTranslator();
  if (view && isFrameworkLens(view)) {
    const framework = await gatewayRequest(`/v1/projects/${resolvedParams.id}/framework?lens=${view}`, FrameworkDocumentSchema, ctx.token);
    return (
      <div className="page-stack animate-fade-in">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="page-title">{framework.ok ? framework.value.title : "Framework"}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <FrameworkViewSwitch projectId={resolvedParams.id} current={view} />
            {framework.ok && hasCapability(ctx, "export.create") && (
              <>
                <a className="btn-secondary text-xs" href={`/api/projects/${resolvedParams.id}/framework/export?lens=${view}&format=docx`}>{t("framework.download.word")}</a>
                <a className="btn-secondary text-xs" href={`/api/projects/${resolvedParams.id}/framework/export?lens=${view}&format=pdf`}>{t("framework.download.pdf")}</a>
              </>
            )}
          </div>
        </header>
        {framework.ok ? <FrameworkTable document={framework.value} /> : <InlineError title={framework.error.message} referenceId={framework.error.referenceId} />}
      </div>
    );
  }
  const [result, orgResult, projectResult] = await Promise.all([
    gatewayRequest(`/v1/projects/${resolvedParams.id}/logframe`, LogframeResponseSchema, ctx.token),
    gatewayRequest("/v1/organization", OrganizationSchema, ctx.token),
    gatewayRequest(`/v1/projects/${resolvedParams.id}`, ProjectDetailSchema, ctx.token),
  ]);
  const driveConnected = orgResult.ok && orgResult.value.storageProvider === "GOOGLE_DRIVE";
  if (!result.ok) {
    return (
      <div className="animate-fade-in">
        <header className="flex items-center justify-between">
          <h1 className="page-title"><Tx s="Logframe & indicators" /></h1>
          <Link className="btn" href={`/projects/${resolvedParams.id}/logframe/new`}><Tx s="Add item" /></Link>
        </header>
        <div className="mt-6"><InlineError title={result.error.message} referenceId={result.error.referenceId} /></div>
      </div>
    );
  }
  const data = result.value;
  const profile = await loadReportingProfileAction(resolvedParams.id);
  const vocabulary = profile.ok ? profile.value.profile?.vocabulary : undefined;
  const levelChain = LOGFRAME_LEVELS.map((level) => levelName(level, vocabulary)).join(" → ");
  const indicatorCounts: Record<string, number> = {};
  for (const ind of data.indicators) {
    if (ind.logframeItemId) indicatorCounts[ind.logframeItemId] = (indicatorCounts[ind.logframeItemId] ?? 0) + 1;
  }
  const needReview = data.indicators.filter((i) => i.semanticsDescription?.needsReview).map((i) => i.id);
  const canConfirm = ctx.capabilities.has("logframe.edit");
  const archivedResult = canConfirm
    ? await gatewayRequest(`/v1/projects/${resolvedParams.id}/indicators/archived`, ArchivedIndicatorsResponseSchema, ctx.token)
    : null;
  const archived = archivedResult?.ok ? archivedResult.value.items : [];
  // An empty logframe can start from another project's; the list is only needed then.
  const copyCandidates =
    data.items.length === 0 && canConfirm
      ? await gatewayRequest("/v1/projects", ProjectsResponseSchema, ctx.token).then((r) =>
          r.ok ? r.value.items.filter((p) => p.id !== resolvedParams.id && !p.isDemo).map((p) => ({ id: p.id, title: p.title })) : [],
        )
      : [];
  const canReorder = isLogframeReorderEnabled() && ctx.capabilities.has("logframe.edit");
  // The picker opens on the library sectors the project belongs to: its main sector, and the sectors of indicators it already copied.
  const main = projectResult.ok ? findSector(projectResult.value.sector) : null;
  const libraryScope = main ? [main.id] : [];

  return (
    <div className="animate-fade-in" data-tour-id="logframe-indicator-list">
      <header className="flex items-center justify-between">
        <h1 className="page-title"><Tx s="Logframe & indicators" /></h1>
        <div className="flex flex-wrap items-center gap-2">
          <FrameworkViewSwitch projectId={resolvedParams.id} current="edit" />
          <a className="btn-secondary text-xs" href="/api/templates/logframe"><Tx s="Download template" /></a>
          <Link className="btn-secondary text-xs" href={`/projects/${resolvedParams.id}/logframe/new`}><Tx s="Add logframe item" /></Link>
          <Link className="btn-secondary text-xs" href={`/projects/${resolvedParams.id}/logframe/history`}><Tx s="Framework history" /></Link>
          <ImportLogframeButton projectId={resolvedParams.id} />
        </div>
      </header>

      <section className="mt-8">
        <h2 className="font-medium"><Tx s="Results hierarchy" /></h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {levelChain}.{canReorder ? " Drag the handle to reorder items, or use “Move to” to change an item’s parent." : ""}
        </p>
        {data.items.length === 0 ? (
          <>
          <div className="card mt-3 text-sm text-slate-600 dark:text-slate-300"><Tx s="No logframe items yet." /><Link className="font-medium text-brand-600 hover:underline dark:text-brand-400" href={`/projects/${resolvedParams.id}/logframe/new`}><Tx s="Add your first item" /></Link>.
          </div>
            <CopySetupPanel projectId={resolvedParams.id} candidates={copyCandidates} canCopyPlan={ctx.capabilities.has("workplan.manage")} />
          </>
        ) : (
          <LogframeTreeEditor projectId={resolvedParams.id} items={data.items} indicatorCounts={indicatorCounts} editable={canReorder} />
        )}
      </section>

      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-medium"><Tx s="Indicators" /></h2>
          <div className="flex gap-2">
            {canConfirm && <ConfirmSemanticsButton indicatorIds={needReview} />}
            <ImportIndicatorsButton projectId={resolvedParams.id} />
            <Link className="btn-secondary text-xs" href={`/projects/${resolvedParams.id}/logframe/new-indicator`}><Tx s="Add indicator" /></Link>
          </div>
        </div>
        {canConfirm ? (
          <ProjectLibraryPanel
            projectId={resolvedParams.id}
            targets={data.items.map((n) => ({ id: n.id, label: `${n.level.toLowerCase()} ${n.code ?? ""} ${n.title}`.replace(/\s+/g, " ").trim() }))}
            projectSector={libraryScope}
          />
        ) : null}
        <div className="table-shell mt-3">
          <table className="w-full text-sm">
            <caption className="sr-only"><Tx s="Project indicators" /></caption>
            <thead className="thead">
              <tr>
                <th className="px-3 py-2 text-left"><Tx s="Code" /></th>
                <th className="px-3 py-2 text-left"><Tx s="Indicator" /></th>
                <th className="px-3 py-2 text-left"><Tx s="Type" /></th>
                <th className="px-3 py-2 text-left"><Tx s="Baseline" /></th>
                <th className="px-3 py-2 text-left"><Tx s="Target" /></th>
                <th className="px-3 py-2 text-left"><Tx s="Calculation" /></th>
              </tr>
            </thead>
            <tbody>
              {data.indicators.length === 0 && (
                <tr><td colSpan={6} className="px-3 py-3 text-slate-500 dark:text-slate-400"><Tx s="No indicators yet." /></td></tr>
              )}
              {data.indicators.map((i) => (
                <tr key={i.id} className="trow">
                  <td className="px-3 py-2 font-mono">{i.code}</td>
                  <td className="px-3 py-2"><Link className="font-medium text-brand-600 hover:underline dark:text-brand-400" href={`/projects/${resolvedParams.id}/indicators/${i.id}`}>{i.name}</Link>{i.recordByPlace ? <> · <MapButton projectId={resolvedParams.id} indicatorId={i.id} /></> : null}{i.library ? <span className="ms-2 rounded bg-brand-100 px-1.5 py-0.5 text-[11px] font-medium text-brand-900 dark:bg-brand-900/40 dark:text-brand-100" data-testid="library-badge"><Tx s="Sector library" /></span> : null}{i.library?.referenceText ? <ReferenceTag entry={{ standardText: i.library.referenceText, referenceStandard: i.library.referenceStandard ?? undefined }} /> : null}</td>
                  <td className="px-3 py-2">{i.type?.toLowerCase().replace("_", " ") ?? "—"}</td>
                  <td className="px-3 py-2">{i.baseline || "—"}</td>
                  <td className="px-3 py-2">{i.target}{i.unit ? ` ${i.unit}` : ""}</td>
                  <td className="px-3 py-2"><SemanticsBadge description={i.semanticsDescription} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {archived.length > 0 && <ArchivedIndicatorsPanel items={archived} />}

      {driveConnected && (
        <div className="mt-6">
          <DriveFolderPanel
            projectId={resolvedParams.id}
            folderRoles={["02-Logframe", "03-Data-Files"]}
            title="Logframe &amp; data files in Google Drive"
          />
        </div>
      )}
    </div>
  );
}

function ImportLogframeButton({ projectId }: { projectId: string }) {
  return (
    <Link className="btn-secondary text-xs" href={`/projects/${projectId}/logframe/import`}><Tx s="Import logframe" /></Link>
  );
}

function ImportIndicatorsButton({ projectId }: { projectId: string }) {
  return (
    <Link className="btn-secondary text-xs" href={`/projects/${projectId}/logframe/indicators/import`}><Tx s="Import indicators" /></Link>
  );
}
