import { SITE_URL } from "@/lib/seo";
import { ARTICLES } from "@/features/articles/domain/articles";
import { SECTOR_PAGES } from "@/components/site/site-data";
import { USE_CASES } from "@/components/site/use-cases-data";
import { COMPARE_PAGES } from "@/components/site/compare-pages";

export const dynamic = "force-static";

/** A plain-text map of the public site for tools that read it (llmstxt.org). Built from the same registries as the sitemap. */
export function GET() {
  const link = (path: string, name: string, note: string) => `- [${name}](${SITE_URL}${path}): ${note}`;
  const lines = [
    "# DonorDesk",
    "",
    "> Project and programme management for NGOs and the funders who back them: logframe, work plan, offline field data collection, indicators, maps, dashboards, evidence and donor reports drafted from the record and approved by a person.",
    "",
    "## Product",
    link("/platform", "Platform", "How planning, collection, tracking, evidence and reporting fit together"),
    link("/features", "Features", "Every feature and what to know before relying on it"),
    link("/pricing", "Pricing", "Free plan, Team and Growth plans, Enterprise by contract"),
    link("/security", "Security and trust", "Isolation, audit log, backups and sub-processors"),
    link("/trust", "Trust centre", "Plain-words summary of data protection and contracts"),
    "",
    "## Use cases",
    ...USE_CASES.map((u) => link(`/use-cases/${u.slug}`, u.seoTitle, u.description)),
    "",
    "## Solutions by sector",
    ...SECTOR_PAGES.map((s) => link(`/solutions/${s.slug}`, s.seoTitle, s.metaDescription)),
    "",
    "## Comparisons",
    ...COMPARE_PAGES.map((c) => link(`/compare/${c.slug}`, c.seoTitle, c.description)),
    "",
    "## Articles",
    ...ARTICLES.map((a) => link(`/articles/${a.slug}`, a.title, a.description)),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
