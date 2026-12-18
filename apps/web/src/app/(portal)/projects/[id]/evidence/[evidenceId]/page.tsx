import Link from "next/link";
import { isLiveActivity } from "@donordesk/domain/contexts/activities/activity-transitions.js";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/server/auth-context";
import { RecordPlacesEditor } from "@/features/places/presentation/picker/RecordPlacesEditor";
import { getRecordPlaces, placeChoicesFor } from "@/lib/server/place-choices";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { EvidenceDetailSchema, CommentsResponseSchema } from "@/lib/server/schemas";
import { hasCapability } from "@/lib/server/auth-context";
import { InlineError } from "@/components/feedback/PageState";
import { Badge } from "@/components/data/Badge";
import { verificationStatusTone, confidentialityTone } from "@/lib/shared/tone";
import {
  EVIDENCE_TYPE_LABEL,
  EVIDENCE_VERIFICATION_LABEL,
  CONFIDENTIALITY_LABEL,
} from "@/lib/labels";
import { formatDate, formatFileSize } from "@/lib/shared/dates";
import { protectedFileDownloadHref, isByteStoredEvidence } from "@/lib/shared/downloads";
import { EvidenceLinkPanel } from "@/features/evidence/presentation/EvidenceLinkPanel";
import { ActivitiesResponseSchema, LogframeResponseSchema, ReportingPeriodsResponseSchema } from "@/lib/server/schemas";
import { activityOptionLabel, periodOptionLabel, recentFirst } from "@/lib/shared/option-labels";
import { EvidenceTagReview } from "@/features/evidence/presentation/EvidenceTagReview";
import { EvidenceVerificationPanel } from "@/features/evidence/presentation/EvidenceVerificationPanel";
import { CommentsThread } from "@/features/comments/presentation/CommentsThread";

import { Tx } from "@/components/i18n/Tx";
export const dynamic = "force-dynamic";

export default async function EvidenceDetailPage({
  params,
}: {
  params: Promise<{ id: string; evidenceId: string }>;
}) {
  const resolvedParams = await params;
  const ctx = await requireSession();

  const [detailResult, commentsResult, activitiesResult, logframeResult, periodsResult] = await Promise.all([
    gatewayRequest(`/v1/evidence/${resolvedParams.evidenceId}`, EvidenceDetailSchema, ctx.token),
    gatewayRequest(
      `/v1/comments?entityType=evidence&entityId=${resolvedParams.evidenceId}`,
      CommentsResponseSchema,
      ctx.token,
    ),
    gatewayRequest(`/v1/projects/${resolvedParams.id}/activities`, ActivitiesResponseSchema, ctx.token),
    gatewayRequest(`/v1/projects/${resolvedParams.id}/logframe`, LogframeResponseSchema, ctx.token),
    gatewayRequest(`/v1/projects/${resolvedParams.id}/reporting-periods`, ReportingPeriodsResponseSchema, ctx.token),
  ]);

  if (!detailResult.ok) {
    if (detailResult.error.kind === "not_found") notFound();
    return <InlineError title={detailResult.error.message} referenceId={detailResult.error.referenceId} />;
  }
  const evidence = detailResult.value;
  // Phase 56: where the file was collected (its own places, or its activity's).
  const [recordPlaces, placeChoices] = await Promise.all([
    getRecordPlaces(resolvedParams.id, "EVIDENCE", evidence.id, ctx.token),
    placeChoicesFor(resolvedParams.id, ctx.token),
  ]);
  const sensitive = evidence.confidentialityLevel === "SENSITIVE" || evidence.confidentialityLevel === "HIGHLY_SENSITIVE";
  const canVerify = hasCapability(ctx, "evidence.verify");
  const demoMode = process.env.NODE_ENV !== "production";

  // fileUrl is a protected API path like /v1/files/{tenantId/evidence/id.ext} for
  // byte-stored evidence, or a Google Drive web link for Drive-backed evidence.
  const hasProtectedDownload = isByteStoredEvidence(evidence.storageProvider, evidence.fileUrl);
  const downloadHref = protectedFileDownloadHref(evidence.fileUrl, evidence.fileName);
  const driveBacked = evidence.storageProvider === "GOOGLE_DRIVE";
  const driveLink = evidence.driveWebLink || evidence.fileUrl;

  return (
    <div className="page-stack animate-fade-in">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">{evidence.title}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{evidence.fileName}</p>
        </div>
        <div className="flex gap-2">
          <Badge tone={verificationStatusTone(evidence.verificationStatus)}>
            {EVIDENCE_VERIFICATION_LABEL[evidence.verificationStatus] ?? evidence.verificationStatus.replace(/_/g, " ")}
          </Badge>
          <Badge tone={confidentialityTone(evidence.confidentialityLevel)}>
            {CONFIDENTIALITY_LABEL[evidence.confidentialityLevel] ?? evidence.confidentialityLevel.replace(/_/g, " ")}
          </Badge>
        </div>
      </header>

      {sensitive && (
        <div role="alert" className="rounded-xl border border-danger-500/30 bg-danger-500/5 p-4">
          <p className="text-sm font-medium text-danger-700 dark:text-danger-400"><Tx s="Confidential file" /></p>
          <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">
            This file is marked {CONFIDENTIALITY_LABEL[evidence.confidentialityLevel]}. Be careful who you share or
            download it with, and exclude it from exports unless explicitly required.
          </p>
        </div>
      )}

      <section className="card" aria-label="Evidence metadata">
        <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400"><Tx s="Type" /></dt>
            <dd className="font-medium">{EVIDENCE_TYPE_LABEL[evidence.evidenceType] ?? evidence.evidenceType.replace(/_/g, " ")}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400"><Tx s="Size" /></dt>
            <dd className="font-medium">{formatFileSize(evidence.fileSize)}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400"><Tx s="Uploaded" /></dt>
            <dd className="font-medium">{evidence.uploadedAt ? formatDate(evidence.uploadedAt) : "—"}</dd>
          </div>
          {evidence.activityDate ? (
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400"><Tx s="Date of activity" /></dt>
              <dd className="font-medium">{formatDate(evidence.activityDate)}</dd>
            </div>
          ) : null}
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400"><Tx s="Location" /></dt>
            <dd className="font-medium">{evidence.location ?? "—"}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-xs text-slate-500 dark:text-slate-400"><Tx s="Notes" /></dt>
            <dd className="mt-1 whitespace-pre-wrap">{evidence.notes ?? "—"}</dd>
          </div>
        </dl>
        {hasProtectedDownload && (
          <a className="btn mt-4" href={downloadHref}><Tx s="Download file" /></a>
        )}
        {driveBacked && (
          <a className="btn mt-4" href={driveLink} target="_blank" rel="noopener noreferrer"><Tx s="Open in Google Drive" /></a>
        )}
      </section>

      {evidence.textExtractionStatus && evidence.textExtractionStatus !== "EXTRACTED" && (
        <section className="card border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950" role="status" aria-label="Text not read">
          <h2 className="text-sm font-medium text-amber-900 dark:text-amber-100"><Tx s="The words in this file were not read" /></h2>
          <p className="mt-2 text-sm text-amber-900 dark:text-amber-100">
            {evidence.textExtractionNote ?? "No readable text was found in this file."} Until then it cannot be searched, suggested for an activity or quoted in a report.
          </p>
        </section>
      )}

      {evidence.aiSummary && (
        <section className="card" aria-label="AI summary">
          <h2 className="section-title"><Tx s="AI summary" /></h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{evidence.aiSummary}</p>
        </section>
      )}

      {evidence.sensitivityWarning && (
        <div role="alert" className="rounded-xl border border-warning-500/30 bg-warning-500/5 p-4">
          <p className="text-sm text-warning-700 dark:text-warning-400">{evidence.sensitivityWarning}</p>
        </div>
      )}

      {recordPlaces.ok && <section className="card"><RecordPlacesEditor projectId={resolvedParams.id} kind="EVIDENCE" recordId={evidence.id} data={recordPlaces.value} choices={placeChoices.choices} projectIds={placeChoices.projectIds} /></section>}

      <EvidenceLinkPanel
        evidenceId={evidence.id}
        current={{ activityId: evidence.activityId, indicatorId: evidence.indicatorId, reportingPeriodId: evidence.reportingPeriodId }}
        activities={activitiesResult.ok ? recentFirst(activitiesResult.value.items.filter((a) => isLiveActivity(a.status)), (a) => a.activityDate).map((a) => ({ id: a.id, label: activityOptionLabel(a) })) : []}
        indicators={logframeResult.ok ? logframeResult.value.indicators.map((i) => ({ id: i.id, label: `${i.code} — ${i.name}` })) : []}
        periods={periodsResult.ok ? recentFirst(periodsResult.value.items, (p) => p.startDate).map((p) => ({ id: p.id, label: periodOptionLabel(p) })) : []}
        canEdit={hasCapability(ctx, "evidence.upload")}
      />

      <EvidenceTagReview evidenceId={evidence.id} tags={evidence.aiSuggestedTags ?? []} demoMode={demoMode} />

      {canVerify && (
        <EvidenceVerificationPanel
          evidenceId={evidence.id}
          verificationStatus={evidence.verificationStatus}
          sensitive={sensitive}
          reviewNote={evidence.reviewNote}
        />
      )}

      <CommentsThread
        entityType="evidence"
        entityId={evidence.id}
        initialComments={commentsResult.ok ? commentsResult.value.items : []}
      />

      <div className="flex gap-3">
        <Link className="btn-secondary" href={`/projects/${evidence.projectId}/evidence`}><Tx s="Back to evidence library" /></Link>
      </div>
    </div>
  );
}
