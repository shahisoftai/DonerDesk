import { notFound } from "next/navigation";
import { requireSession, hasCapability } from "@/lib/server/auth-context";
import { getListAction, listListsAction } from "@/lib/actions/lists";
import { InlineError } from "@/components/feedback/PageState";
import { PageHeader } from "@/components/layout/Page";
import { ListSettings } from "@/features/records/presentation/ListSettings";

export const dynamic = "force-dynamic";

/** Everything done with a whole list: bring entries in, work out, duplicates, rules, who can see what, closed periods, guided changes, a public link. */
export default async function ListSettingsPage({ params }: { params: Promise<{ listId: string }> }) {
  const { listId } = await params;
  const ctx = await requireSession();
  const list = await getListAction(listId);
  if (!list.ok) return list.error.kind === "not_found" ? notFound() : <InlineError title={list.error.message} referenceId={list.error.referenceId} />;
  const all = await listListsAction();
  const design = hasCapability(ctx, "list.design");
  const tabs = [
    // Bringing in a whole sheet is for those who design or review lists; a field officer adds entries one at a time.
    ...(design || hasCapability(ctx, "list.review") ? (["import"] as const) : []),
    ...(hasCapability(ctx, "results.view") ? (["workout"] as const) : []),
    ...(design ? (["duplicates", "rules", "access", "closed", "changes", "links"] as const) : []),
  ];
  if (tabs.length === 0) notFound();
  return (
    <div className="page-stack animate-fade-in">
      <PageHeader title={`${list.value.name}: tools`} crumbs={[{ label: "Lists", href: "/lists" }, { label: list.value.name, href: `/lists/${listId}` }, { label: "Tools" }]} />
      <ListSettings list={list.value} others={all.ok ? all.value.filter((l) => l.id !== listId) : []} tabs={tabs} />
    </div>
  );
}
