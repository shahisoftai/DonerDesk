import { notFound } from "next/navigation";
import { requireSession, hasCapability } from "@/lib/server/auth-context";
import { PageHeader } from "@/components/layout/Page";
import { FromFileBuilder } from "@/features/records/presentation/FromFileBuilder";
import { FromWordsBuilder } from "@/features/records/presentation/FromWordsBuilder";

export const dynamic = "force-dynamic";

export default async function FromFilePage() {
  const ctx = await requireSession();
  if (!hasCapability(ctx, "list.design")) notFound();
  return (
    <div className="page-stack animate-fade-in">
      <PageHeader title="Start from a spreadsheet or your own words" crumbs={[{ label: "Lists", href: "/lists" }, { label: "Start from a spreadsheet or your own words" }]} description="Its headings become the questions, or describe what you track. You see what was read before anything is made." />
      <FromFileBuilder />
      <FromWordsBuilder />
    </div>
  );
}
