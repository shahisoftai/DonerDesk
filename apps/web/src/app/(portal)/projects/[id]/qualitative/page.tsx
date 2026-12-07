import { requireSession } from "@/lib/server/auth-context";
import { gatewayRequest } from "@/lib/server/api-gateway";
import { OrganizationProfileSchema } from "@/lib/server/schemas";
import { mealRead } from "@/lib/server/meal-fetch";
import { can } from "@/lib/shared/capabilities";
import { InlineError, PermissionState } from "@/components/feedback/PageState";
import { getTranslator } from "@/lib/server/locale";
import { PageHeader } from "@/components/layout/Page";
import { QualitativeBoard, type OpenSource } from "@/features/meal/presentation/QualitativeBoard";
import type { CodeRow, SourceSummary, Theme } from "@/features/meal/domain/types";

export const dynamic = "force-dynamic";

/** Qualitative analysis (Phase 70.3): code interviews and open answers, and see what people said, with their words. */
export default async function QualitativePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ source?: string }> }) {
  const { id } = await params;
  const { source } = await searchParams;
  const ctx = await requireSession();
  const { t } = await getTranslator();
  if (!can(ctx.capabilities, "meal.manage")) return <PermissionState message="Coding interviews and open answers is for the people who manage monitoring and evaluation on this project." />;
  const [book, list, themes, open, org] = await Promise.all([
    mealRead<{ codes: CodeRow[]; updatedAt: string | null }>(ctx.token, "qual.codebook", id),
    mealRead<{ sources: SourceSummary[] }>(ctx.token, "qual.sources", id),
    mealRead<{ themes: Theme[] }>(ctx.token, "qual.themes", id),
    source ? mealRead<{ source: { id: string; title: string; text: string }; codings: OpenSource["codings"]; suggestions: OpenSource["suggestions"]; dismissedCount: number }>(ctx.token, "qual.source", id, { sourceId: source }) : Promise.resolve(null),
    gatewayRequest("/v1/organization", OrganizationProfileSchema, ctx.token),
  ]);
  if (!book.ok) return <InlineError title={book.error.message} {...(book.error.referenceId ? { referenceId: book.error.referenceId } : {})} />;
  const openSource: OpenSource | null = open && open.ok ? { id: open.value.source.id, title: open.value.source.title, text: open.value.source.text, codings: open.value.codings, suggestions: open.value.suggestions, dismissedCount: open.value.dismissedCount ?? 0 } : null;
  return (
    <div className="page-stack animate-fade-in" data-tour-id="qualitative">
      <PageHeader title={t("meal.page.qualitative.title")} description={t("meal.page.qualitative.desc")} />
      <QualitativeBoard projectId={id} codes={book.value.codes} codebookUpdatedAt={book.value.updatedAt} sources={list.ok ? list.value.sources : []} open={openSource} themes={themes.ok ? themes.value.themes : []} canEdit aiAvailable={org.ok && org.value.askAccess === "AVAILABLE" && !ctx.external} />
    </div>
  );
}
