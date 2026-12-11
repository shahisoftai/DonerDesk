import { notFound } from "next/navigation";
import { requireSession, hasCapability } from "@/lib/server/auth-context";
import { getListAction } from "@/lib/actions/lists";
import { InlineError } from "@/components/feedback/PageState";
import { PageHeader } from "@/components/layout/Page";
import { ListBuilder } from "@/features/records/presentation/ListBuilder";

export const dynamic = "force-dynamic";

export default async function ListDesignPage({ params }: { params: Promise<{ listId: string }> }) {
  const { listId } = await params;
  const ctx = await requireSession();
  if (!hasCapability(ctx, "list.design")) notFound();
  const r = await getListAction(listId);
  if (!r.ok) return r.error.kind === "not_found" ? notFound() : <InlineError title={r.error.message} referenceId={r.error.referenceId} />;
  return (
    <div className="page-stack animate-fade-in">
      <PageHeader title={`Change ${r.value.name}`} crumbs={[{ label: "Lists", href: "/lists" }, { label: r.value.name, href: `/lists/${listId}` }, { label: "Change" }]} />
      <ListBuilder list={r.value as never} />
    </div>
  );
}
