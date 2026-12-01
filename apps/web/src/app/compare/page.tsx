import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbList } from "@/lib/structured-data";
import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";
import { SiteFooter } from "@/components/site/SiteFooter";
import { CompareMatrix } from "@/components/site/CompareMatrix";
import { CHECKED, VENDORS } from "@/components/site/compare-data";
import { COMPARE_PAGES } from "@/components/site/compare-pages";

export const metadata: Metadata = pageMetadata({ path: "/compare", title: "Compare DonorDesk: ActivityInfo, DevResults, TolaData", description: "A feature-by-feature comparison of DonorDesk with ActivityInfo, DevResults, TolaData, KoboToolbox and spreadsheets, using what each vendor states on its own site." });

export default function ComparePage() {
  return (
    <SiteShell footer={<SiteFooter />}>
      <JsonLd data={breadcrumbList([{ name: "Compare", path: "/compare" }])} />
      <section className="sx-hero" style={{ paddingBottom: 20 }}>
        <div className="sx-wrap">
          <p className="sx-eyebrow">Compare</p>
          <h1 style={{ marginTop: 14, fontSize: "clamp(34px,4.6vw,56px)", fontWeight: 800, maxWidth: "20ch" }}>How DonorDesk compares with what you may be using.</h1>
          <p className="sx-lede" style={{ marginTop: 16 }}>Different tools are built for different jobs. Below is a feature-by-feature comparison across planning, data collection, dashboards, reporting, evidence, access, integrations and security, using what each vendor states on its own website.</p>
          <p className="sx-notice">We compare only what each vendor publishes on its own website. We last read those pages on {CHECKED} and re-check them every quarter. If something here is out of date, <Link href="/contact-sales" className="sx-link">tell us</Link> and we will fix it.</p>
        </div>
      </section>

      <section style={{ paddingTop: 16 }}>
        <div className="sx-wrap sx-wrap-wide">
          <CompareMatrix />
          <p className="sx-fine" style={{ maxWidth: "120ch" }}>A grey dash means we did not find the feature on the pages we read, not that the tool lacks it. A red cross is used only where a vendor says it does not offer something. Prices and features change; check the vendor before you decide. Product names belong to their owners.</p>
        </div>
      </section>

      <section>
        <div className="sx-wrap">
          <div className="sx-sec-head"><p className="sx-eyebrow">One by one</p><h2>Looking for an alternative to a specific tool?</h2><p className="sx-lede">Each page sets DonorDesk beside one tool, with the same sources and the same date.</p></div>
          <div className="sx-grid sx-g3">
            {COMPARE_PAGES.map((c) => <Link key={c.slug} href={`/compare/${c.slug}`} className="sx-card"><h3>{VENDORS.find((v) => v.id === c.vendor)!.name}</h3><p>{c.lede}</p></Link>)}
          </div>
        </div>
      </section>

      <section>
        <div className="sx-wrap">
          <div className="sx-sec-head"><p className="sx-eyebrow">What DonorDesk adds</p><h2>One record from the first target to the donor&apos;s question.</h2><p className="sx-lede">Other tools are strong at parts of this. DonorDesk is built around keeping the whole chain in one place.</p></div>
          <div className="sx-grid sx-g2">
            <div className="sx-card"><h3>Run the programme</h3><p>Logframe, work plan, risks, budgets and teams in one record, with a role for each person who touches it.</p></div>
            <div className="sx-card"><h3>Measure against targets</h3><p>Indicators against their own targets, by place and group, in charts, dashboards and maps. Gaps show as gaps, never as zero.</p></div>
            <div className="sx-card"><h3>Prove it</h3><p>Evidence stays linked to the value or activity it supports, every change is in a tamper-evident log, and approved figures cannot change under a report.</p></div>
            <div className="sx-card"><h3>Report from the record</h3><p>Upload a donor template once. Drafts cite the activity or value behind each statement, checks run before submission, and a person approves.</p></div>
          </div>
        </div>
      </section>

      <section className="sx-band">
        <div className="sx-wrap">
          <div className="sx-sec-head"><p className="sx-eyebrow">Which fits</p><h2>When another tool is the better choice, we say so.</h2></div>
          <div className="sx-grid sx-g2">
            <div className="sx-card sx-fit"><h3>A spreadsheet is enough when…</h3><p>You run one small project, one person keeps the numbers, and a single donor asks for a simple report. When you add a second donor or a second person, the rebuilding starts.</p></div>
            <div className="sx-card sx-fit"><h3>KoboToolbox is the right tool when…</h3><p>You only need to collect survey data. Keep using it. DonorDesk brings its submissions in as records you review, so collection stays where it is strongest.</p></div>
            <div className="sx-card sx-fit"><h3>A vendor-led platform fits when…</h3><p>You are a large programme that wants a bespoke set-up and hands-on training, and has budgeted for it. DonorDesk is self-serve and priced for teams that want to start this week.</p></div>
            <div className="sx-card sx-fit"><h3>DonorDesk fits when…</h3><p>You want planning, field data, results, evidence and donor reports in one record, you report to more than one funder, and you want to see where you stand before they ask.</p></div>
          </div>
        </div>
      </section>

      <section>
        <div className="sx-wrap">
          <div className="sx-final">
            <h2>Try it with your own project.</h2>
            <p>Create a free workspace and bring a real grant. Move your data in with Excel.</p>
            <div className="sx-cta-row" style={{ justifyContent: "center", margin: 0 }}>
              <Link className="sx-btn sx-primary" href="/signup">Create a free workspace</Link>
              <Link className="sx-btn sx-ghost" href="/tour">Take the product tour</Link>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
