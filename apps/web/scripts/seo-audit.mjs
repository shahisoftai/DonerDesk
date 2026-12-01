// Crawls a site's sitemap and checks what a search result and a shared link read from each page.
// Usage: node scripts/seo-audit.mjs [baseUrl] [--json]   (default https://donordesk.online). Exit 1 when any page fails a check.
const base = (process.argv.find((a) => /^https?:/.test(a)) ?? "https://donordesk.online").replace(/\/$/, "");
const asJson = process.argv.includes("--json");
const attr = (h, re) => (re.exec(h) ?? [])[1];
const strip = (h) => h.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ");
const decode = (s = "") => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

async function get(url) {
  const r = await fetch(url, { redirect: "manual", headers: { "user-agent": "donordesk-seo-audit" } });
  return { status: r.status, text: await r.text(), headers: r.headers };
}

const sitemap = await get(`${base}/sitemap.xml`);
const urls = [...sitemap.text.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].replace(/^https?:\/\/[^/]+/, "") || "/");
const titles = new Map();
const descs = new Map();

async function audit(path) {
  const { status, text: h } = await get(base + path);
  const title = decode(attr(h, /<title>([\s\S]*?)<\/title>/));
  const desc = decode(attr(h, /<meta name="description" content="([\s\S]*?)"/));
  const canon = attr(h, /rel="canonical" href="(.*?)"/);
  const ogUrl = attr(h, /property="og:url" content="(.*?)"/);
  const ogTitle = decode(attr(h, /property="og:title" content="(.*?)"/));
  const ogImage = attr(h, /property="og:image" content="(.*?)"/);
  const ld = [...h.matchAll(/"@type":"(\w+)"/g)].map((m) => m[1]);
  const words = strip(h).split(/\s+/).filter(Boolean).length;
  const internal = new Set([...h.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1])).size;
  const h1 = (h.match(/<h1[\s>]/g) ?? []).length;
  const imgsNoAlt = (h.match(/<img\b[^>]*>/g) ?? []).filter((i) => !/\balt=/.test(i)).length;
  const want = base + (path === "/" ? "" : path);
  const problems = [];
  if (status !== 200) problems.push(`status ${status}`);
  if (!title) problems.push("no title"); else if (title.length > 70) problems.push(`title ${title.length} chars`);
  if (!desc) problems.push("no description"); else if (desc.length < 70 || desc.length > 170) problems.push(`description ${desc.length} chars`);
  if (h1 !== 1) problems.push(`${h1} h1`);
  if (canon !== want) problems.push(`canonical ${canon}`);
  if (ogUrl !== want) problems.push(`og:url ${ogUrl}`);
  if (!ogTitle || (path !== "/" && ogTitle === "DonorDesk — project and programme management")) problems.push("og:title is the home page's");
  if (!ogImage) problems.push("no og:image");
  if (imgsNoAlt) problems.push(`${imgsNoAlt} image(s) without alt`);
  if (!/\/(privacy|terms|cookies|dpa|subprocessors|acceptable-use|refunds|maps\/sources)$/.test(path) && words < 150) problems.push(`thin page (${words} words)`);
  return { path, status, title, titleLen: title.length, descLen: desc.length, h1, words, internal, ld: [...new Set(ld)].join(","), problems };
}

/** Eight pages at a time; the order of the sitemap is kept in the report. */
const results = new Array(urls.length);
let next = 0;
await Promise.all(Array.from({ length: 8 }, async () => {
  while (next < urls.length) { const i = next++; results[i] = await audit(urls[i]); }
}));

for (const r of results) {
  if (titles.has(r.title)) r.problems.push(`same title as ${titles.get(r.title)}`); else titles.set(r.title, r.path);
}

if (asJson) console.log(JSON.stringify(results, null, 2));
else {
  for (const r of results) console.log(`${r.problems.length ? "FAIL" : "ok  "} ${r.path}  [${r.words}w, ${r.internal} links, ld: ${r.ld || "-"}]${r.problems.length ? "  <- " + r.problems.join("; ") : ""}`);
  const bad = results.filter((r) => r.problems.length).length;
  console.log(`\n${results.length} pages, ${bad} with problems. Sitemap lists ${urls.length} URLs.`);
}
const robots = await get(`${base}/robots.txt`);
if (!/Sitemap:/i.test(robots.text)) { console.error("robots.txt names no sitemap"); process.exitCode = 1; }
if (results.some((r) => r.problems.length)) process.exitCode = 1;
