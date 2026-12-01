# Phase 69 — Search optimisation for the public site (2026-12-01)

Branch `0026-simpler-project`. Audit method: live crawl of 12 public pages on 2026-12-01 (title, description, H1/H2 count, canonical, Open Graph, JSON-LD types, images, word count, headers, robots, sitemap) plus a read of the code that produces them.

## 1. Audit findings

| # | Finding | Evidence | Severity |
| - | ------- | -------- | -------- |
| A1 | **Open Graph is wrong on 10 of 12 pages.** A page that sets no `openGraph` inherits the home page's, so `og:url` is `https://donordesk.online` and `og:title` is the home title on pricing, features, platform, compare, solutions, sectors, tour, security, support. Shared links preview the wrong page, and `/articles` has no `og:image` at all. | live HTML | High |
| A2 | **Titles carry no search phrase.** "The platform", "Every feature", "Product Tour", "Plans & Pricing", "Talk to Sales", "Security & Trust". Sector titles say "Health programmes" with no product noun. | live HTML | High |
| A3 | **No page targets a buying search.** One compare page covers four competitors, so "ActivityInfo alternative", "DevResults alternative", "TolaData alternative" have no landing page. Nothing targets "logframe software", "donor reporting software", "offline data collection", "KoboToolbox integration". | site map | High |
| A4 | **One article.** The only long-term content lever has one entry. No article answers a how-to search ("how to write a logframe", "SMART indicators examples"). | `ARTICLES` | High |
| A5 | **Structured data is global only.** Every page carries the same Organization / WebSite / WebApplication graph. No `BreadcrumbList` (the sector, article and compare pages have a visible crumb with no markup), no `FAQPage` (pricing has 8 questions in the page), no price offers beyond "0", no `sameAs` for the LinkedIn page, no `dateModified` on articles. | live HTML | Medium |
| A6 | **Thin pages.** `/solutions` has 207 words and no H2; `/platform` 752; `/support` 385. | live crawl | Medium |
| A7 | **Sitemap has no `lastmod` for static pages**; only articles have one. | `sitemap.xml` | Low |
| A8 | **robots.txt does not list** `/embed`, `/field`, `/collect`, `/welcome`, which are not for search. | `robots.ts` | Low |
| A9 | **Internal links are thin.** The footer is the only cross-link; no page links to a comparison, a use case or an article; the home page links to none of them. | code | Medium |
| A10 | **No machine-readable summary for AI answer engines** (no `llms.txt`). | live | Low |
| A11 | Article cover is the LCP image but has no priority hint; below-the-fold images have no `loading="lazy"`. | code | Low |
| A12 | No repeatable check. A title, description or og:url regression would ship unseen. | tests | Medium |

Already sound (kept): HTTPS, www and http redirect (301), canonical on every page, one H1 on every page, `lang`, `max-snippet` robots hints, sitemap, `robots.txt` allow/disallow, alt text on every image, 200 responses at 0.8-1.7 s, analytics only on an allow-list.

Deliberately not done: `hreflang` (the four interface languages change by cookie on the same address, so there are no separate URLs to point at), a `keywords` meta tag (ignored by Google), review/rating markup (there are no reviews; inventing them is forbidden).

## 2. Batches

- **69.0 Metadata correctness.** One `pageMetadata()` helper (pure, `lib/seo.ts`) that always sets canonical, title, description, Open Graph (url, title, description, type, image) and Twitter. Every public page uses it. Keyword-led titles, descriptions 70-160 characters. Sitemap `lastmod`. robots additions. (A1, A2, A7, A8)
- **69.1 Structured data.** Pure builders in `lib/structured-data.ts` and one `JsonLd` component (escapes `<`). `BreadcrumbList` on every nested page, `FAQPage` on pricing and the use-case pages, `SoftwareApplication` with the real plan prices on pricing, `sameAs` on the Organization, `dateModified` on articles. (A5)
- **69.2 Pages that answer searches.** `/compare/[vendor]` (ActivityInfo, DevResults, TolaData, KoboToolbox, spreadsheets) built from the existing comparison matrix, so its facts stay the vendors' own published statements. `/use-cases` and `/use-cases/[slug]` (six pages, claims taken from the product's own invariants). Richer `/solutions` index. (A3, A6)
- **69.3 Articles.** Four how-to articles with covers, each linking to the product page that does the job. `dateModified` support. (A4)
- **69.4 Internal links and discovery.** Footer column for use cases and comparisons, a "Guides" band on the home page, related links on compare pages, `llms.txt`, lazy/priority image hints. (A9, A10, A11)
- **69.5 Guard and measurement.** `tests/unit/seo.test.mts` (every marketing page uses the helper; title and description limits for every registry; every internal link resolves; JSON-LD builders), `scripts/seo-audit.mjs` (the live crawl used above, reusable monthly), route-map rows. Then commit, deploy web (`SCOPE=web`), re-run the crawl against production. (A12)

## 3. Rules this phase adds (copied to AGENTS.md)

- A public page's metadata comes from `pageMetadata()`; a page that does not set Open Graph inherits the home page's, so never write a bare `title`/`description` pair.
- A comparison page states only what the matrix states (the vendors' own published words, `CHECKED` date). A use-case page states only what the product does today.
- Structured data describes what is visible on the page (FAQ answers are the page's own text, prices come from `PLAN_CATALOG`).

## 4. Verification

Unit tests; `scripts/seo-audit.mjs` against a local production build, then against `https://donordesk.online` after the deploy; every new URL returns 200 and is in the sitemap; Google's rich-result and Search Console URL inspection are the owner's to run (they need the owner's login).
