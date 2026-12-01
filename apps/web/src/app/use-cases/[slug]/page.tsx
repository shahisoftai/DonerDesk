import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/site/SiteShell";
import { SiteFooter } from "@/components/site/SiteFooter";
import { USE_CASES, useCaseBySlug } from "@/components/site/use-cases-data";
import { ARTICLES } from "@/features/articles/domain/articles";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbList, faqPage } from "@/lib/structured-data";

export function generateStaticParams() {
  return USE_CASES.map((u) => ({ slug: u.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const page = useCaseBySlug((await params).slug);
  if (!page) return {};
  return pageMetadata({ path: `/use-cases/${page.slug}`, title: page.seoTitle, description: page.description });
}

export default async function UseCasePage({ params }: { params: Promise<{ slug: string }> }) {
  const page = useCaseBySlug((await params).slug);
  if (!page) notFound();
  const articles = page.articles.map((s) => ARTICLES.find((a) => a.slug === s)).filter((a) => a !== undefined);
  const related = page.related.map((s) => USE_CASES.find((u) => u.slug === s)).filter((u) => u !== undefined);
  return (
    <SiteShell footer={<SiteFooter />}>
      <JsonLd data={[breadcrumbList([{ name: "Use cases", path: "/use-cases" }, { name: page.seoTitle, path: `/use-cases/${page.slug}` }]), faqPage(page.faqs)]} />
      <section className="sx-hero" style={{ paddingBottom: 24 }}>
        <div className="sx-wrap">
          <p className="sx-crumbs"><Link href="/use-cases">Use cases</Link> › <b>{page.eyebrow}</b></p>
          <p className="sx-eyebrow" style={{ marginTop: 18 }}>{page.eyebrow}</p>
          <h1 style={{ marginTop: 14, fontSize: "clamp(34px,4.6vw,56px)", fontWeight: 800, maxWidth: "22ch" }}>{page.headline}</h1>
          <p className="sx-lede" style={{ marginTop: 18 }}>{page.lede}</p>
          <div className="sx-cta-row">
            <Link className="sx-btn sx-primary" href="/signup">Create a free workspace</Link>
            <Link className="sx-btn sx-ghost" href="/tour">Take the product tour</Link>
          </div>
        </div>
      </section>

      <section className="sx-band">
        <div className="sx-wrap">
          <div className="sx-sec-head"><p className="sx-eyebrow">How it works</p><h2>From first step to finished work.</h2></div>
          <div className="sx-grid sx-g2">
            {page.steps.map((s, i) => <div className="sx-card" key={s.title}><p className="sx-eyebrow" style={{ fontSize: 11 }}>Step {i + 1}</p><h3 style={{ marginTop: 8 }}>{s.title}</h3><p>{s.text}</p></div>)}
          </div>
        </div>
      </section>

      <section>
        <div className="sx-wrap" style={{ maxWidth: 860 }}>
          <div className="sx-sec-head"><p className="sx-eyebrow">What you get</p><h2>Included in every workspace.</h2></div>
          <ul className="sx-prose">{page.gets.map((g) => <li key={g}>{g}</li>)}</ul>
          {page.limit && <p className="sx-notice"><b>Good to know.</b> {page.limit}</p>}
        </div>
      </section>

      <section className="sx-band" id="faq">
        <div className="sx-wrap" style={{ maxWidth: 860 }}>
          <div className="sx-sec-head"><p className="sx-eyebrow">Questions</p><h2>What people ask.</h2></div>
          {page.faqs.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        </div>
      </section>

      {(articles.length > 0 || related.length > 0) && (
        <section>
          <div className="sx-wrap">
            <div className="sx-sec-head"><p className="sx-eyebrow">Keep going</p><h2>Related reading and use cases.</h2></div>
            <div className="sx-grid sx-g3">
              {articles.map((a) => <Link key={a.slug} href={`/articles/${a.slug}`} className="sx-card"><p className="sx-eyebrow" style={{ fontSize: 11 }}>Article</p><h3 style={{ marginTop: 8 }}>{a.title}</h3><p>{a.description}</p></Link>)}
              {related.map((u) => <Link key={u.slug} href={`/use-cases/${u.slug}`} className="sx-card"><p className="sx-eyebrow" style={{ fontSize: 11 }}>Use case</p><h3 style={{ marginTop: 8 }}>{u.seoTitle}</h3><p>{u.description}</p></Link>)}
            </div>
            <div className="sx-final" style={{ marginTop: 32 }}>
              <h2>See it with your own programme.</h2>
              <p>Create a free workspace, or book a 20-minute walkthrough.</p>
              <div className="sx-cta-row" style={{ justifyContent: "center", margin: 0 }}>
                <Link className="sx-btn sx-primary" href="/signup">Create a free workspace</Link>
                <Link className="sx-btn sx-ghost" href="/contact-sales">Book a walkthrough</Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </SiteShell>
  );
}
