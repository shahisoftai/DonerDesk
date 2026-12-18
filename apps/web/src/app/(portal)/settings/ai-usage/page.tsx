import { notFound } from "next/navigation";
import { requireSession, hasCapability } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { AiSectionRunsResponseSchema } from "@/lib/server/schemas";
import { InlineError } from "@/components/feedback/PageState";
import { Badge } from "@/components/data/Badge";
import { aiRunOutcomeCopy } from "@/lib/reporting-copy";
import { formatDate } from "@/lib/shared/dates";

import { Tx } from "@/components/i18n/Tx";
export const dynamic = "force-dynamic";

/** Dollars with the precision a single section needs: under a cent shows as "< $0.01", never as "$0.00". */
function formatUsd(value: number): string {
  if (value <= 0) return "—";
  return value < 0.01 ? "< $0.01" : `$${value.toFixed(2)}`;
}

const OUTCOME_TONE = { WRITTEN: "success", RECOVERED: "info", STUB: "warning", NO_INPUT: "neutral" } as const;

/** What the AI writer did for the last 50 sections: who wrote each, after how many tries, and why a basic version was used. */
export default async function AiUsagePage() {
  const ctx = await requireSession();
  if (!hasCapability(ctx, "org.manage")) notFound();
  const result = await gatewayRequest("/v1/ai/section-runs", AiSectionRunsResponseSchema, ctx.token);
  if (!result.ok) {
    return <InlineError title={result.error.message} referenceId={result.error.referenceId} />;
  }
  const { counts, runs, monthCostUsd } = result.value;
  return (
    <div className="page-stack animate-fade-in">
      {result.value.alert && (
        <p role="alert" className="rounded-lg border border-warning-500/40 bg-warning-50 px-3 py-2 text-sm text-warning-800 dark:bg-warning-500/10 dark:text-warning-300"><Tx s="The AI writer needs attention: {reason} Check the reasons below, then try the sections again." v={{ reason: result.value.alert.reason }} /></p>
      )}
      <header>
        <h1 className="page-title"><Tx s="AI usage" /></h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          The last {runs.length} sections the AI writer worked on: {counts.WRITTEN} written, {counts.RECOVERED} written after a retry, {counts.STUB} with a basic version
          {counts.NO_INPUT > 0 ? `, ${counts.NO_INPUT} with nothing recorded to write from` : ""}.
        </p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300"><Tx s="Estimated provider cost this month:" />{" "}<strong>{monthCostUsd > 0 ? `$${monthCostUsd.toFixed(2)}` : "none recorded"}</strong><Tx s=". An estimate from list prices, not an invoice." /></p>
      </header>
      {runs.length === 0 ? (
        <p className="card text-sm text-slate-600 dark:text-slate-300"><Tx s="No AI runs yet. They appear here after a report draft is generated." /></p>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <caption className="sr-only"><Tx s="Recent AI section runs" /></caption>
            <thead className="text-xs text-slate-500 dark:text-slate-400">
              <tr>
                <th scope="col" className="px-3 py-2"><Tx s="When" /></th>
                <th scope="col" className="px-3 py-2"><Tx s="Section" /></th>
                <th scope="col" className="px-3 py-2"><Tx s="Result" /></th>
                <th scope="col" className="px-3 py-2"><Tx s="Tries" /></th>
                <th scope="col" className="px-3 py-2"><Tx s="Time" /></th>
                <th scope="col" className="px-3 py-2"><Tx s="Tokens" /></th>
                <th scope="col" className="px-3 py-2"><Tx s="Est. cost" /></th>
              </tr>
            </thead>
            <tbody>
              {runs.map((run) => {
                const copy = aiRunOutcomeCopy(run);
                return (
                  <tr key={run.id} className="trow align-top">
                    <td className="px-3 py-2 text-xs">{formatDate(run.at)}</td>
                    <td className="px-3 py-2">{run.sectionTitle ?? "—"}</td>
                    <td className="px-3 py-2">
                      <Badge tone={OUTCOME_TONE[run.outcome]}>{copy.label}</Badge>
                      {copy.why && <p className="mt-1 max-w-md text-xs text-slate-600 dark:text-slate-300">{copy.why}</p>}
                    </td>
                    <td className="px-3 py-2">{run.attempts}</td>
                    <td className="px-3 py-2 text-xs">{(run.latencyMs / 1000).toFixed(1)} s</td>
                    <td className="px-3 py-2 text-xs">{run.tokens.toLocaleString("en")}</td>
                    <td className="px-3 py-2 text-xs">{formatUsd(run.costUsd)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
