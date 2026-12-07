import type { Metadata } from "next";
import { apiBaseUrl } from "@/lib/server/api-gateway";
import { getTranslator } from "@/lib/server/locale";
import { PublicFeedbackForm } from "@/features/meal/presentation/PublicFeedbackForm";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> { const { t } = await getTranslator(); return { title: t("meal.pub.title"), robots: { index: false, follow: false } }; }

/** What a person with a feedback link sees: a short form and nothing else. No sign-in, no name asked for; the link is the credential. */
export default async function PublicFeedbackPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const { t } = await getTranslator();
  let label: string | null = null;
  if (/^[A-Za-z0-9_-]{20,100}$/.test(token)) {
    try {
      const response = await fetch(`${apiBaseUrl()}/public/feedback/${encodeURIComponent(token)}`, { cache: "no-store" });
      if (response.ok) label = ((await response.json()) as { label?: string }).label ?? t("meal.pub.title");
    } catch { label = null; }
  }
  if (!label) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="page-title">{t("meal.pub.unavailable")}</h1>
        <p className="mt-2 text-sm text-slate-500">{t("meal.pub.unavailableHint")}</p>
      </main>
    );
  }
  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <h1 className="text-2xl font-bold tracking-tight">{t("meal.pub.title")}</h1>
      <div className="mt-4"><PublicFeedbackForm token={token} label={label} /></div>
    </main>
  );
}
