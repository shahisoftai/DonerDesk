import Link from "next/link";
import { CommentsDisclosure } from "@/features/comments/presentation/CommentsDisclosure";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { DataSheetResponseSchema, EvidenceSupportResponseSchema, IndicatorUpdateHistoryResponseSchema, LogframeResponseSchema } from "@/lib/server/schemas";
import { PlaceListSchema, PlaceResultsSchema } from "@/lib/server/schemas-places";
import { IndicatorResultsPanel } from "@/features/logframe/presentation/IndicatorResultsPanel";
import { InlineError } from "@/components/feedback/PageState";
import { Badge } from "@/components/data/Badge";
import { IndicatorSemanticsCard } from "@/features/logframe/presentation/IndicatorSemanticsCard";
import { IndicatorProgressCard } from "@/features/logframe/presentation/IndicatorProgressCard";
import { IndicatorVerificationPipeline } from "@/features/logframe/presentation/IndicatorVerificationPipeline";
import { EvidenceSupportPanel } from "@/features/evidence/presentation/EvidenceSupportPanel";
import { IndicatorManageCard } from "@/features/logframe/presentation/IndicatorManageCard";
import { BreakdownProgressSchema } from "@/lib/server/schemas-breakdown";
import { BreakdownProgressTable } from "@/features/workplan/presentation/BreakdownProgressTable";
import { AskPanel } from "@/features/tasks/presentation/AskPanel";
import { LeadPicker } from "@/features/tasks/presentation/LeadPicker";
import { loadProjectPeople } from "@/features/tasks/application/project-people";
import { decodeSessionPayload } from "@/lib/shared/jwt-session";
import { suggestTaskDueDate } from "@donordesk/domain/contexts/tasks/index.js";
import { ReportingPeriodsResponseSchema } from "@/lib/server/schemas";
import { IndicatorViews } from "@/features/logframe/presentation/IndicatorViews";
import { IndicatorHistoryPanel } from "@/features/logframe/presentation/IndicatorHistoryPanel";
import { IndicatorPlacesCard } from "@/features/places/presentation/IndicatorPlacesCard";
import { IndicatorPlacesSchema } from "@/lib/server/schemas-place-tree";
import { placeChoicesFor } from "@/lib/server/place-choices";
import { CreateFormFromIndicatorButton } from "@/features/collection/presentation/CreateFormFromIndicatorButton";

import { Tx } from "@/components/i18n/Tx";
export const dynamic = "force-dynamic";

export default async function IndicatorDetailPage({ params }: { params: Promise<{ id: string; indicatorId: string }> }) {
  const { id, indicatorId } = await params;
  const ctx = await requireSession();
  // Phase 56: where this indicator is measured, and the picker's choices.
  const [wherePlaces, placeChoices] = await Promise.all([
    gatewayRequest(`/v1/indicators/${encodeURIComponent(indicatorId)}/places`, IndicatorPlacesSchema, ctx.token),
    placeChoicesFor(id, ctx.token),
  ]);
  const [result, history, support, placeList, placeResults, sheet] = await Promise.all([
    gatewayRequest(`/v1/projects/${id}/logframe`, LogframeResponseSchema, ctx.token),
    gatewayRequest(`/v1/indicators/${encodeURIComponent(indicatorId)}/updates`, IndicatorUpdateHistoryResponseSchema, ctx.token),
    gatewayRequest(`/v1/indicators/${encodeURIComponent(indicatorId)}/evidence-support`, EvidenceSupportResponseSchema, ctx.token),
    gatewayRequest("/v1/places", PlaceListSchema, ctx.token),
    gatewayRequest(`/v1/projects/${encodeURIComponent(id)}/place-results?level=1`, PlaceResultsSchema, ctx.token),
    gatewayRequest(`/v1/projects/${encodeURIComponent(id)}/data-sheet`, DataSheetResponseSchema, ctx.token),
  ]);
  if (!result.ok) return <InlineError title={result.error.message} referenceId={result.error.referenceId} />;
  const indicator = result.value.indicators.find((item) => item.id === indicatorId);
  if (!indicator) notFound();
  const me = decodeSessionPayload(ctx.token)?.sub ?? "";
  const groupProgress = indicator.targetBreakdowns.length > 0 ? await gatewayRequest(`/v1/projects/${id}/breakdown-progress`, BreakdownProgressSchema, ctx.token) : null;
  const canLead = ctx.capabilities.has("logframe.edit");
  const canAsk = ctx.capabilities.has("task.assign");
  const [people, periods] = await Promise.all([
    loadProjectPeople(ctx.token, id, me),
    canAsk ? gatewayRequest(`/v1/projects/${id}/reporting-periods`, ReportingPeriodsResponseSchema, ctx.token) : Promise.resolve(null),
  ]);
  const periodOptions = (periods?.ok ? periods.value.items : []).filter((p) => !p.cancelled).map((p) => ({ id: p.id, label: `${p.startDate.slice(0, 10)} to ${p.endDate.slice(0, 10)}` }));
  const updates = history.ok ? history.value.updates : [];
  const latest = [...updates].reverse().find((u) => u.cumulativeAchievement.trim() !== "") ?? null;
  return <div className="animate-fade-in"><header className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-mono text-xs text-slate-500">{indicator.code}</p><h2 className="mt-1 text-xl font-semibold tracking-tight">{indicator.name}</h2><p className="mt-1 text-sm text-slate-500"><Tx s="Indicator definition and reporting context" /></p></div><div className="flex flex-wrap gap-2">{ctx.capabilities.has("indicator.update") && !indicator.formula && <Link className="btn-primary" href={`/projects/${id}/enter?indicator=${encodeURIComponent(indicator.id)}`}><Tx s="Enter a value" /></Link>}<Link className="btn-secondary" href={`/projects/${id}/logframe`}><Tx s="Back to logframe" /></Link></div></header>
    {ctx.capabilities.has("project.edit") && !indicator.formula && <div className="mt-3"><CreateFormFromIndicatorButton projectId={id} indicatorId={indicator.id} /></div>}
    <div className="mt-6 grid gap-4 lg:grid-cols-2"><section className="card"><h3 className="font-medium"><Tx s="Measurement" /></h3><dl className="mt-4 grid grid-cols-2 gap-4 text-sm"><Metric label="Baseline" value={indicator.baseline || "Not set"} /><Metric label="Target" value={`${indicator.target || "Not set"}${indicator.unit ? ` ${indicator.unit}` : ""}`} /><Metric label="Type" value={indicator.type?.replace(/_/g, " ") ?? "Not set"} /><Metric label="Frequency" value={indicator.frequency?.replace(/_/g, " ") ?? "Not set"} /></dl>{indicator.targetSchedule.length > 0 && <div className="mt-4 text-sm"><p className="text-slate-500"><Tx s="Target schedule (cumulative, by date)" /></p><ul className="mt-1 space-y-1">{indicator.targetSchedule.map((s) => <li key={s.asOf} className="flex justify-between gap-3"><span>{s.asOf}</span><span className="font-mono">{s.target}</span></li>)}</ul></div>}{indicator.targetBreakdowns.length > 0 && <ul className="mt-4 space-y-1 text-sm">{indicator.targetBreakdowns.map((b) => <li key={`${b.dimension}-${b.category}`} className="flex justify-between gap-3"><span>{b.category}</span><span className="font-mono">{b.value}</span></li>)}</ul>}</section>
    <section className="card"><h3 className="font-medium"><Tx s="Source of verification" /></h3><p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{indicator.meansOfVerification || "No means of verification has been recorded."}</p><div className="mt-4"><Badge tone={indicator.meansOfVerification ? "success" : "warning"}>{indicator.meansOfVerification ? "Source defined" : "Source needed"}</Badge></div>{indicator.dataSource && <p className="mt-3 text-xs text-slate-500"><Tx s="Data source: {dataSource}" v={{ dataSource: indicator.dataSource }} /></p>}</section></div>
    {placeList.ok && placeList.value.places.length > 0 && sheet.ok && <IndicatorResultsPanel projectId={id} indicatorId={indicator.id} places={placeList.value.places} initial={placeResults.ok ? placeResults.value : null} periods={sheet.value.periods.map((p) => ({ id: p.id, label: p.label }))} />}
    <IndicatorViews projectId={id} indicatorId={indicator.id} />
    {groupProgress?.ok && <BreakdownProgressTable items={groupProgress.value.items} only={indicator.id} />}
    <IndicatorSemanticsCard
      indicatorId={indicator.id}
      current={indicator.semantics ?? null}
      description={indicator.semanticsDescription ?? null}
      candidates={result.value.indicators.filter((item) => item.id !== indicator.id).map((item) => ({ id: item.id, label: `${item.code} — ${item.name}` }))}
    />
    {ctx.capabilities.has("logframe.edit") && (
      <IndicatorManageCard
        indicator={{ id: indicator.id, projectId: id, logframeItemId: indicator.logframeItemId, name: indicator.name, code: indicator.code, baseline: indicator.baseline, target: indicator.target, unit: indicator.unit ?? undefined, disaggregationRequired: indicator.disaggregationRequired ?? false, targetBreakdowns: indicator.targetBreakdowns, targetSchedule: indicator.targetSchedule, countedElsewhere: indicator.countedElsewhere, recordByPlace: indicator.recordByPlace, frequency: indicator.frequency ?? undefined, type: indicator.type, formula: indicator.formula }}
        others={result.value.indicators.filter((x) => x.id !== indicator.id).map((x) => ({ id: x.id, code: x.code, name: x.name, type: x.type ?? "NUMBER" }))}
        items={result.value.items}
      />
    )}
    {wherePlaces.ok && <div className="mt-4"><IndicatorPlacesCard indicatorId={indicator.id} projectId={id} data={wherePlaces.value} choices={placeChoices.choices} projectIds={placeChoices.projectIds} /></div>}
    <section className="card mt-4 space-y-3" aria-label="Who collects this">
      <LeadPicker current={indicator.responsibleUserId} people={people} canEdit={canLead} target={{ type: "indicator", id: indicator.id }} />
      {canAsk && periodOptions.length > 0 && (
        <AskPanel projectId={id} kind="ENTER_INDICATOR_VALUE" buttonLabel="Ask for this value" subject={{ type: "indicator", id: indicator.id }} periods={periodOptions} people={people} leadId={indicator.responsibleUserId ?? undefined} suggestedDue={suggestTaskDueDate("ENTER_INDICATOR_VALUE", { today: new Date().toISOString().slice(0, 10) })} />
      )}
    </section>
    {support.ok && <EvidenceSupportPanel support={support.value} projectId={id} />}
    <IndicatorProgressCard baseline={indicator.baseline} target={indicator.target} unit={indicator.unit ?? undefined} latest={latest} />
    {history.ok ? <>
      <IndicatorVerificationPipeline statuses={updates.map((u) => u.verificationStatus)} />
      <IndicatorHistoryPanel rows={updates} unit={indicator.unit ?? undefined} canReview={ctx.capabilities.has("indicator.verify")} />
    </> : <div className="mt-4"><InlineError title={history.error.message} referenceId={history.error.referenceId} /></div>}
    <div className="mt-4"><CommentsDisclosure entityType="indicator" entityId={indicator.id} /></div>
  </div>;
}

function Metric({ label, value }: { label: string; value: string }) { return <div><dt className="text-[11px] font-medium text-slate-500">{label}</dt><dd className="mt-1 font-medium capitalize">{value.toLowerCase()}</dd></div>; }
