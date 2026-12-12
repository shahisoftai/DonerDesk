import type { Metadata } from "next";
import { apiBaseUrl } from "@/lib/server/api-gateway";
import { PublicEntryForm } from "@/features/records/presentation/PublicEntryForm";
import type { FormField } from "@donordesk/domain/contexts/collection/index.js";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Add an entry", robots: { index: false, follow: false } };

/** What a person with a public list link sees: the questions that can be asked in public, and a way to send them. No sign-in; the link is the credential. */
export default async function AddEntryPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  let form: { name: string; noun: string; fields: FormField[] } | null = null;
  if (/^[A-Za-z0-9_-]{20,100}$/.test(token)) {
    try {
      const r = await fetch(`${apiBaseUrl()}/public/entries/${encodeURIComponent(token)}`, { cache: "no-store" });
      if (r.ok) form = await r.json();
    } catch { form = null; }
  }
  if (!form) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="page-title">This page is not available</h1>
        <p className="mt-2 text-sm text-slate-500">The link may have expired or been stopped. Ask whoever sent it for a new one.</p>
      </main>
    );
  }
  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <h1 className="text-2xl font-bold tracking-tight">{form.name}</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Fill in what you know and send it.</p>
      <div className="mt-6"><PublicEntryForm token={token} fields={form.fields} /></div>
    </main>
  );
}
