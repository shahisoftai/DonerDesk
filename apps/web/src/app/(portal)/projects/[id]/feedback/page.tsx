import { headers } from "next/headers";
import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { mealRead } from "@/lib/server/meal-fetch";
import { ProjectPeopleResponseSchema } from "@/lib/server/schemas";
import { can } from "@/lib/shared/capabilities";
import { InlineError } from "@/components/feedback/PageState";
import { getTranslator } from "@/lib/server/locale";
import { PageHeader } from "@/components/layout/Page";
import { FeedbackBoard } from "@/features/meal/presentation/FeedbackBoard";
import type { CaseRow, FeedbackLinkRow, Person, Trends } from "@/features/meal/domain/types";

export const dynamic = "force-dynamic";

/** Feedback and complaints (Phase 70.1): what the people the project serves have said, who is dealing with it, and whether they were told the outcome. */
export default async function FeedbackPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await requireSession();
  const { t } = await getTranslator();
  const canHandle = can(ctx.capabilities, "feedback.handle"), canManage = can(ctx.capabilities, "meal.manage");
  const [list, trends, links, people] = await Promise.all([
    mealRead<{ cases: CaseRow[] }>(ctx.token, "feedback.list", id),
    canHandle ? mealRead<Trends>(ctx.token, "feedback.trends", id) : Promise.resolve(null),
    canManage ? mealRead<{ links: FeedbackLinkRow[] }>(ctx.token, "feedback.links", id) : Promise.resolve(null),
    canHandle ? gatewayRequest(`/v1/projects/${encodeURIComponent(id)}/people`, ProjectPeopleResponseSchema, ctx.token) : Promise.resolve(null),
  ]);
  if (!list.ok) return <InlineError title={list.error.message} {...(list.error.referenceId ? { referenceId: list.error.referenceId } : {})} />;
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("x-forwarded-host") ?? h.get("host") ?? ""}`;
  const handlers: Person[] = people && people.ok ? people.value.items.filter((p) => ["ADMIN", "PROJECT_MANAGER", "ME_OFFICER", "COMPLIANCE_OFFICER"].includes(p.role)) : [];
  return (
    <div className="page-stack animate-fade-in" data-tour-id="feedback">
      <PageHeader title={t("meal.page.feedback.title")} description={t("meal.page.feedback.desc")} />
      <FeedbackBoard projectId={id} cases={list.value.cases} trends={trends && trends.ok ? trends.value : null} links={links && links.ok ? links.value.links : null} people={handlers} canHandle={canHandle} canManage={canManage} today={new Date().toISOString().slice(0, 10)} origin={origin} />
    </div>
  );
}
