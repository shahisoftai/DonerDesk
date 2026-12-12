import Link from "next/link";
import { notFound } from "next/navigation";
import type { FormField } from "@donordesk/domain/contexts/collection/index.js";
import { requireSession, hasCapability } from "@/lib/server/auth-context";
import { entryLabelsAction, getListAction, listEntriesAction } from "@/lib/actions/lists";
import { InlineError } from "@/components/feedback/PageState";
import { PageHeader } from "@/components/layout/Page";
import { ListEntries } from "@/features/records/presentation/ListEntries";
import { chosenIds } from "@/features/records/domain/entry-cells";

export const dynamic = "force-dynamic";

export default async function ListPage({ params, searchParams }: { params: Promise<{ listId: string }>; searchParams: Promise<{ q?: string; page?: string }> }) {
  const { listId } = await params;
  const { q = "", page = "1" } = await searchParams;
  const ctx = await requireSession();
  const list = await getListAction(listId);
  if (!list.ok) return list.error.kind === "not_found" ? notFound() : <InlineError title={list.error.message} referenceId={list.error.referenceId} />;
  const offset = (Math.max(Number(page) || 1, 1) - 1) * 50;
  const entries = await listEntriesAction(listId, { search: q, offset, limit: 50 });
  if (!entries.ok) return <InlineError title={entries.error.message} referenceId={entries.error.referenceId} />;
  const labels = await entryLabelsAction(chosenIds(list.value.definition.fields as unknown as FormField[], entries.value.entries));
  const design = (
    <>
      <Link className="btn-secondary btn-sm" href={`/lists/${listId}/settings`}>Tools</Link>
      {hasCapability(ctx, "list.design") && <Link className="btn-secondary btn-sm" href={`/lists/${listId}/design`}>Change the questions</Link>}
    </>
  );
  return (
    <div className="page-stack animate-fade-in">
      <PageHeader title={list.value.name} crumbs={[{ label: "Lists", href: "/lists" }, { label: list.value.name }]} actions={design} />
      <ListEntries list={list.value} entries={entries.value.entries} total={entries.value.total} search={q} labels={labels} canEnter={hasCapability(ctx, "list.enter")} />
    </div>
  );
}
