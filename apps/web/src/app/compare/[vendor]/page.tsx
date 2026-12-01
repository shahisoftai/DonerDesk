import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/site/SiteShell";
import { SiteFooter } from "@/components/site/SiteFooter";
import { HeadToHead } from "@/components/site/HeadToHead";
import { CHECKED, VENDORS } from "@/components/site/compare-data";
import { COMPARE_PAGES, comparePageBySlug } from "@/components/site/compare-pages";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbList, faqPage } from "@/lib/structured-data";

export function generateStaticParams() {
  return COMPARE_PAGES.map((p) => ({ vendor: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ vendor: string }> }): Promise<Metadata> {
  const page = comparePageBySlug((await params).vendor);
  if (!page) return {};
  return pageMetadata({ path: `/compare/${page.slug}`, title: page.seoTitle, description: page.description });
}

export default async function ComparePageForVendor({ params }: { params: Promise<{ vendor: string }> }) {
  const page = comparePageBySlug((await params).vendor);
  if (!page) notFound();
  const them = VENDORS.find((v) => v.id === page.vendor)!;
  const faqs = [
    { q: `What is ${them.name}?`, a: them.summary },
    { q: `When is ${them.name} the better choice?`, a: page.vendorFits },
    { q: `When does DonorDesk fit better than ${them.name}?`, a: page.donordeskFits },
  ];
  const others = COMPARE_PAGES.filter((p) => p.slug !== page.slug);
  return (
    <SiteShell footer={<SiteFooter />}>
      <JsonLd data={[breadcrumbList([{ name: "Compare", path: "/compare" }, { name: them.name, path: `/compare/${page.slug}` }]), faqPage(faqs)]} />
      <section className="sx-hero" style={{ paddingBottom: 20 }}>
        <div className="sx-wrap">
          <p className="sx-crumbs"><Link href="/compare">Compare</Link> › <b>{them.name}</b></p>
          <h1 style={{ marginTop: 14, fontSize: "clamp(34px,4.6vw,56px)", fontWeight: 800, maxWidth: "22ch" }}>{page.headline}</h1>
          <p className="sx-lede" style={{ marginTop: 16 }}>{page.lede}</p>
          <p className="sx-notice">We compare only what each vendor publishes on its own website, last read on {CHECKED}. A dash means we did not find the feature on the pages we read, not that the tool lacks it. Tell us if anything is out of date.</p>
        </div>
      </section>

      <section>
        <div className="sx-wrap">
          <div className="sx-grid sx-g2">
            <div className="sx-card sx-fit"><h2 style={{ fontSize: 22 }}>{them.name} fits when…</h2><p>{page.vendorFits}</p>{them.site && <a className="sx-more" href={them.site} target="_blank" rel="noopener noreferrer">Read {them.name}&apos;s own site</a>}</div>
            <div className="sx-card sx-fit"><h2 style={{ fontSize: 22 }}>DonorDesk fits when…</h2><p>{page.donordeskFits}</p><Link className="sx-more" href="/tour">Take the product tour</Link></div>
          </div>
          {page.together && <p className="sx-notice" style={{ marginTop: 18 }}><b>Using both.</b> {page.together}</p>}
        </div>
      </section>

      <section className="sx-band">
        <div className="sx-wrap sx-wrap-wide">
          <div className="sx-sec-head"><p className="sx-eyebrow">Feature by feature</p><h2>DonorDesk and {them.name}, side by side.</h2></div>
          <HeadToHead vendor={page.vendor} />
        </div>
      </section>

      <section>
        <div className="sx-wrap" style={{ maxWidth: 860 }}>
          <div className="sx-sec-head"><p className="sx-eyebrow">Questions</p><h2>Quick answers.</h2></div>
          {faqs.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </div>
      </section>

      <section className="sx-band">
        <div className="sx-wrap">
          <div className="sx-sec-head"><p className="sx-eyebrow">More comparisons</p><h2>Other tools people ask about.</h2></div>
          <div className="sx-grid sx-g2">
            {others.map((o) => <Link key={o.slug} href={`/compare/${o.slug}`} className="sx-card"><h3>{VENDORS.find((v) => v.id === o.vendor)!.name}</h3><p>{o.lede}</p></Link>)}
            <Link href="/compare" className="sx-card"><h3>All tools in one table</h3><p>Set DonorDesk beside any mix of the tools above.</p></Link>
          </div>
          <div className="sx-final" style={{ marginTop: 32 }}>
            <h2>Try it with your own project.</h2>
            <p>Create a free workspace, bring a real grant and see which fits.</p>
            <div className="sx-cta-row" style={{ justifyContent: "center", margin: 0 }}>
              <Link className="sx-btn sx-primary" href="/signup">Create a free workspace</Link>
              <Link className="sx-btn sx-ghost" href="/contact-sales">Book a walkthrough</Link>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
