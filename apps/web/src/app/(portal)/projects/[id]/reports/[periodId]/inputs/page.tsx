import { loadProjectPeople } from "@/features/tasks/application/project-people";
import { PeriodStepper } from "@/features/reporting/presentation/PeriodStepper";
import { decodeSessionPayload } from "@/lib/shared/jwt-session";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { ActivitiesResponseSchema, DataSheetResponseSchema, TemplatesResponseSchema, ExportPreflightSchema, ProjectDetailSchema, ReportDraftResponseSchema, ReportingPeriodsResponseSchema } from "@/lib/server/schemas";
import { PlaceListSchema } from "@/lib/server/schemas-places";
import { PeriodFinanceResponseSchema, PlanSuggestionResponseSchema, StoryContextResponseSchema } from "@/lib/actions/_schemas";
import { loadPeriodIndicatorsAction } from "@/lib/actions/indicators";
import { loadReportingProfileAction } from "@/lib/actions/setup";
import { InlineError } from "@/components/feedback/PageState";
import { InlineAlert } from "@/components/feedback/InlineAlert";
import { IndicatorEntryGrid } from "@/features/reporting/presentation/IndicatorEntryGrid";
import { EntryViewSwitch } from "@/features/reporting/presentation/EntryViewSwitch";
import { StoryInputs } from "@/features/report-editor/presentation/inputs/StoryInputs";
import { getComplianceNotesAction } from "@/lib/actions/reporting";
import { ComplianceNotes } from "@/features/report-editor/presentation/inputs/ComplianceNotes";
import { ImportInputs } from "@/features/report-editor/presentation/inputs/ImportInputs";
import { ScopeInputs } from "@/features/report-editor/presentation/inputs/ScopeInputs";
import { PeriodTemplateCard } from "@/features/reporting/presentation/PeriodTemplateCard";
import { FinanceInputs } from "@/features/report-editor/presentation/inputs/FinanceInputs";
import { countStoryAnswers } from "@/features/reporting/application/reporting-steps";
import { formatDate } from "@/lib/shared/dates";

import { Tx } from "@/components/i18n/Tx";
export const dynamic = "force-dynamic";

const TABS = ["indicators", "story", "import", "scope", "finance"] as const;
type Tab = (typeof TABS)[number];

/**
 * Report inputs (Report Editor P5): everything a report is written from, on
 * one page with three tabs — Indicators, Story (autosave) and Import. The
 * report editor links here instead of holding input forms itself.
 */
export default async function ReportInputsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; periodId: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id: projectId, periodId } = await params;
  const { tab: tabParam } = await searchParams;
  const ctx = await requireSession();

  const [indicatorsResult, storyResult, preflightResult, projectResult, periodsResult, financeResult, templatesResult, templateDraftResult, complianceNotesResult, planSuggestionResult] = await Promise.all([
    loadPeriodIndicatorsAction(periodId),
    gatewayRequest(`/v1/reporting-periods/${periodId}/story`, StoryContextResponseSchema, ctx.token),
    gatewayRequest(`/v1/reporting-periods/${periodId}/export-preflight`, ExportPreflightSchema, ctx.token),
    gatewayRequest(`/v1/projects/${projectId}`, ProjectDetailSchema, ctx.token),
    gatewayRequest(`/v1/projects/${projectId}/reporting-periods`, ReportingPeriodsResponseSchema, ctx.token),
    gatewayRequest(`/v1/reporting-periods/${periodId}/finance`, PeriodFinanceResponseSchema, ctx.token),
    gatewayRequest(`/v1/projects/${projectId}/templates`, TemplatesResponseSchema, ctx.token),
    gatewayRequest(`/v1/reporting-periods/${periodId}/draft`, ReportDraftResponseSchema, ctx.token),
    getComplianceNotesAction(periodId),
    gatewayRequest(`/v1/reporting-periods/${periodId}/plan-suggestion`, PlanSuggestionResponseSchema, ctx.token),
  ]);
  if (!indicatorsResult.ok && indicatorsResult.error.kind === "not_found") notFound();
  // Simple review is a project choice; if the profile cannot be read the full workflow is assumed.
  const simpleReview = tabParam === "indicators" || tabParam === undefined ? await loadReportingProfileAction(projectId).then((r) => (r.ok ? r.value.profile?.simpleReview === true : false)) : false;

  const period = periodsResult.ok ? periodsResult.value.items.find((p) => p.id === periodId) : undefined;
  // Mirrors `isPeriodLocked` (domain): an approved, submitted or closed report's figures cannot change; the server enforces it.
  const figuresLocked = ["APPROVED", "SUBMITTED", "CLOSED"].includes(period?.status ?? "");
  // Activity, situation and custom reports name what they cover; that is edited on its own tab.
  const hasScope = period?.reportType === "ACTIVITY" || period?.reportType === "SITUATION" || period?.reportType === "CUSTOM";
  // Quarterly, half-year, annual and final reports have a financial section that can carry figures.
  const finance = financeResult.ok && financeResult.value.appliesToReportType ? financeResult.value : null;
  const tab: Tab = TABS.find((t) => t === tabParam && (t !== "scope" || hasScope) && (t !== "finance" || finance)) ?? "indicators";

  // The entry sheet shows the last few periods' values beside the open one, and offers the project's places by place. Only this tab needs them.
  const [dataSheetResult, placesResult] = tab === "indicators"
    ? await Promise.all([
        gatewayRequest(`/v1/projects/${projectId}/data-sheet`, DataSheetResponseSchema, ctx.token),
        gatewayRequest("/v1/places", PlaceListSchema, ctx.token),
      ])
    : [null, null];
  const sheetPeriods = dataSheetResult?.ok ? dataSheetResult.value.periods : [];
  const thisIndex = sheetPeriods.findIndex((p) => p.id === periodId);
  const earlierPeriods = (thisIndex >= 0 ? sheetPeriods.slice(Math.max(0, thisIndex - 4), thisIndex) : []).map((p) => ({ id: p.id, label: p.label }));
  const earlierIds = new Set(earlierPeriods.map((p) => p.id));
  const earlierValues: Record<string, Record<string, string>> = {};
  if (dataSheetResult?.ok) {
    for (const c of dataSheetResult.value.cells) {
      if (!earlierIds.has(c.periodId) || c.periodValue.trim() === "") continue;
      (earlierValues[c.indicatorId] ??= {})[c.periodId] = c.periodValue;
    }
  }
  const placeNames = placesResult?.ok ? placesResult.value.places.filter((p) => !p.archived).map((p) => p.name).slice(0, 300) : [];
  const needsDraftStatus = (hasScope && tab === "scope") || (finance && tab === "finance");
  const [scopeActivitiesResult, scopeDraftResult] = needsDraftStatus
    ? await Promise.all([
        gatewayRequest(`/v1/projects/${projectId}/activities`, ActivitiesResponseSchema, ctx.token),
        gatewayRequest(`/v1/reporting-periods/${periodId}/draft`, ReportDraftResponseSchema, ctx.token),
      ])
    : [null, null];
  const draftStatus = scopeDraftResult?.ok ? scopeDraftResult.value.draft?.status : undefined;
  const frozenState = draftStatus && draftStatus !== "DRAFT" ? draftStatus.toLowerCase().replace(/_/g, " ") : undefined;
  const scopeLockedReason = frozenState ? `The scope cannot be changed while the report is ${frozenState}.` : undefined;
  const financeLockedReason = frozenState ? `Financial figures cannot be changed while the report is ${frozenState}.` : undefined;
  const eyebrow = [projectResult.ok ? projectResult.value.title : null, period ? `${formatDate(period.startDate)} – ${formatDate(period.endDate)}` : null]
    .filter(Boolean)
    .join(" · ");
  const reportHref = `/projects/${projectId}/reports/${periodId}`;
  const indicators = indicatorsResult.ok ? indicatorsResult.value.indicators : [];
  const verified = indicators.filter((i) => i.update?.verificationStatus === "VERIFIED").length;
  const story = storyResult.ok ? (storyResult.value.storyContext ?? {}) : {};
  const evidenceCount = preflightResult.ok ? preflightResult.value.evidence.length : 0;
  const canImport = ctx.capabilities.has("indicator.update");

  const tabs: Array<{ id: Tab; label: string; count: string }> = [
    { id: "indicators", label: "Indicators", count: indicators.length > 0 ? `${verified}/${indicators.length} verified` : "none yet" },
    { id: "story", label: "Story", count: `${countStoryAnswers(story)}/5 answered${complianceNotesResult.ok && complianceNotesResult.value.missingCount > 0 ? ` · ${complianceNotesResult.value.missingCount} to do` : ""}` },
    { id: "import", label: "Files", count: `${evidenceCount} evidence file${evidenceCount === 1 ? "" : "s"}` },
    ...(hasScope ? [{ id: "scope" as const, label: "Covers", count: "what it is about" }] : []),
    ...(finance
      ? [{ id: "finance" as const, label: "Finance", count: finance.mode === "DISABLED" ? "off" : !finance.summary ? "none yet" : finance.summary.verified ? "verified" : "not verified" }]
      : []),
  ];

  return (
    <div data-tour-id="entry-sheet" className="animate-fade-in space-y-5">
      <PeriodStepper projectId={projectId} periodId={periodId} />
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          {eyebrow && <p className="truncate text-xs text-slate-500 dark:text-slate-400">{eyebrow}</p>}
          <h1 className="mt-1 page-title"><Tx s="Report inputs" /></h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300"><Tx s="What the AI writes the report from. Changes here are picked up when you re-check or regenerate." /></p>
        </div>
        <Link className="btn-secondary" href={reportHref}><Tx s="Back to the report" /></Link>
      </header>

      {period && templatesResult.ok && (
        <PeriodTemplateCard
          periodId={periodId}
          projectId={projectId}
          currentTemplateId={period.donorTemplateId ?? null}
          templates={templatesResult.value.items.map((t) => ({ id: t.id, name: t.templateName, reportType: t.reportType, approved: t.status === "REVIEWED" }))}
          canEdit={ctx.capabilities.has("reporting.edit")}
          lockedReason={["APPROVED", "EXPORTED", "SUBMITTED"].includes(templateDraftResult.ok ? templateDraftResult.value.draft?.status ?? "" : "") ? "This report is approved, so its template cannot change. Reopen it first." : undefined}
        />
      )}

      <nav aria-label="Report inputs" className="flex gap-1 overflow-x-auto border-b border-slate-200 dark:border-white/10">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={`?tab=${t.id}`}
            aria-current={tab === t.id ? "page" : undefined}
            className={`-mb-px flex min-h-[44px] items-center gap-2 whitespace-nowrap border-b-2 px-3 text-sm transition ${
              tab === t.id
                ? "border-brand-600 font-medium text-brand-700 dark:border-brand-400 dark:text-brand-300"
                : "border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            {t.label}
            <span className="text-xs font-normal text-slate-500 dark:text-slate-400">{t.count}</span>
          </Link>
        ))}
      </nav>

      {tab === "indicators" && figuresLocked && (
        <InlineAlert tone="info" title="This report's figures are locked">
          The report is {period?.status === "SUBMITTED" ? "submitted" : period?.status === "CLOSED" ? "closed" : "approved"}, so the figures it was approved on cannot change. To correct one, reopen the report from its page (you will be asked why, and it is recorded).
        </InlineAlert>
      )}

      {tab === "indicators" &&
        (indicatorsResult.ok ? (
          <EntryViewSwitch projectId={projectId} periodId={periodId} canEdit={ctx.capabilities.has("indicator.update") && !figuresLocked}>
          <IndicatorEntryGrid
            projectId={projectId}
            periodId={periodId}
            rows={indicatorsResult.value.indicators}
            dataStatus={indicatorsResult.value.dataStatus}
            entryWindow={indicatorsResult.value.entryWindow}
            canManageWindow={ctx.capabilities.has("project.edit") && !figuresLocked}
            reportType={period?.reportType}
            canEdit={ctx.capabilities.has("indicator.update") && !figuresLocked}
            canVerify={ctx.capabilities.has("indicator.verify") && !figuresLocked}
            today={new Date().toISOString().slice(0, 10)}
            userId={decodeSessionPayload(ctx.token)?.sub ?? ""}
            names={Object.fromEntries((await loadProjectPeople(ctx.token, projectId, "")).map((p) => [p.id, p.label]))}
            canAsk={ctx.capabilities.has("task.assign")}
            history={earlierPeriods.length > 0 ? { periods: earlierPeriods, values: earlierValues } : undefined}
            places={placeNames}
            simpleReview={simpleReview}
          />
          </EntryViewSwitch>
        ) : (
          <InlineError title={indicatorsResult.error.message} referenceId={indicatorsResult.error.referenceId} />
        ))}

      {tab === "story" &&
        (storyResult.ok ? (
          <div className="space-y-4">
            <StoryInputs periodId={periodId} initialStory={story} planSuggestion={planSuggestionResult.ok ? planSuggestionResult.value.suggestion : {}} canEdit={ctx.capabilities.has("reporting.edit")} />
            {complianceNotesResult.ok && <ComplianceNotes periodId={periodId} projectId={projectId} initial={complianceNotesResult.value} canEdit={ctx.capabilities.has("reporting.edit")} />}
          </div>
        ) : (
          <InlineError title={storyResult.error.message} />
        ))}

      {tab === "scope" && period && (
        <ScopeInputs
          periodId={periodId}
          reportType={period.reportType}
          initialScope={period.scope ?? {}}
          activities={scopeActivitiesResult?.ok ? scopeActivitiesResult.value.items.map((a) => ({ id: a.id, title: a.activityTitle, date: a.activityDate, location: a.location })) : []}
          canEdit={ctx.capabilities.has("reporting.edit")}
          lockedReason={scopeLockedReason}
        />
      )}

      {tab === "finance" && finance && (
        <FinanceInputs
          periodId={periodId}
          projectId={projectId}
          initial={finance}
          canEdit={ctx.capabilities.has("reporting.edit")}
          canVerify={ctx.capabilities.has("report.approve")}
          lockedReason={financeLockedReason}
        />
      )}

      {tab === "import" &&
        (canImport ? (
          <ImportInputs projectId={projectId} periodId={periodId} evidenceCount={evidenceCount} />
        ) : (
          <p className="card text-sm text-slate-600 dark:text-slate-300"><Tx s="Importing indicator values needs permission to update indicator data." /></p>
        ))}
    </div>
  );
}
