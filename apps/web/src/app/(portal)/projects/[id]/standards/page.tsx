import { REGISTRIES } from "@donordesk/domain";
import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { mealRead } from "@/lib/server/meal-fetch";
import { mealAnswer } from "@/lib/server/schemas-meal";
import { can } from "@/lib/shared/capabilities";
import { InlineError } from "@/components/feedback/PageState";
import { getTranslator } from "@/lib/server/locale";
import { PageHeader } from "@/components/layout/Page";
import { StandardsBoard, type IndicatorLite } from "@/features/meal/presentation/StandardsBoard";

export const dynamic = "force-dynamic";

interface SheetLite { indicators: Array<{ id: string; code: string; name: string; type: string; isRate: boolean }> }

/** Standards and exports (Phase 70.6, 70.7): map indicators to the lists donors use, download reference sheets and IATI results, see cost per result. */
export default async function StandardsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await requireSession();
  const { t } = await getTranslator();
  const [maps, sheet] = await Promise.all([mealRead<{ byIndicator: Record<string, Array<{ registry: string; code: string }>> }>(ctx.token, "standards.mappings", id), gatewayRequest(`/v1/projects/${encodeURIComponent(id)}/data-sheet`, mealAnswer<SheetLite>(), ctx.token)]);
  if (!maps.ok) return <InlineError title={maps.error.message} {...(maps.error.referenceId ? { referenceId: maps.error.referenceId } : {})} />;
  const indicators: IndicatorLite[] = sheet.ok ? sheet.value.indicators.map((i) => ({ id: i.id, code: i.code, name: i.name, additive: !i.isRate && (i.type === "NUMBER" || i.type === "CURRENCY") })) : [];
  const registries = Object.values(REGISTRIES).map((r) => ({ key: r.key, name: r.name, reviewed: r.reviewed, entries: r.entries.map((e) => ({ code: e.code, label: e.label })) }));
  return (
    <div className="page-stack animate-fade-in" data-tour-id="standards">
      <PageHeader title={t("meal.page.standards.title")} description={t("meal.page.standards.desc")} />
      <StandardsBoard projectId={id} indicators={indicators} byIndicator={maps.value.byIndicator} registries={registries} canEdit={can(ctx.capabilities, "meal.manage")} canSeeCost={can(ctx.capabilities, "finance.view") && can(ctx.capabilities, "results.view")} />
    </div>
  );
}
