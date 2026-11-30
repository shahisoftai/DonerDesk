import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { SiteShell } from "@/components/site/SiteShell";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SITE_URL } from "@/lib/seo";
import {
  ARTICLES, ARTICLE_TOPICS, articleBySlug, formatPublished, relatedArticles,
} from "@/features/articles/domain/articles";
import { loadArticleBody, minutesFor } from "@/features/articles/server/load-article";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = articleBySlug((await params).slug);
  if (!a) return {};
  const path = `/articles/${a.slug}`;
  return {
    title: `${a.title} — DonorDesk`,
    description: a.description,
    alternates: { canonical: path },
    openGraph: {
      title: a.title, description: a.description, url: path, type: "article", publishedTime: a.published,
      section: ARTICLE_TOPICS[a.topic].label, images: [{ url: a.cover.src, width: a.cover.width, height: a.cover.height, alt: a.cover.alt }],
    },
    twitter: { card: "summary_large_image", title: a.title, description: a.description, images: [a.cover.src] },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const a = articleBySlug((await params).slug);
  if (!a) notFound();
  const loaded = loadArticleBody(a);
  if (!loaded) notFound();
  const url = `${SITE_URL}/articles/${a.slug}`;
  const related = relatedArticles(a.slug, 3);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    url,
    mainEntityOfPage: url,
    datePublished: a.published,
    articleSection: ARTICLE_TOPICS[a.topic].label,
    image: `${SITE_URL}${a.cover.src}`,
    inLanguage: "en",
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };

  return (
    <SiteShell footer={<SiteFooter />}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article className="sx-wrap sx-art">
        <p className="sx-art-crumbs"><Link href="/articles" className="sx-link">Articles</Link> › {ARTICLE_TOPICS[a.topic].label}</p>
        <h1>{a.title}</h1>
        <p className="sx-lede">{a.description}</p>
        <p className="sx-art-meta">
          <span className="sx-tag">{ARTICLE_TOPICS[a.topic].label}</span>
          <span>{formatPublished(a.published)}</span>
          <span>{minutesFor(a)} min read</span>
          <span>By the DonorDesk team</span>
        </p>

        <figure className="sx-art-figure">
          <img src={a.cover.src} width={a.cover.width} height={a.cover.height} alt={a.cover.alt} />
          <figcaption>Save or share the infographic. <a className="sx-link" href={a.cover.src} download>Download the image</a></figcaption>
        </figure>

        <div className="sx-prose">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              a: ({ href, children }) =>
                href?.startsWith("/") ? <Link href={href}>{children}</Link> : <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>,
            }}
          >
            {loaded.body}
          </ReactMarkdown>
        </div>

        <div className="sx-final sx-art-cta">
          <h2>Make every number provable.</h2>
          <p>DonorDesk keeps plans, field data, evidence and donor reports in one record.</p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
            <Link className="sx-btn sx-primary" href="/signup">Start with DonorDesk</Link>
            <Link className="sx-btn sx-ghost" href="/tour">Take the product tour</Link>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section>
          <div className="sx-wrap">
            <div className="sx-sec-head"><p className="sx-eyebrow">Keep reading</p><h2>More articles</h2></div>
            <div className="sx-grid sx-g3">
              {related.map((r) => (
                <Link key={r.slug} href={`/articles/${r.slug}`} className="sx-card sx-art-card">
                  <p className="sx-art-meta"><span className="sx-tag">{ARTICLE_TOPICS[r.topic].label}</span><span>{formatPublished(r.published)}</span></p>
                  <h3>{r.title}</h3>
                  <p>{r.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </SiteShell>
  );
}
