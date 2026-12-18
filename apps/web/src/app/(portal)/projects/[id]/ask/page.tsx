import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { OrganizationProfileSchema } from "@/lib/server/schemas";
import { AskPanel } from "@/features/ask/presentation/AskPanel";

import { Tx } from "@/components/i18n/Tx";
export const dynamic = "force-dynamic";

export default async function AskPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await requireSession();
  const org = await gatewayRequest("/v1/organization", OrganizationProfileSchema, ctx.token);
  const enabled = org.ok && org.value.askAccess === "AVAILABLE" && !ctx.external;
  const notInPlan = org.ok && org.value.askAccess === "NOT_IN_PLAN";
  return (
    <div data-tour-id="ask" className="page-stack animate-fade-in">
      <header>
        <h1 className="page-title"><Tx s="Ask about this project" /></h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-500"><Tx s="Put a question to the project's recorded values, accepted activities and evidence. Every sentence of the answer names the records it rests on." /></p>
      </header>
      {enabled ? <AskPanel projectId={id} /> : (
        <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700 dark:bg-white/5 dark:text-slate-200">
          {ctx.external ? "Ask DonorDesk is not available to outside partners." : notInPlan ? <><Tx s="Ask about your projects is part of the Team plan and above." />{" "}<a className="underline" href="/settings/billing"><Tx s="See plans" /></a>.</> : <>Ask DonorDesk is switched off for this organisation. {ctx.capabilities.has("org.manage") ? <><Tx s="You can turn it on in" />{" "}<a className="underline" href="/settings"><Tx s="Settings" /></a>.</> : "An administrator can turn it on in Settings."}</>}
        </p>
      )}
    </div>
  );
}
