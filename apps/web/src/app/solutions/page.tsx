import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbList } from "@/lib/structured-data";
import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SECTOR_PAGES } from "@/components/site/site-data";

export const metadata: Metadata = pageMetadata({ path: "/solutions", title: "M&E software by sector: WASH, health, nutrition", description: "See how DonorDesk fits water and sanitation, health, nutrition, education, food security and protection programmes, with indicators and reports for each." });

export default function SolutionsIndex() {
  return (
    <SiteShell footer={<SiteFooter />}>
      <JsonLd data={breadcrumbList([{ name: "Solutions", path: "/solutions" }])} />
      <section className="sx-hero" style={{ paddingBottom: 24 }}>
        <div className="sx-wrap">
          <p className="sx-eyebrow">Solutions</p>
          <h1 style={{ marginTop: 14, fontSize: "clamp(34px,4.6vw,56px)", fontWeight: 800, maxWidth: "22ch" }}>See it in the words of your own work.</h1>
          <p className="sx-lede" style={{ marginTop: 16 }}>Choose your sector to see the indicators, dashboards and reports a programme like yours uses. Every sector starts from an editable dashboard template.</p>
        </div>
      </section>
      <section style={{ paddingTop: 8 }}>
        <div className="sx-wrap sx-grid sx-g3">
          {SECTOR_PAGES.map((s) => (
            <div className="sx-card" key={s.slug}>
              <h2 style={{ fontSize: 19, marginBottom: 8 }}>{s.name}</h2>
              <p>{s.lede}</p>
              <p style={{ marginTop: 8 }}><b>Typical indicators:</b> {s.indicatorExample}.</p>
              <Link className="sx-more" href={`/solutions/${s.slug}`}>{s.name} programme software →</Link>
            </div>
          ))}
        </div>
      </section>
      <section className="sx-band">
        <div className="sx-wrap">
          <div className="sx-sec-head"><p className="sx-eyebrow">What every sector gets</p><h2>The same record underneath, in your sector&apos;s words.</h2></div>
          <div className="sx-grid sx-g3">
            <div className="sx-card"><h3>Indicators to start from</h3><p>A library of indicators for each sector, with definitions and units. You set the targets and review each one before use.</p></div>
            <div className="sx-card"><h3>Dashboards to edit</h3><p>Every sector starts from a dashboard template that you can change, with charts, maps and key figures for the indicators you chose.</p></div>
            <div className="sx-card"><h3>Reports on the donor&apos;s template</h3><p>Reports are drafted from your verified results and checked before a person approves them.</p></div>
          </div>
          <p className="sx-notice">Looking for a job rather than a sector? See <Link href="/use-cases">use cases</Link> such as <Link href="/use-cases/logframe-software">logframe software</Link>, <Link href="/use-cases/donor-reporting-software">donor reporting</Link> and <Link href="/use-cases/offline-data-collection">offline data collection</Link>.</p>
        </div>
      </section>
    </SiteShell>
  );
}
