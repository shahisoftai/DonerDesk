import { notFound } from "next/navigation";
import { requireSession, hasCapability } from "@/lib/server/auth-context";
import { PageHeader } from "@/components/layout/Page";
import { FromFileBuilder } from "@/features/records/presentation/FromFileBuilder";

export const dynamic = "force-dynamic";

export default async function FromFilePage() {
  const ctx = await requireSession();
  if (!hasCapability(ctx, "list.design")) notFound();
  return (
    <div className="page-stack animate-fade-in">
      <PageHeader title="Start from a spreadsheet" crumbs={[{ label: "Lists", href: "/lists" }, { label: "Start from a spreadsheet" }]} description="Its headings become the questions. You see what was read before anything is made." />
      <FromFileBuilder />
    </div>
  );
}
