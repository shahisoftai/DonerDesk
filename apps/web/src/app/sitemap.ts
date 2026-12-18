import type { MetadataRoute } from "next";
import { SITE_URL, supportPaths } from "@/lib/seo";
import { ARTICLES } from "@/features/articles/domain/articles";
import { SECTOR_PAGES } from "@/components/site/site-data";
import { USE_CASES } from "@/components/site/use-cases-data";
import { COMPARE_PAGES } from "@/components/site/compare-pages";

const STATIC: Array<{ path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }> = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/platform", priority: 0.9, changeFrequency: "monthly" },
  { path: "/features", priority: 0.9, changeFrequency: "monthly" },
  { path: "/pricing", priority: 0.9, changeFrequency: "monthly" },
  { path: "/compare", priority: 0.8, changeFrequency: "monthly" },
  ...COMPARE_PAGES.map((c) => ({ path: `/compare/${c.slug}`, priority: 0.7, changeFrequency: "monthly" as const })),
  { path: "/use-cases", priority: 0.8, changeFrequency: "monthly" },
  ...USE_CASES.map((u) => ({ path: `/use-cases/${u.slug}`, priority: 0.8, changeFrequency: "monthly" as const })),
  { path: "/solutions", priority: 0.8, changeFrequency: "monthly" },
  ...SECTOR_PAGES.map((s) => ({ path: `/solutions/${s.slug}`, priority: 0.7, changeFrequency: "monthly" as const })),
  { path: "/tour", priority: 0.8, changeFrequency: "monthly" },
  { path: "/security", priority: 0.7, changeFrequency: "monthly" },
  { path: "/trust", priority: 0.7, changeFrequency: "monthly" },
  { path: "/security/disclosure", priority: 0.5, changeFrequency: "yearly" },
  { path: "/signup", priority: 0.7, changeFrequency: "monthly" },
  { path: "/articles", priority: 0.7, changeFrequency: "weekly" },
  { path: "/contact-sales", priority: 0.6, changeFrequency: "monthly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
  { path: "/cookies", priority: 0.3, changeFrequency: "yearly" },
  { path: "/dpa", priority: 0.3, changeFrequency: "yearly" },
  { path: "/subprocessors", priority: 0.3, changeFrequency: "yearly" },
  { path: "/acceptable-use", priority: 0.3, changeFrequency: "yearly" },
  { path: "/refunds", priority: 0.3, changeFrequency: "yearly" },
  { path: "/maps/sources", priority: 0.2, changeFrequency: "yearly" },
];

/** The day the public marketing pages were last changed in substance (Phase 69). Legal pages carry their own dates in the page. */
const CHECKED_ISO = "2026-10-28"; // the comparison matrix's own date (compare-data CHECKED)
const MARKETING_UPDATED = "2026-12-01";
const LEGAL_PATHS = new Set(["/privacy", "/terms", "/cookies", "/dpa", "/subprocessors", "/acceptable-use", "/refunds", "/maps/sources"]);

export default function sitemap(): MetadataRoute.Sitemap {
  const support = supportPaths().map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "monthly" as const,
    priority: path === "/support" ? 0.7 : path.split("/").length > 3 ? 0.5 : 0.6,
  }));
  return [
    ...STATIC.map((s) => ({ url: s.path === "/" ? SITE_URL : `${SITE_URL}${s.path}`, changeFrequency: s.changeFrequency, priority: s.priority, ...(LEGAL_PATHS.has(s.path) ? {} : { lastModified: s.path.startsWith("/compare/") ? CHECKED_ISO : MARKETING_UPDATED }) })),
    ...ARTICLES.map((a) => ({ url: `${SITE_URL}/articles/${a.slug}`, changeFrequency: "monthly" as const, priority: 0.6, lastModified: a.published })),
    ...support,
  ];
}
