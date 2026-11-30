// A live check of the organisation's Where we work page (Phase 67) in a real browser, signed in. Read-only.
// Usage: DD_BASE=… DD_EMAIL=… DD_PASS=… [DD_CDP=http://127.0.0.1:9333] node tests/live/where-we-work.mjs   (credentials from the environment only)
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const base = process.env.DD_BASE ?? "https://donordesk.online";
if (!process.env.DD_EMAIL || !process.env.DD_PASS) { console.error("Set DD_EMAIL and DD_PASS."); process.exit(2); }
const browser = process.env.DD_CDP ? await chromium.connectOverCDP(process.env.DD_CDP) : await chromium.launch({ headless: false, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const context = browser.contexts()[0] ?? await browser.newContext({ viewport: { width: 1400, height: 950 } });
const page = context.pages()[0] ?? await context.newPage();
const results = [];
async function check(name, fn) { try { await fn(); results.push(`ok   ${name}`); } catch (e) { results.push(`FAIL ${name} :: ${String(e.message ?? e).split("\n")[0]}`); } }
await page.goto(`${base}/where-we-work`, { waitUntil: "networkidle" });
if (page.url().includes("/login")) {
  await page.getByLabel(/email/i).first().fill(process.env.DD_EMAIL);
  await page.getByLabel(/password/i).first().fill(process.env.DD_PASS);
  await page.getByRole("button", { name: /sign in/i }).first().click();
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 60000 });
  await page.goto(`${base}/where-we-work`, { waitUntil: "networkidle" });
}
await check("The organisation page shows a map above the table", async () => {
  const m = page.getByTestId("org-where-map");
  await m.waitFor({ timeout: 30000 });
  await m.locator("canvas, table, ul").first().waitFor({ timeout: 40000 });
});
await check("The status line is one plain sentence (no 'records at a place above this level')", async () => {
  const t = await page.getByTestId("where-summary").innerText();
  assert.match(t, /\d+ areas?/); assert.doesNotMatch(t, /above this level/);
});
await check("Level tabs use plain words and the table follows the level", async () => {
  await page.getByRole("link", { name: "Districts / counties" }).click();
  await page.waitForURL(/level=2/);
  await page.getByRole("link", { name: "Provinces / states" }).waitFor();
});
await check("An area opens its own page", async () => {
  await page.goto(`${base}/where-we-work`, { waitUntil: "networkidle" });
  await page.locator("tbody tr a[href^='/places/']").first().click();
  await page.getByRole("heading", { name: "Projects here" }).waitFor({ timeout: 20000 });
});
console.log(results.join("\n"));
console.log(`${results.filter((r) => r.startsWith("ok")).length}/${results.length} checks passed`);
process.exit(results.some((r) => r.startsWith("FAIL")) ? 1 : 0);
