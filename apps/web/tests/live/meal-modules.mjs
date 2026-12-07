/**
 * Live check of the MEAL screens (Phase 70): feedback, evaluations, interviews, data quality, groups followed, standards and the calculator, on a
 * running site, as a person would use them. It reads by default; with DD_WRITE=1 it also logs one clearly named feedback case and sets it aside.
 * Nothing it makes can be deleted (cases are kept by design), so use a test project.
 *
 *   DD_PROJECT=<project id> DD_EMAIL=… DD_PASS=… [DD_CDP=http://127.0.0.1:9334] [DD_BASE=https://donordesk.online] [DD_WRITE=1] node tests/live/meal-modules.mjs
 *
 * Credentials come from the environment only. With DD_CDP it attaches to an open Chromium (and signs in only when DD_EMAIL is set); without it,
 * it opens its own window. It never opens a second browser context (that crashes some Chromium builds); to look at the site as someone else,
 * start a second Chromium on another port. Exits 1 when any check fails.
 */
import { createRequire } from "node:module";
const require = createRequire(new URL("../../package.json", import.meta.url));
const { chromium } = require("@playwright/test");

const BASE = process.env.DD_BASE ?? "https://donordesk.online";
const PROJECT = process.env.DD_PROJECT;
if (!PROJECT) { console.error("Set DD_PROJECT to a test project."); process.exit(2); }
const P = `/projects/${PROJECT}`;
const WRITE = process.env.DD_WRITE === "1";

const browser = process.env.DD_CDP ? await chromium.connectOverCDP(process.env.DD_CDP, { timeout: 20000 }) : await chromium.launch({ headless: false });
const context = browser.contexts()[0] ?? (await browser.newContext());
const page = context.pages()[0] ?? (await context.newPage());
page.setDefaultTimeout(20000);
const problems = [];
page.on("pageerror", (e) => problems.push(`page error: ${e.message}`));
page.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource/.test(m.text())) problems.push(`console: ${m.text().slice(0, 140)}`); });

let failed = 0;
const check = (name, ok, detail = "") => { if (!ok) failed++; console.log(`${ok ? "ok  " : "FAIL"} ${name}${!ok && detail ? ` (${detail})` : ""}`); };
const settle = (ms = 2500) => page.waitForTimeout(ms);

if (process.env.DD_EMAIL) {
  await page.goto(BASE + "/login", { waitUntil: "domcontentloaded" });
  await page.getByLabel(/email/i).first().fill(process.env.DD_EMAIL);
  await page.getByLabel(/password/i).first().fill(process.env.DD_PASS ?? "");
  await page.getByRole("button", { name: /sign in|log in/i }).first().click();
  await settle(5000);
}

// 1) Every page opens with its heading, raises no error, and fits a phone.
const PAGES = [["/feedback", "Feedback and complaints"], ["/evaluations", "Evaluations and learning"], ["/qualitative", "Interviews and open answers"], ["/quality", "Data quality"], ["/cohorts", "Groups followed over time"], ["/standards", "Standards and exports"], ["/statistics", "Sample sizes and confidence"]];
for (const [path, heading] of PAGES) {
  problems.length = 0;
  await page.goto(BASE + P + path, { waitUntil: "domcontentloaded" }); await settle(3000);
  check(`${path} opens with "${heading}"`, (await page.locator("h1").allTextContents()).some((t) => t.includes(heading)), page.url());
  check(`${path} raises no error`, problems.length === 0, problems.join(" | "));
}
await page.setViewportSize({ width: 390, height: 844 });
for (const [path] of PAGES) {
  await page.goto(BASE + P + path, { waitUntil: "domcontentloaded" }); await settle(2500);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(`${path} does not scroll sideways at 390 px`, over <= 1, `${over}px`);
}
await page.setViewportSize({ width: 1400, height: 900 });

// 2) Each page is reachable from its stage's menu, as a person would find it.
for (const [stage, names] of [["Collect", ["Feedback", "Groups followed"]], ["Review", ["Data quality", "Evaluations", "Interviews", "Sample sizes"]], ["Report", ["Standards and exports"]]]) {
  await page.goto(BASE + P, { waitUntil: "domcontentloaded" }); await settle(2500);
  await page.getByRole("link", { name: stage, exact: true }).first().click(); await settle(2200);
  const more = page.getByRole("button", { name: /More/ }).first();
  if (await more.count()) { await more.click(); await settle(500); }
  const seen = await page.locator("a").evaluateAll((as) => as.map((a) => (a.textContent || "").trim()));
  for (const n of names) check(`${stage} menu offers "${n}"`, seen.includes(n));
}

// 3) The calculator gives textbook answers and says its method.
await page.goto(BASE + P + "/statistics", { waitUntil: "domcontentloaded" }); await settle(3000);
const calc = page.locator("section", { hasText: "Calculator" }).first();
const answer = () => calc.locator('[aria-live="polite"]').innerText();
await calc.getByRole("button", { name: "Work it out" }).click(); await settle(2000);
check("±5 points needs 385 people", /Ask 385 people/.test(await answer()), await answer());
await calc.getByLabel("What do you want to know?").selectOption({ label: "How sure are we of a share?" });
await calc.getByLabel("Number with the answer").fill("30"); await calc.getByLabel("Number asked").fill("100");
await calc.getByRole("button", { name: "Work it out" }).click(); await settle(2000);
const wilson = await answer();
check("30 of 100 is 22 to 40 %, by the Wilson method", /between 22 % and 40 %/.test(wilson) && /Wilson/.test(wilson), wilson);
await calc.getByLabel("What do you want to know?").selectOption({ label: "Did a share change between two rounds?" });
for (const [l, v] of [["First round: with the answer", "10"], ["First round: asked", "20"], ["Second round: with the answer", "12"], ["Second round: asked", "20"]]) await calc.getByLabel(l).fill(v);
await calc.getByRole("button", { name: "Work it out" }).click(); await settle(2000);
check("a small change is not called a change", /could be chance/.test(await answer()), await answer());

// 4) Downloads built by the server.
await page.goto(BASE + P + "/standards", { waitUntil: "domcontentloaded" }); await settle(3500);
const get = (path) => page.evaluate(async (p) => { const r = await fetch(p, { credentials: "include" }); return { status: r.status, type: r.headers.get("content-type") ?? "", body: (await r.text()).slice(0, 400) }; }, path);
const ref = await page.locator('a[href*="kind=reference"]').first().getAttribute("href");
if (ref) { const r = await get(ref); check("an indicator reference sheet downloads as CSV", r.status === 200 && /text\/csv/.test(r.type) && r.body.startsWith("Field,Value"), `${r.status} ${r.type}`); } else check("a reference sheet link is offered", false, "this project has no indicators");
const iati = await get(`/api/projects/${PROJECT}/meal-export?kind=iati&identifier=TEST-CHECK-0001`);
check("the IATI results file is XML", iati.status === 200 && /<iati-activities version="2\.03">/.test(iati.body), `${iati.status}`);
check("a bad IATI identifier is refused in plain words", (await get(`/api/projects/${PROJECT}/meal-export?kind=iati&identifier=x`)).status === 400);

// 5) The public pages, as a stranger with no link or a wrong code.
await page.goto(BASE + "/feedback/AAAAAAAAAAAAAAAAAAAAAAAA", { waitUntil: "domcontentloaded" }); await settle(2000);
check("a made-up feedback link says it is not available", /This page is not available/.test(await page.locator("body").innerText()));
await page.goto(BASE + "/feedback/check", { waitUntil: "domcontentloaded" }); await settle(1500);
await page.getByLabel("Your code").fill("ZZZZ-ZZZZ-ZZZZ"); await page.getByRole("button", { name: "Check" }).click(); await settle(2500);
check("a wrong follow-up code gets a plain message", /could not find that code/.test(await page.locator("body").innerText()));

// 6) Writing: one case, set aside at once (kept, with its reason, and out of the open count).
if (WRITE) {
  await page.goto(BASE + P + "/feedback", { waitUntil: "domcontentloaded" }); await settle(3500);
  const text = `ZZ CHECK ${new Date().toISOString()}: test message from the live check, safe to ignore.`;
  const form = page.locator("section", { hasText: "Record feedback" }).last();
  await form.getByLabel("What was said?").fill(text);
  await form.getByRole("button", { name: "Save feedback" }).click(); await settle(3000);
  const card = () => page.locator("li", { hasText: text }).first();
  check("a recorded case appears on the board", (await card().count()) === 1);
  await card().getByRole("button", { name: /Set aside/ }).click(); await settle(800);
  await card().getByRole("button", { name: "Save", exact: true }).click(); await settle(1500);
  check("setting aside needs a reason", (await card().locator('[role="alert"]').count()) > 0 || (await page.getByText(/Say why it is being set aside/).count()) > 0);
  await card().getByLabel(/Why is it being set aside/).fill("A test message from the live check.");
  await card().getByRole("button", { name: "Save", exact: true }).click(); await settle(3000);
  await page.getByRole("button", { name: "Open", exact: true }).click(); await settle(600);
  check("a set-aside case leaves the open list", (await page.locator("li", { hasText: text }).count()) === 0);
  await page.getByRole("button", { name: "All", exact: true }).click(); await settle(600);
  check("it is still on record, with its reason", /Set aside because: A test message/.test(await card().innerText()));
}

console.log(failed === 0 ? "\nAll checks passed." : `\n${failed} check(s) failed.`);
await browser.close().catch(() => {});
process.exit(failed === 0 ? 0 : 1);
