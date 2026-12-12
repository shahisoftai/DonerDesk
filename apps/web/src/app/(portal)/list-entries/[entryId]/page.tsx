import { notFound } from "next/navigation";
import type { FormField } from "@donordesk/domain/contexts/collection/index.js";
import { requireSession, hasCapability } from "@/lib/server/auth-context";
import { entryHistoryAction, entryLabelsAction, getEntryAction, getListAction } from "@/lib/actions/lists";
import { InlineError } from "@/components/feedback/PageState";
import { PageHeader } from "@/components/layout/Page";
import { EntryDetailView } from "@/features/records/presentation/EntryDetailView";
import { chosenIds } from "@/features/records/domain/entry-cells";

export const dynamic = "force-dynamic";

/** One entry of a list (Phase 72). */
export default async function EntryPage({ params }: { params: Promise<{ entryId: string }> }) {
  const { entryId } = await params;
  const ctx = await requireSession();
  const detail = await getEntryAction(entryId);
  if (!detail.ok) return detail.error.kind === "not_found" ? notFound() : <InlineError title={detail.error.message} referenceId={detail.error.referenceId} />;
  const [list, history] = await Promise.all([getListAction(detail.value.entry.listId), entryHistoryAction(entryId)]);
  if (!list.ok) return notFound();
  const labels = await entryLabelsAction(chosenIds(list.value.definition.fields as unknown as FormField[], [detail.value.entry]));
  return (
    <div className="page-stack animate-fade-in">
      <PageHeader title={detail.value.label} crumbs={[{ label: "Lists", href: "/lists" }, { label: list.value.name, href: `/lists/${list.value.id}` }, { label: detail.value.label }]} />
      <EntryDetailView list={list.value} detail={detail.value} history={history.ok ? history.value : []} labels={labels} canEnter={hasCapability(ctx, "list.enter")} canReview={hasCapability(ctx, "list.review")} canDesign={hasCapability(ctx, "list.design")} />
    </div>
  );
}
