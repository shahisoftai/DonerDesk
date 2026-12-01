# Search optimisation — Phase 69 (DonorDesk Version 4.01, 2026-12-01)

Rules for code: AGENTS.md (Phase 69). Audit and plan: [`imp/phase69-seo.md`](../imp/phase69-seo.md).

## What changed for a visitor and for Google
- **Every public page says what it is.** Keyword-led titles, one description each, the right address and social preview when a link is shared (ten pages used to preview as the home page).
- **New pages that answer searches**
  - `/use-cases` and six pages under it: logframe software, donor reporting software, offline data collection, indicator tracking, KoboToolbox and SurveyCTO integration, evidence and audit trail. Each has steps, what you get, a stated limit where there is one, and questions.
  - `/compare/activityinfo`, `/devresults`, `/toladata`, `/kobotoolbox`, `/spreadsheets`: DonorDesk beside one tool, from the same sourced matrix as `/compare`.
  - Four articles: how to write a logframe, SMART indicators, donor report structure, offline data collection checklist (each with a cover picture).
- **Richer pages**: the sector index lists each sector's lede and typical indicators; the home page has a Guides band; the footer links use cases and comparisons.
- **Search data**: breadcrumbs on every nested page, FAQ markup on home, pricing, use cases and comparisons, product and price markup on pricing, LinkedIn page and article modified dates on the organisation and articles.
- **Discovery**: `lastmod` for marketing pages in the sitemap, more paths kept out of search in `robots.txt`, `/llms.txt` (plain-text site map for tools that read it).

## Monthly routine (owner)
1. `node apps/web/scripts/seo-audit.mjs` against production: it should print 0 problems.
2. Search Console (Superadmin → Website visitors shows the same data): queries with many impressions and a low click rate need a better title or description; queries at positions 8–20 deserve a new section or an article.
3. Re-read the competitors' own pages every quarter, update `compare-data.ts` and `CHECKED`.
4. Publish one article a month (playbook `docs/marketing/08-articles-and-linkedin.md`); add its row to `ARTICLES` and its cover to `make-article-covers.mjs`.
5. Things only the owner can do: submit `https://donordesk.online/sitemap.xml` in Search Console if not done, request indexing of the new pages (URL inspection), and earn links (directories, M&E communities, guest posts).

## Not built, on purpose
`hreflang` (no per-language URLs), review or rating markup (no reviews), a keywords meta tag (ignored by Google), a Core Web Vitals pass with real-user data (needs Search Console's field data first).
