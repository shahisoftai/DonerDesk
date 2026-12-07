import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { mealRead } from "@/lib/server/meal-fetch";
import { ProjectPeopleResponseSchema } from "@/lib/server/schemas";
import { can } from "@/lib/shared/capabilities";
import { InlineError } from "@/components/feedback/PageState";
import { getTranslator } from "@/lib/server/locale";
import { PageHeader } from "@/components/layout/Page";
import { CohortBoard } from "@/features/meal/presentation/CohortBoard";
import type { CohortSummary, CohortView } from "@/features/meal/domain/types";

export const dynamic = "force-dynamic";

/** Following people over time (Phase 70.5): who has been seen in each round, how many, and how much has changed. */
export default async function CohortsPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ cohort?: string }> }) {
  const { id } = await params;
  const { cohort } = await searchParams;
  const ctx = await requireSession();
  const { t } = await getTranslator();
  const [list, open, people] = await Promise.all([mealRead<{ cohorts: CohortSummary[] }>(ctx.token, "cohort.list", id), cohort ? mealRead<CohortView>(ctx.token, "cohort.get", id, { cohortId: cohort }) : Promise.resolve(null), can(ctx.capabilities, "meal.manage") ? gatewayRequest(`/v1/projects/${encodeURIComponent(id)}/people`, ProjectPeopleResponseSchema, ctx.token) : Promise.resolve(null)]);
  if (!list.ok) return <InlineError title={list.error.message} {...(list.error.referenceId ? { referenceId: list.error.referenceId } : {})} />;
  return (
    <div className="page-stack animate-fade-in" data-tour-id="cohorts">
      <PageHeader title={t("meal.page.cohorts.title")} description={t("meal.page.cohorts.desc")} />
      <CohortBoard projectId={id} cohorts={list.value.cohorts} open={open && open.ok ? open.value : null} canManage={can(ctx.capabilities, "meal.manage")} today={new Date().toISOString().slice(0, 10)} people={people && people.ok ? people.value.items.map((p) => ({ userId: p.userId, name: p.name, role: p.role })) : []} />
    </div>
  );
}
