import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { mealRead } from "@/lib/server/meal-fetch";
import { mealAnswer } from "@/lib/server/schemas-meal";
import { can } from "@/lib/shared/capabilities";
import { InlineError } from "@/components/feedback/PageState";
import { getTranslator } from "@/lib/server/locale";
import { PageHeader } from "@/components/layout/Page";
import { EvaluationBoard } from "@/features/meal/presentation/EvaluationBoard";
import type { EvaluationRow, LearningRow } from "@/features/meal/domain/types";

export const dynamic = "force-dynamic";

/** Evaluation and learning (Phase 70.2): plan an evaluation, answer its recommendations, and keep what the team learns. */
export default async function EvaluationsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await requireSession();
  const { t } = await getTranslator();
  const [ev, learn, sheet] = await Promise.all([mealRead<{ evaluations: EvaluationRow[] }>(ctx.token, "evaluation.list", id), mealRead<{ entries: LearningRow[]; learnedWithoutChange: number }>(ctx.token, "learning.list", id), gatewayRequest(`/v1/projects/${encodeURIComponent(id)}/data-sheet`, mealAnswer<{ periods: Array<{ id: string; label: string }> }>(), ctx.token)]);
  if (!ev.ok) return <InlineError title={ev.error.message} {...(ev.error.referenceId ? { referenceId: ev.error.referenceId } : {})} />;
  return (
    <div className="page-stack animate-fade-in" data-tour-id="evaluations">
      <PageHeader title={t("meal.page.evaluations.title")} description={t("meal.page.evaluations.desc")} />
      <EvaluationBoard projectId={id} evaluations={ev.value.evaluations} learning={learn.ok ? learn.value.entries : []} withoutChange={learn.ok ? learn.value.learnedWithoutChange : 0} canEdit={can(ctx.capabilities, "meal.manage")} reports={sheet.ok ? sheet.value.periods.map((p) => ({ id: p.id, label: p.label })) : []} today={new Date().toISOString().slice(0, 10)} />
    </div>
  );
}
