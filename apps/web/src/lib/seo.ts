import type { Metadata } from "next";
import { WIKI_CATEGORIES } from "@/components/support/wikiCategories";

import { pageMetadata } from "./page-metadata";

export { SITE_URL, SITE_NAME, SITE_TITLE_SUFFIX, DEFAULT_OG_IMAGE, pageMetadata, type PageMetaInput } from "./page-metadata";

/** Routes that must never be indexed (auth, checkout, invites, session endpoints). */
export const NOINDEX_METADATA: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

/** A support description shorter than a results page shows gets the site's own sentence, so a snippet is never a few words, and a long one is cut at a word. */
export function padDescription(d: string): string {
  const tail = " Step-by-step help from the DonorDesk support centre.";
  if (d.length > 170) return `${d.slice(0, 166).replace(/\s+\S*$/, "")}…`;
  return d.length >= 70 ? d : `${d.replace(/\.?$/, ".")}${tail}`;
}

export function supportCategory(slug: string) {
  return WIKI_CATEGORIES.find((c) => c.slug === slug);
}

export function supportCategoryMetadata(slug: string): Metadata {
  const cat = supportCategory(slug);
  if (!cat) return {};
  return pageMetadata({ path: `/support/${slug}`, title: `${cat.name}: DonorDesk support`, description: padDescription(cat.description) });
}

export function supportArticleMetadata(slug: string, article: string): Metadata {
  const cat = supportCategory(slug);
  const entry = cat?.articles.find((a) => a.href === `/support/${slug}/${article}`);
  if (!cat || !entry) return {};
  return pageMetadata({ path: entry.href, title: entry.title, description: padDescription(entry.description), type: "article", section: cat.name });
}

/** Every indexable support URL, derived from the same catalogue that drives the navigation. */
export function supportPaths(): string[] {
  const paths = new Set<string>([
    "/support",
    "/support/contact",
    "/support/videos",
    "/support/reference-faq",
    "/support/reference-glossary",
    "/support/reference-file-formats",
    "/support/reference-error-codes",
    "/support/reference-keyboard-shortcuts",
    "/support/reference-donor-reporting-guidelines",
  ]);
  for (const cat of WIKI_CATEGORIES) {
    paths.add(`/support/${cat.slug}`);
    for (const a of cat.articles) paths.add(a.href);
  }
  return [...paths];
}
