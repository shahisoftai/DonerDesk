import Link from "next/link";
import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import {
  ActivitiesResponseSchema,
  EvidenceResponseSchema,
  OrganizationSchema,
  PeriodIndicatorsResponseSchema,
  ReportingPeriodsResponseSchema,
} from "@/lib/server/schemas";
import {
  parseEvidenceFilters,
  serializeEvidenceFilters,
  withEvidenceFilter,
} from "@/lib/shared/evidence-filters";
import { InlineError } from "@/components/feedback/PageState";
import { Badge } from "@/components/data/Badge";
import { Pagination } from "@/components/data/Pagination";
import { verificationStatusTone, confidentialityTone } from "@/lib/shared/tone";
import { EVIDENCE_TYPE_LABEL, EVIDENCE_VERIFICATION_LABEL, CONFIDENTIALITY_LABEL } from "@/lib/labels";
import { RememberFilters } from "@/components/data/RememberFilters";
import { EmptyStateFor } from "@/components/feedback/EmptyStateFor";
import { EvidenceFilterBar } from "@/features/evidence/presentation/EvidenceFilterBar";
import { DriveFolderPanel } from "@/features/evidence/presentation/DriveFolderPanel";
import { periodOptionLabel, recentFirst } from "@/lib/shared/option-labels";
import { EvidencePeriodPicker } from "@/features/evidence/presentation/EvidencePeriodPicker";
import { EvidenceLinkSuggestions } from "@/features/evidence/presentation/EvidenceLinkSuggestions";
import { EvidenceBulkBar, EvidenceSelectBox, EvidenceSelectionProvider } from "@/features/evidence/presentation/EvidenceBulkVerify";
import { isAwaitingVerification } from "@/features/evidence/domain/awaiting-verification";
import { EvidenceLinkManager, type LinkTarget } from "@/features/evidence/presentation/EvidenceLinkManager";

import { Tx } from "@/components/i18n/Tx";
export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

export default async function EvidencePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedParams = await params;
  const raw = await searchParams;
  const entries: Array<[string, string]> = [];
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === "string") entries.push([key, value]);
  }
  const filters = parseEvidenceFilters(entries);

  const ctx = await requireSession();
  const [result, orgResult, periodsResult, activitiesResult] = await Promise.all([
    gatewayRequest(`/v1/evidence/search`, EvidenceResponseSchema, ctx.token, {
      method: "POST",
      body: {
        projectId: resolvedParams.id,
        query: filters.query,
        verificationStatus: filters.verificationStatus,
        confidentialityLevel: filters.confidentialityLevel,
        evidenceType: filters.evidenceType,
        reportingPeriodId: filters.reportingPeriodId,
        location: filters.location,
        page: filters.page ?? 1,
        pageSize: PAGE_SIZE,
      },
    }),
    gatewayRequest("/v1/organization", OrganizationSchema, ctx.token),
    gatewayRequest(`/v1/projects/${resolvedParams.id}/reporting-periods`, ReportingPeriodsResponseSchema, ctx.token),
    gatewayRequest(`/v1/projects/${resolvedParams.id}/activities`, ActivitiesResponseSchema, ctx.token),
  ]);
  const driveConnected = orgResult.ok && orgResult.value.storageProvider === "GOOGLE_DRIVE";
  const periodOptions = recentFirst(periodsResult.ok ? periodsResult.value.items : [], (p) => p.startDate).map((p) => ({
    id: p.id,
    label: periodOptionLabel(p),
  }));

  // Link targets: every activity update and every recorded indicator update
  // (one per indicator per period) — the records report generation reads
  // evidence through.
  const periods = periodsResult.ok ? periodsResult.value.items : [];
  const periodIndicatorResults = await Promise.all(
    periods.map((p) => gatewayRequest(`/v1/reporting-periods/${p.id}/indicators`, PeriodIndicatorsResponseSchema, ctx.token)),
  );
  const activityTargets = (activitiesResult.ok ? activitiesResult.value.items : []).map((a) => ({
    type: "activity" as const,
    id: a.id,
    label: `${a.activityTitle} (${new Date(a.activityDate).toLocaleDateString()})`,
    attached: a.attachedEvidenceIds ?? [],
  }));
  const indicatorTargets = periodIndicatorResults.flatMap((r, i) => {
    if (!r.ok) return [];
    const p = periods[i]!;
    const periodLabel = `${p.reportType.replace(/_/g, " ").toLowerCase()} ${new Date(p.startDate).toLocaleDateString()}–${new Date(p.endDate).toLocaleDateString()}`;
    return r.value.indicators.flatMap((ind) =>
      ind.update
        ? [{ type: "indicator" as const, id: ind.update.id, label: `${ind.code} — ${ind.name} [${periodLabel}]`, attached: ind.update.attachedEvidenceIds ?? [] }]
        : [],
    );
  });
  const allTargets = [...activityTargets, ...indicatorTargets];
  const targetsFor = (evidenceId: string): LinkTarget[] =>
    allTargets.map((t) => ({ type: t.type, id: t.id, label: t.label, linked: t.attached.includes(evidenceId) }));

  const baseUrl = `/projects/${resolvedParams.id}/evidence`;

  if (!result.ok) {
    return (
      <div className="animate-fade-in">
        <header className="flex items-center justify-between">
          <h1 className="page-title"><Tx s="Evidence library" /></h1>
          <Link className="btn" href={`${baseUrl}/new`}><Tx s="Upload evidence" /></Link>
        </header>
        <div className="mt-6"><InlineError title={result.error.message} referenceId={result.error.referenceId} /></div>
      </div>
    );
  }

  const { items, total } = result.value;
  const page = filters.page ?? 1;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const pageBasePath = `${baseUrl}${serializeEvidenceFilters(withEvidenceFilter(filters, "page", undefined))}`;
  const queryString = new URLSearchParams(entries).toString();

  return (
    <div className="animate-fade-in" data-tour-id="evidence-upload">
      <header className="flex items-center justify-between">
        <h1 className="page-title"><Tx s="Evidence library" /></h1>
        <div className="flex gap-2">
          <a className="btn-secondary text-xs" href="/api/templates/evidence"><Tx s="Download template" /></a>
          <Link className="btn-secondary text-xs" href={`${baseUrl}/import`}><Tx s="Import" /></Link>
          <Link className="btn" href={`${baseUrl}/new`}><Tx s="Upload evidence" /></Link>
        </div>
      </header>

      <div className="mt-4">
        <RememberFilters scope={`evidence:${resolvedParams.id}`} userId={ctx.userId} baseUrl={baseUrl} current={queryString} />
        <EvidenceFilterBar baseUrl={baseUrl} current={queryString} options={{ periods: periodOptions, location: true }} />
      </div>

      <p className="mt-4 text-sm text-slate-600 dark:text-slate-400"><Tx s="{total} file(s)." v={{ total }} /></p>

      {items.length === 0 ? (
        <div className="mt-4"><EmptyStateFor kind={Object.keys(filters).length > 0 ? "PROJECT_EVIDENCE_FILTERED" : "PROJECT_EVIDENCE_NONE"} capabilities={ctx.capabilities} projectId={resolvedParams.id} /></div>
      ) : (
        <EvidenceSelectionProvider>
          <EvidenceBulkBar pendingIds={items.filter((e) => isAwaitingVerification(e.verificationStatus)).map((e) => e.id)} canVerify={ctx.capabilities.has("evidence.verify")} />
          <div className="table-shell mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="sr-only"><Tx s="Evidence files in this project" /></caption>
              <thead className="thead">
                <tr>
                  <th className="px-3 py-2 text-left"><span className="sr-only"><Tx s="Select" /></span></th>
                  <th className="px-3 py-2 text-left"><Tx s="File" /></th>
                  <th className="px-3 py-2 text-left"><Tx s="Type" /></th>
                  <th className="px-3 py-2 text-left"><Tx s="Reporting period" /></th>
                  <th className="px-3 py-2 text-left"><Tx s="Linked to activity/indicator" /></th>
                  <th className="px-3 py-2 text-left"><Tx s="Verification" /></th>
                  <th className="px-3 py-2 text-left"><Tx s="Confidentiality" /></th>
                </tr>
              </thead>
              <tbody>
                {items.map((e) => (
                  <tr key={e.id} className="trow">
                    <td className="px-3 py-2 align-top">{e.verificationStatus !== "VERIFIED" && <EvidenceSelectBox id={e.id} title={e.title} />}</td>
                    <td className="px-3 py-2">
                      <Link href={`${baseUrl}/${e.id}`} className="font-medium text-brand-600 hover:underline dark:text-brand-400">
                        {e.title}
                      </Link>
                      <span className="block break-all text-xs text-slate-500 dark:text-slate-400">{e.fileName}</span>
                    </td>
                    <td className="px-3 py-2">{EVIDENCE_TYPE_LABEL[e.evidenceType] ?? e.evidenceType.replace(/_/g, " ")}</td>
                    <td className="px-3 py-2">
                      <EvidencePeriodPicker
                        evidenceId={e.id}
                        currentPeriodId={e.reportingPeriodId ?? null}
                        periods={periodOptions}
                      />
                    </td>
                    <td className="px-3 py-2 align-top">
                      {/* Fixed-width box: long activity/indicator names in the dropdown must not stretch the column. */}
                      <div className="w-64 max-w-full">
                        <EvidenceLinkManager evidenceId={e.id} targets={targetsFor(e.id)} />
                        <div className="mt-1.5">
                          <EvidenceLinkSuggestions
                            evidenceId={e.id}
                            alreadyLinked={Boolean(e.activityId || e.indicatorId) || targetsFor(e.id).some((t) => t.linked)}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <Badge tone={verificationStatusTone(e.verificationStatus)}>
                        {EVIDENCE_VERIFICATION_LABEL[e.verificationStatus] ?? e.verificationStatus.replace(/_/g, " ")}
                      </Badge>
                    </td>
                    <td className="px-3 py-2">
                      <Badge tone={confidentialityTone(e.confidentialityLevel)}>
                        {CONFIDENTIALITY_LABEL[e.confidentialityLevel] ?? e.confidentialityLevel.replace(/_/g, " ")}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="mt-4">
              <Pagination page={page} pageSize={PAGE_SIZE} total={total} basePath={pageBasePath} />
            </div>
          )}
        </EvidenceSelectionProvider>
      )}

      {driveConnected && (
        <div className="mt-6">
          <DriveFolderPanel
            projectId={resolvedParams.id}
            folderRoles={["04-Evidence-Reports", "05-Evidence-Images"]}
            title="Google Drive evidence folder"
            linkAsEvidence
          />
        </div>
      )}
    </div>
  );
}
