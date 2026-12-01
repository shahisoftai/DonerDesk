import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbList } from "@/lib/structured-data";
import { PublicTour } from "@/features/tour/presentation/PublicTour";
import { SiteShell } from "@/components/site/SiteShell";
import { SiteFooter } from "@/components/site/SiteFooter";

export const metadata: Metadata = pageMetadata({ path: "/tour", title: "Product tour: see DonorDesk in six steps", description: "Tour DonorDesk by chapter or by role: plan from your documents, collect offline in the field, track results by place, build dashboards, prove every figure and report to donors." });

export default function TourPage() {
  return (
    <SiteShell footer={<SiteFooter />}>
      <JsonLd data={breadcrumbList([{ name: "Product tour", path: "/tour" }])} />
      <PublicTour />
    </SiteShell>
  );
}
