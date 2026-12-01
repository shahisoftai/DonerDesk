import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbList } from "@/lib/structured-data";
import Link from "next/link";
import { SiteShell } from "@/components/site/SiteShell";
import { SiteFooter } from "@/components/site/SiteFooter";
import {
  ARTICLES, ARTICLE_TOPICS, articlesNewestFirst, formatPublished, parseTopic, topicsInUse, type ArticleMeta,
} from "@/features/articles/domain/articles";
import { minutesFor } from "@/features/articles/server/load-article";

export const metadata: Metadata = pageMetadata({ path: "/articles", title: "MEAL, donor reporting and programme management articles", description: "Practical articles for MEAL teams, programme managers and grants staff: logframes, indicators, data quality, donor reporting and field data." });

function Cover({ a, className }: { a: ArticleMeta; className?: string }) {
  return (
    <div className={`sx-art-cover ${className ?? ""}`}>
      <img src={a.cover.src} width={a.cover.width} height={a.cover.height} alt={a.cover.alt} loading="lazy" />
    </div>
  );
}

function Meta({ a }: { a: ArticleMeta }) {
  return (
    <p className="sx-art-meta">
      <span className="sx-tag">{ARTICLE_TOPICS[a.topic].label}</span>
      <span>{formatPublished(a.published)}</span>
      <span>{minutesFor(a)} min read</span>
    </p>
  );
}

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const topic = parseTopic((await searchParams).topic);
  const all = articlesNewestFirst();
  const shown = topic ? all.filter((a) => a.topic === topic) : all;
  const [featured, ...rest] = shown;
  const topics = topicsInUse();

  return (
    <SiteShell footer={<SiteFooter />}>
      <JsonLd data={breadcrumbList([{ name: "Articles", path: "/articles" }])} />
      <section className="sx-hero" style={{ paddingBottom: 24 }}>
        <div className="sx-wrap">
          <p className="sx-eyebrow">Articles</p>
          <h1 style={{ marginTop: 14, fontSize: "clamp(34px,4.6vw,56px)", fontWeight: 800, maxWidth: "20ch" }}>Practical writing for people who run programmes.</h1>
          <p className="sx-lede" style={{ marginTop: 16 }}>Short, useful articles on MEAL, donor reporting and programme management, written for M&amp;E teams, programme managers and grants staff. Looking for step-by-step help with the product? Visit the <Link href="/support" className="sx-link">support centre</Link>.</p>
          {topics.length > 1 && (
            <nav className="sx-art-topics" aria-label="Topics">
              <Link className="sx-chip" href="/articles" aria-pressed={topic === null}>All</Link>
              {topics.map((t) => (
                <Link key={t} className="sx-chip" href={`/articles?topic=${t}`} aria-pressed={topic === t}>{ARTICLE_TOPICS[t].label}</Link>
              ))}
            </nav>
          )}
        </div>
      </section>

      <section style={{ paddingTop: 8 }}>
        <div className="sx-wrap">
          {!featured && (
            <div className="sx-card"><h3>Nothing here yet</h3><p>There are no articles on this topic yet. <Link href="/articles" className="sx-link">See all articles</Link>.</p></div>
          )}
          {featured && (
            <Link href={`/articles/${featured.slug}`} className="sx-art-feature">
              <Cover a={featured} />
              <div className="sx-art-feature-body">
                <p className="sx-eyebrow">{shown.length > 1 || ARTICLES.length > 1 ? "Latest" : "New"}</p>
                <h2>{featured.title}</h2>
                <p className="sx-lede">{featured.description}</p>
                <Meta a={featured} />
                <span className="sx-art-more">Read the article →</span>
              </div>
            </Link>
          )}
          {rest.length > 0 && (
            <div className="sx-grid sx-g3" style={{ marginTop: 24 }}>
              {rest.map((a) => (
                <Link key={a.slug} href={`/articles/${a.slug}`} className="sx-card sx-art-card">
                  <Cover a={a} />
                  <Meta a={a} />
                  <h3>{a.title}</h3>
                  <p>{a.description}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section>
        <div className="sx-wrap">
          <div className="sx-final">
            <h2>See it work on your own project.</h2>
            <p>Plan, collect, verify and report in one record.</p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
              <Link className="sx-btn sx-primary" href="/signup">Start with DonorDesk</Link>
              <Link className="sx-btn sx-ghost" href="/contact-sales">Talk to us</Link>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
