import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";
import { SiteFooter } from "@/components/site/SiteFooter";
import { USE_CASES } from "@/components/site/use-cases-data";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbList, itemList } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  path: "/use-cases",
  title: "Use cases: logframes, donor reports, field data, indicators",
  description: "What DonorDesk does for each job: logframe software, donor reporting, offline data collection, indicator tracking, KoboToolbox integration and audit evidence.",
});

export default function UseCasesPage() {
  return (
    <SiteShell footer={<SiteFooter />}>
      <JsonLd data={[breadcrumbList([{ name: "Use cases", path: "/use-cases" }]), itemList("DonorDesk use cases", USE_CASES.map((u) => ({ name: u.seoTitle, path: `/use-cases/${u.slug}` })))]} />
      <section className="sx-hero" style={{ paddingBottom: 24 }}>
        <div className="sx-wrap">
          <p className="sx-eyebrow">Use cases</p>
          <h1 style={{ marginTop: 14, fontSize: "clamp(34px,4.6vw,56px)", fontWeight: 800, maxWidth: "22ch" }}>Start from the job you need done.</h1>
          <p className="sx-lede" style={{ marginTop: 16 }}>Each page says what DonorDesk does for one job, how it works step by step, and where its limits are.</p>
        </div>
      </section>
      <section>
        <div className="sx-wrap">
          <div className="sx-grid sx-g3">
            {USE_CASES.map((u) => (
              <Link key={u.slug} href={`/use-cases/${u.slug}`} className="sx-card">
                <p className="sx-eyebrow" style={{ fontSize: 11 }}>{u.eyebrow}</p>
                <h2 style={{ fontSize: 20, marginTop: 8 }}>{u.seoTitle}</h2>
                <p>{u.description}</p>
              </Link>
            ))}
          </div>
          <p className="sx-notice">Looking for your sector instead? See <Link href="/solutions">solutions by sector</Link>, or <Link href="/compare">compare DonorDesk with other tools</Link>.</p>
        </div>
      </section>
    </SiteShell>
  );
}
