import Link from "next/link";
import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { CollectionFormListSchema } from "@/lib/server/schemas-collection";
import { InlineError } from "@/components/feedback/PageState";
import { FormStarters } from "@/features/collection/presentation/FormStarters";

import { Tx } from "@/components/i18n/Tx";
export const dynamic = "force-dynamic";

const STATUS = { DRAFT: "Draft", PUBLISHED: "Open for answers", CLOSED: "Closed" } as const;

/** The project's collection forms: questions the field team answers, which add up to indicator values once a person accepts them. */
export default async function FormsPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { id } = await params;
  const kitsTab = (await searchParams).tab === "kits";
  const ctx = await requireSession();
  const result = await gatewayRequest(`/v1/projects/${encodeURIComponent(id)}/collection-forms`, CollectionFormListSchema, ctx.token);
  if (!result.ok) return <InlineError title={result.error.message} referenceId={result.error.referenceId} />;
  const canEdit = ctx.capabilities.has("project.edit");
  return (
    <div data-tour-id="forms" className="page-stack animate-fade-in">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="page-title"><Tx s="Collection forms" /></h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-500"><Tx s="Design the questions your team answers in the field. Accepted answers are counted or added up into indicator values for the right period, as drafts for you to review." /></p>
        </div>
        <div className="flex gap-2">
          {/* A plain link on purpose: the field page is opened as a document so the phone can keep it for offline use. */}
          <a className="btn-secondary" href="/field"><Tx s="Work offline" /></a>
          {canEdit && <Link className="btn-primary" href={`/projects/${id}/forms/new`}><Tx s="New form" /></Link>}
        </div>
      </header>
      {canEdit && (
        <nav aria-label="Forms" className="flex gap-1 border-b border-slate-200 text-sm dark:border-white/10">
          {([["Your forms", `/projects/${id}/forms`, !kitsTab], ["Kit assets", `/projects/${id}/forms?tab=kits`, kitsTab]] as const).map(([label, href, active]) => (
            <Link key={href} href={href} prefetch={false} aria-current={active ? "page" : undefined} className={`px-3 py-2 font-medium ${active ? "border-b-2 border-brand-700 text-slate-950 dark:border-brand-300 dark:text-white" : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"}`}><Tx s={label} /></Link>
          ))}
        </nav>
      )}
      {canEdit && kitsTab && (
        <div className="space-y-3">
          <p className="max-w-3xl text-sm text-slate-600 dark:text-slate-300"><Tx s="Ready-made forms and tools provided by DonorDesk. They are not your organisation's forms: nothing is added to this project until you press “Make a draft from this”." /></p>
          <FormStarters projectId={id} />
        </div>
      )}
      {!(canEdit && kitsTab) && (result.value.forms.length === 0 ? (
        <p className="text-sm text-slate-500"><Tx s="No forms yet." />{canEdit && <> <Link className="underline" href={`/projects/${id}/forms?tab=kits`}><Tx s="Start from a kit asset" /></Link></>}</p>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-700">
          {result.value.forms.map((f) => (
            <li key={f.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
              <div>
                <Link className="font-medium hover:underline" href={`/projects/${id}/forms/${f.id}`}>{f.name}</Link>
                <p className="text-xs text-slate-500">{STATUS[f.status]} · {f.fields.length} question{f.fields.length === 1 ? "" : "s"}{f.counts.PENDING > 0 ? ` · ${f.counts.PENDING} waiting for review` : ""}</p>
              </div>
              <span className="text-xs text-slate-500"><Tx s="{ACCEPTED} accepted" v={{ ACCEPTED: f.counts.ACCEPTED }} /></span>
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}
