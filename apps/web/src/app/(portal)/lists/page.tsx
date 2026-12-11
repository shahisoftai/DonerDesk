import Link from "next/link";
import { requireSession, hasCapability } from "@/lib/server/auth-context";
import { listListsAction } from "@/lib/actions/lists";
import { InlineError, EmptyState } from "@/components/feedback/PageState";
import { PageHeader } from "@/components/layout/Page";

export const dynamic = "force-dynamic";

/** Lists (Phase 72): the organisation's own kinds of things, such as Schools, Facilities or Vehicles, each with its entries. */
export default async function ListsPage() {
  const ctx = await requireSession();
  const r = await listListsAction();
  if (!r.ok) return <InlineError title={r.error.message} referenceId={r.error.referenceId} />;
  const canDesign = hasCapability(ctx, "list.design");
  const make = canDesign ? <Link className="btn-primary btn-md" href="/lists/new">Make a list</Link> : null;
  return (
    <div className="page-stack animate-fade-in" data-tour-id="lists-home">
      <PageHeader title="Lists" description="Keep your own lists, such as schools, facilities or vehicles, once. Any form can then choose from them." actions={make} />
      {r.value.length === 0 ? (
        <EmptyState title="No lists yet" action={make}>A list is kept once and chosen from everywhere: visits choose a school, inspections choose a facility.</EmptyState>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {r.value.map((l) => (
            <li key={l.id}>
              <Link href={`/lists/${l.id}`} className="card block p-4 hover:border-brand-400">
                <p className="font-semibold">{l.name}</p>
                <p className="mt-1 text-sm text-muted">{l.definition.fields.length} {l.definition.fields.length === 1 ? "question" : "questions"}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
