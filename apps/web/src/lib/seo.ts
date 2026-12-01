import type { Metadata } from "next";
import { WIKI_CATEGORIES } from "@/components/support/wikiCategories";

import { pageMetadata } from "./page-metadata";

export { SITE_URL, SITE_NAME, SITE_TITLE_SUFFIX, DEFAULT_OG_IMAGE, pageMetadata, type PageMetaInput } from "./page-metadata";

/** Routes that must never be indexed (auth, checkout, invites, session endpoints). */
export const NOINDEX_METADATA: Metadata = {
  robots: { index: false, follow: false, nocache: true },
};

export function supportCategory(slug: string) {
  return WIKI_CATEGORIES.find((c) => c.slug === slug);
}

export function supportCategoryMetadata(slug: string): Metadata {
  const cat = supportCategory(slug);
  if (!cat) return {};
  return pageMetadata({ path: `/support/${slug}`, title: `${cat.name}: DonorDesk support`, description: cat.description });
}

export function supportArticleMetadata(slug: string, article: string): Metadata {
  const cat = supportCategory(slug);
  const entry = cat?.articles.find((a) => a.href === `/support/${slug}/${article}`);
  if (!cat || !entry) return {};
  return pageMetadata({ path: entry.href, title: `${entry.title} (${cat.name})`, description: entry.description, type: "article", section: cat.name });
}

/** Every indexable support URL, derived from the same catalogue that drives the navigation. */
export function supportPaths(): string[] {
  const paths = new Set<string>([
    "/support",
    "/support/contact",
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
