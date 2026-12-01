# Articles section — `/articles` (DonorDesk Version 4.01, 2026-11-30)

Rules for code: AGENTS.md (Phase 68). Publishing and LinkedIn playbook: [`docs/marketing/08-articles-and-linkedin.md`](../docs/marketing/08-articles-and-linkedin.md).

## What a visitor gets
- **`/articles`**: a public page on the marketing frame (same header, theme switch, language switcher and footer as `/compare`). A hero, one featured card (the newest article, with its infographic), a grid of the rest, topic chips (shown only when two or more topics are in use; `?topic=` filters), and a sign-up call to action.
- **`/articles/<slug>`**: breadcrumb, title, topic, date, reading time, the infographic with a download link, the article text, a call to action and "Keep reading" cards (same topic first, then newest). Search and sharing data: page title, description, social preview image, Google article data (JSON-LD).
- Header "Resources" highlights on articles; the footer's Company column links to Articles. `/sitemap.xml` lists the index and every article. Analytics runs on `/articles` and everything under it (after consent), like the other public pages.

## How to publish an article
1. Add `apps/web/content/articles/<slug>.md`. Its first `# ` heading is the title (the page draws the title itself, so the file's heading is dropped).
2. Put the picture in `apps/web/public/articles/` (1080 x 1350 for LinkedIn works).
3. Add one row to `ARTICLES` in `apps/web/src/features/articles/domain/articles.ts` (slug, title, description 40-200 characters, topic, published day, file, cover with a real description).
4. `pnpm --filter @donordesk/web exec node --experimental-strip-types --test tests/unit/articles.test.mts`, then deploy web-only (`SCOPE=web`; the deploy script already ships `content/`).
A new topic is a key in `ARTICLE_TOPICS`.

## Where the code is
- Domain (pure): `features/articles/domain/articles.ts` (`ARTICLES`, `ARTICLE_TOPICS`, `articlesNewestFirst`, `relatedArticles`, `parseTopic`, `topicsInUse`, `readMinutes`, `formatPublished`).
- Server: `features/articles/server/load-article.ts` (reads the markdown; `ARTICLES_CONTENT_DIR` overrides the folder).
- Pages: `app/articles/page.tsx`, `app/articles/[slug]/page.tsx`; styles `.sx-art-*` and `.sx-prose` at the end of `components/site/site.css`.
- Test: `tests/unit/articles.test.mts` (unique slugs, real topic, body file and cover exist, analytics allow-list, ordering, helpers).

## First article
"Can You Prove Your Numbers? Data Quality in MEAL" (`data-quality-in-meal`), published 2026-11-30, with the LinkedIn infographic as its cover. Its DonorDesk claims were written from what the code does (review workflow, evidence links, locks after approval, "missing is never 0", claim checks, append-only audit log, entry windows).

## Not built
- Author names (the byline is fixed "By the DonorDesk team"); an RSS feed; search or tags beyond one topic; translations (articles are English only; the page chrome follows the site's language switcher); a "last updated" date.
- A signed-out browser check of the live pages beyond HTTP status and the page title (done 2026-11-30: 200 on the index, the article and the image; unknown slug 404 locally).
