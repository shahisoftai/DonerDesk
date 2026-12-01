import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import test from "node:test";
import { DEFAULT_OG_IMAGE, SITE_URL, pageMetadata } from "../../src/lib/page-metadata.ts";
import { breadcrumbList, faqPage, itemList, jsonLdText, softwareWithOffers } from "../../src/lib/structured-data.ts";
import { USE_CASES } from "../../src/components/site/use-cases-data.ts";
import { COMPARE_PAGES } from "../../src/components/site/compare-pages.ts";
import { VENDORS } from "../../src/components/site/compare-data.ts";
import { SECTOR_PAGES } from "../../src/components/site/site-data.ts";
import { ARTICLES } from "../../src/features/articles/domain/articles.ts";
import { isAnalyticsRoute } from "../../src/features/analytics/domain/analytics-routes.ts";

/**
 * Phase 69 guard. A public page states its own title, description, address and social preview (a page that sets none inherits
 * the home page's), every registry's search copy stays inside what a results page shows, and every link between pages resolves.
 */
const WEB = join(import.meta.dirname, "..", "..");
const APP = join(WEB, "src", "app");
const SUFFIX = " · DonorDesk";

test("pageMetadata writes every field a result or a shared link reads, from the page's own path", () => {
  const m = pageMetadata({ path: "/pricing", title: "Pricing", description: "d".repeat(80) });
  assert.equal(m.title, "Pricing");
  assert.equal(m.alternates?.canonical, "/pricing");
  const og = m.openGraph as { url: string; title: string; images: unknown[]; type: string };
  assert.equal(og.url, "/pricing");
  assert.equal(og.title, `Pricing${SUFFIX}`);
  assert.equal(og.type, "website");
  assert.deepEqual(og.images, [DEFAULT_OG_IMAGE]);
  assert.equal((m.twitter as { card: string }).card, "summary_large_image");
  const home = pageMetadata({ path: "/", title: "Home", description: "x", absoluteTitle: true });
  assert.deepEqual(home.title, { absolute: "Home" });
  const art = pageMetadata({ path: "/articles/a", title: "A", description: "x", type: "article", publishedTime: "2026-12-01", modifiedTime: "2026-12-02", section: "S" });
  assert.equal((art.openGraph as { modifiedTime: string }).modifiedTime, "2026-12-02");
});

/** The marketing pages and what each must say. */
function pages(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return name === "(portal)" ? [] : pages(full);
    return name === "page.tsx" ? [full] : [];
  });
}
const routeOf = (file: string) => `/${relative(APP, file).split(sep).slice(0, -1).join("/")}`;
const PUBLIC_PAGES = pages(APP).filter((f) => isAnalyticsRoute(routeOf(f).replace(/\[[^\]]+\]/g, "x")) && routeOf(f) !== "/welcome");

test("every public page builds its metadata with pageMetadata", () => {
  assert.ok(PUBLIC_PAGES.length >= 20, "found the public pages");
  const offenders = PUBLIC_PAGES.filter((f) => {
    const s = readFileSync(f, "utf8");
    return !/pageMetadata\(|supportCategoryMetadata\(|supportArticleMetadata\(/.test(s);
  }).map(routeOf);
  assert.deepEqual(offenders, [], `Use pageMetadata() in: ${offenders.join(", ")}`);
});

const titleOk = (t: string) => t.length >= 20 && t.length + SUFFIX.length <= 70;
const descOk = (d: string) => d.length >= 70 && d.length <= 170;

test("every registry's search title and description fit a results page", () => {
  const rows: Array<[string, string, string]> = [
    ...USE_CASES.map((u): [string, string, string] => [`use case ${u.slug}`, u.seoTitle, u.description]),
    ...COMPARE_PAGES.map((c): [string, string, string] => [`compare ${c.slug}`, c.seoTitle, c.description]),
    ...SECTOR_PAGES.map((s): [string, string, string] => [`sector ${s.slug}`, s.seoTitle, s.metaDescription]),
  ];
  for (const [name, title, desc] of rows) {
    assert.ok(titleOk(title), `${name}: title is ${title.length + SUFFIX.length} characters with the site name`);
    assert.ok(descOk(desc), `${name}: description is ${desc.length} characters`);
  }
  assert.equal(new Set(rows.map((r) => r[1])).size, rows.length, "titles are unique");
  assert.equal(new Set(rows.map((r) => r[2])).size, rows.length, "descriptions are unique");
});

test("static page titles name what the page is about and stay unique", () => {
  const seen = new Map<string, string>();
  for (const f of PUBLIC_PAGES) {
    const src = readFileSync(f, "utf8");
    const m = /pageMetadata\(\{[^}]*?title: "((?:[^"\\]|\\.)*)"/s.exec(src);
    if (!m) continue; // dynamic pages are covered by their registries
    const title = m[1]!;
    assert.ok(title.length + SUFFIX.length <= 75, `${routeOf(f)}: title too long (${title.length + SUFFIX.length})`);
    assert.ok(!seen.has(title), `${routeOf(f)} repeats the title of ${seen.get(title)}`);
    seen.set(title, routeOf(f));
  }
});

test("every address a use case, comparison or sector page links to exists", () => {
  const slugs = new Set(ARTICLES.map((a) => a.slug));
  for (const u of USE_CASES) {
    for (const a of u.articles) assert.ok(slugs.has(a), `${u.slug} names an article that does not exist: ${a}`);
    for (const r of u.related) assert.ok(USE_CASES.some((x) => x.slug === r && x.slug !== u.slug), `${u.slug} relates to ${r}`);
    assert.ok(u.steps.length >= 3 && u.gets.length >= 3 && u.faqs.length >= 3, `${u.slug} is a thin page`);
  }
  for (const c of COMPARE_PAGES) assert.ok(VENDORS.some((v) => v.id === c.vendor && v.id !== "dd"), `${c.slug} names a vendor in the matrix`);
  assert.equal(new Set(COMPARE_PAGES.map((c) => c.vendor)).size, COMPARE_PAGES.length);
  // the articles' own links resolve
  const known = new Set<string>([
    ...ARTICLES.map((a) => `/articles/${a.slug}`), ...USE_CASES.map((u) => `/use-cases/${u.slug}`), ...COMPARE_PAGES.map((c) => `/compare/${c.slug}`),
    "/signup", "/tour", "/contact-sales", "/pricing", "/features", "/platform", "/compare", "/solutions", "/use-cases", "/articles", "/security",
  ]);
  for (const a of ARTICLES) {
    const body = readFileSync(join(WEB, "content", "articles", a.file), "utf8");
    for (const m of body.matchAll(/\]\((\/[^)#\s]*)\)/g)) assert.ok(known.has(m[1]!), `${a.slug} links to ${m[1]}, which is not a public page`);
    assert.ok(body.split(/\s+/).length >= 500, `${a.slug} is under 500 words`);
  }
});

test("the new public pages are on the analytics allow-list and have covers", () => {
  for (const p of ["/use-cases", "/use-cases/logframe-software", "/compare/activityinfo"]) assert.ok(isAnalyticsRoute(p), p);
  for (const a of ARTICLES) assert.ok(existsSync(join(WEB, "public", a.cover.src)), a.slug);
});

test("structured data describes what the page shows", () => {
  const crumbs = breadcrumbList([{ name: "Solutions", path: "/solutions" }, { name: "WASH", path: "/solutions/wash" }]) as { itemListElement: Array<{ position: number; name: string; item: string }> };
  assert.deepEqual(crumbs.itemListElement.map((c) => [c.position, c.name, c.item]), [
    [1, "Home", SITE_URL], [2, "Solutions", `${SITE_URL}/solutions`], [3, "WASH", `${SITE_URL}/solutions/wash`],
  ]);
  const faq = faqPage([{ q: "Q?", a: "A." }]) as { mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }> };
  assert.equal(faq.mainEntity[0]!.name, "Q?");
  assert.equal(faq.mainEntity[0]!.acceptedAnswer.text, "A.");
  const offers = softwareWithOffers([{ name: "Free", priceUsd: 0, description: "a" }, { name: "Team", priceUsd: 79, description: "b" }], "d") as { offers: { lowPrice: number; highPrice: number; offerCount: number } };
  assert.deepEqual([offers.offers.lowPrice, offers.offers.highPrice, offers.offers.offerCount], [0, 79, 2]);
  assert.equal((itemList("x", [{ name: "a", path: "/a" }]) as { itemListElement: unknown[] }).itemListElement.length, 1);
  assert.ok(!jsonLdText({ a: "</script><script>alert(1)" }).includes("</script>"), "a closing tag can never end the script early");
});
