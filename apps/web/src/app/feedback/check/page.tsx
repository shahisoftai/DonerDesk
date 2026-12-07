import type { Metadata } from "next";
import { getTranslator } from "@/lib/server/locale";
import { FeedbackStatusForm } from "@/features/meal/presentation/FeedbackStatusForm";

export async function generateMetadata(): Promise<Metadata> { const { t } = await getTranslator(); return { title: t("meal.pub.check.title"), robots: { index: false, follow: false } }; }

/** How a case is going, for someone holding the code they were given. Nothing about who handled it is ever shown. */
export default async function FeedbackCheckPage() {
  const { t } = await getTranslator();
  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <h1 className="text-2xl font-bold tracking-tight">{t("meal.pub.check.title")}</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{t("meal.pub.check.intro")}</p>
      <div className="mt-4"><FeedbackStatusForm /></div>
    </main>
  );
}
