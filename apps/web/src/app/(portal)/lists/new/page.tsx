import { notFound } from "next/navigation";
import { requireSession, hasCapability } from "@/lib/server/auth-context";
import { PageHeader } from "@/components/layout/Page";
import { ListBuilder } from "@/features/records/presentation/ListBuilder";

export const dynamic = "force-dynamic";

export default async function NewListPage() {
  const ctx = await requireSession();
  if (!hasCapability(ctx, "list.design")) notFound();
  return (
    <div className="page-stack animate-fade-in">
      <PageHeader title="Make a list" crumbs={[{ label: "Lists", href: "/lists" }, { label: "Make a list" }]} description="Name it, then add the questions each entry answers." />
      <ListBuilder />
    </div>
  );
}
