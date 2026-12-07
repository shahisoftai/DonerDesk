import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { mealRead } from "@/lib/server/meal-fetch";
import { mealAnswer } from "@/lib/server/schemas-meal";
import { ProjectPeopleResponseSchema } from "@/lib/server/schemas";
import { can } from "@/lib/shared/capabilities";
import { InlineError } from "@/components/feedback/PageState";
import { getTranslator } from "@/lib/server/locale";
import { PageHeader } from "@/components/layout/Page";
import { QualityBoard } from "@/features/meal/presentation/QualityBoard";
import type { CycleSummary, CycleView } from "@/features/meal/domain/types";

export const dynamic = "force-dynamic";

interface SheetLite { indicators: Array<{ id: string; code: string; name: string }>; periods: Array<{ id: string; label: string }> }

/** Data quality (Phase 70.4): check reported figures against the records behind them, score the sites, act, and check again. */
export default async function QualityPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ cycle?: string }> }) {
  const { id } = await params;
  const { cycle } = await searchParams;
  const ctx = await requireSession();
  const { t } = await getTranslator();
  const [list, open, sheet, people] = await Promise.all([
    mealRead<{ cycles: CycleSummary[] }>(ctx.token, "quality.list", id),
    cycle ? mealRead<CycleView>(ctx.token, "quality.get", id, { cycleId: cycle }) : Promise.resolve(null),
    gatewayRequest(`/v1/projects/${encodeURIComponent(id)}/data-sheet`, mealAnswer<SheetLite>(), ctx.token),
    gatewayRequest(`/v1/projects/${encodeURIComponent(id)}/people`, ProjectPeopleResponseSchema, ctx.token),
  ]);
  if (!list.ok) return <InlineError title={list.error.message} {...(list.error.referenceId ? { referenceId: list.error.referenceId } : {})} />;
  const lite = sheet.ok ? sheet.value : { indicators: [], periods: [] };
  return (
    <div className="page-stack animate-fade-in" data-tour-id="quality">
      <PageHeader title={t("meal.page.quality.title")} description={t("meal.page.quality.desc")} />
      <QualityBoard projectId={id} cycles={list.value.cycles} open={open && open.ok ? open.value : null} people={people.ok ? people.value.items : []} indicators={lite.indicators.map((i) => ({ id: i.id, code: i.code, name: i.name }))} periods={lite.periods.map((p) => ({ id: p.id, label: p.label }))} canEdit={can(ctx.capabilities, "meal.manage")} />
    </div>
  );
}
