# Articles and LinkedIn playbook (2026-11-30)

**Decision:** the full article lives on our own site (`/articles`); LinkedIn carries a short post with the infographic and sends readers back. LinkedIn Articles get little reach or search traffic and are not ours; our page is findable on Google, measurable (GA4 after consent) and one click from the sign-up. Do not paste the whole article into LinkedIn.

## Per article
1. Publish it (see `Features/75-Articles-Section.md`).
2. LinkedIn **post** = the infographic image + a 100-150 word caption + 3 hashtags (`#MEAL #MonitoringAndEvaluation #NGO`). Put the article link in the **first comment**, added within the first minute (links in the post body lower reach).
3. Reply to every comment in the first hour. Best slots are Tuesday to Thursday mornings in the audience's time zone.
4. A week later, a second post with a different angle (a carousel, one section per slide) linking to the same article.

## LinkedIn rules we follow
- No scraping, auto-connect or auto-message tools: LinkedIn has no official prospecting or messaging API, and bots risk restricting the account. Search (or Sales Navigator) and message by hand; about 20-30 connection requests a day at most. Warm up (follow, comment) before connecting; a note under 300 characters that mentions something specific; no pitch in the first message.
- Target roles: M&E / MEAL managers and officers, grants and programme managers, heads of programmes, country directors; filter by sector and region.
- The prospect lists in `Temp/` (`ngo_contacts.csv`, `DonorDesk_NGO_Prospects_All_Previously_Identified.csv`) hold contact data and are **not committed**.

## Infographic
The first infographic is a 1080 x 1350 PNG (`apps/web/public/articles/data-quality-in-meal.png`, also the article's cover). It was drawn as SVG with the bundled Liberation Sans and rendered with `@resvg/resvg-js` from `node_modules`; the SVG source was kept only in the session scratch folder and is not in the repository. For the next one, write the SVG into `memorybank/docs/marketing/assets/` so it can be edited later. Colours are the Cobalt and Teal brand; the footer line is "Good MEAL is knowing where every number came from."

## Article ideas
Indicator design and definitions; learning and adaptation from data; donor reporting without the scramble; counting people once (unique reach); recording by place; offline field data; what an audit trail is and why donors ask. Keep every product claim to what the code does.
