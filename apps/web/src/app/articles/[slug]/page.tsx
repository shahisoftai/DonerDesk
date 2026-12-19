import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { SiteShell } from "@/components/site/SiteShell";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SITE_URL, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbList } from "@/lib/structured-data";
import {
  ARTICLES, ARTICLE_TOPICS, articleBySlug, formatPublished, relatedArticles,
} from "@/features/articles/domain/articles";
import { loadArticleBody, minutesFor } from "@/features/articles/server/load-article";
import { getLocale } from "@/lib/server/locale";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = articleBySlug((await params).slug);
  if (!a) return {};
  const path = `/articles/${a.slug}`;
  return pageMetadata({
    path, title: a.title, description: a.description, type: "article", publishedTime: a.published, modifiedTime: a.updated ?? a.published,
    section: ARTICLE_TOPICS[a.topic].label, image: { url: a.cover.src, width: a.cover.width, height: a.cover.height, alt: a.cover.alt },
  });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const a = articleBySlug((await params).slug);
  if (!a) notFound();
  const locale = await getLocale();
  const loaded = loadArticleBody(a, locale);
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
    dateModified: a.updated ?? a.published,
    articleSection: ARTICLE_TOPICS[a.topic].label,
    image: `${SITE_URL}${a.cover.src}`,
    inLanguage: "en",
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };

  return (
    <SiteShell footer={<SiteFooter />}>
      <JsonLd data={[jsonLd, breadcrumbList([{ name: "Articles", path: "/articles" }, { name: a.title, path: `/articles/${a.slug}` }])]} />
      <article className="sx-wrap sx-art">
        <p className="sx-art-crumbs"><Link href="/articles" className="sx-link">Articles</Link> › {ARTICLE_TOPICS[a.topic].label}</p>
        <h1>{a.title}</h1>
        <p className="sx-lede">{a.description}</p>
        <p className="sx-art-meta">
          <span className="sx-tag">{ARTICLE_TOPICS[a.topic].label}</span>
          <span>{formatPublished(a.published)}</span>
          <span>{minutesFor(a, locale)} min read</span>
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
