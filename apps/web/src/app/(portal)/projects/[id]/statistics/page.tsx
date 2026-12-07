import { getTranslator } from "@/lib/server/locale";
import { PageHeader } from "@/components/layout/Page";
import { StatsCalculator } from "@/features/meal/presentation/StatsCalculator";

export const dynamic = "force-dynamic";

/** Statistics (Phase 70.0): plan a sample, say how much weight a share can bear, and check whether a change between two rounds is more than chance. */
export default async function StatisticsPage() {
  const { t } = await getTranslator();
  return (
    <div className="page-stack animate-fade-in" data-tour-id="statistics">
      <PageHeader title={t("meal.page.statistics.title")} description={t("meal.page.statistics.desc")} />
      <StatsCalculator />
    </div>
  );
}
