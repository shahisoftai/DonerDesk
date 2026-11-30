// Live coverage (Phase 67) in a real browser: the project's Sites and To confirm tabs, drawing an outline on a place, and a share link opened
// in a fresh SIGNED-OUT browser context. It makes one place NAME and one share link, and removes/revokes both at the end.
// Usage: DD_BASE=… DD_EMAIL=… DD_PASS=… DD_PROJECT=<id> [DD_CANVAS=<canvas id with a map>] [DD_CDP=http://127.0.0.1:9333] node tests/live/places-drawing-and-links.mjs
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const base = process.env.DD_BASE ?? "https://donordesk.online";
const { DD_PROJECT: project, DD_CANVAS: canvas } = process.env;
if (!project || !process.env.DD_EMAIL || !process.env.DD_PASS) { console.error("Set DD_PROJECT, DD_EMAIL and DD_PASS."); process.exit(2); }
const browser = process.env.DD_CDP ? await chromium.connectOverCDP(process.env.DD_CDP) : await chromium.launch({ headless: false, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const context = browser.contexts()[0] ?? await browser.newContext({ viewport: { width: 1400, height: 950 } });
const page = context.pages()[0] ?? await context.newPage();
const results = [];
let stage = "";
const NAME = `ZZ TEST camp ${Date.now() % 1000000}`;
async function check(name, fn) { try { await fn(); results.push(`ok   ${name}`); } catch (e) { if (process.env.DD_SHOTS) await page.screenshot({ path: `${process.env.DD_SHOTS}/fail-${results.length}.png` }).catch(() => {}); results.push(`FAIL ${name} [at: ${stage}] :: ${String(e.message ?? e).split("\n")[0]}`); } }
await page.goto(`${base}/projects/${project}`, { waitUntil: "networkidle" });
if (page.url().includes("/login")) {
  await page.getByLabel(/email/i).first().fill(process.env.DD_EMAIL);
  await page.getByLabel(/password/i).first().fill(process.env.DD_PASS);
  await page.getByRole("button", { name: /sign in/i }).first().click();
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 60000 });
}
await check("Sites tab: places this project's records point at, with what was recorded", async () => {
  await page.goto(`${base}/projects/${project}/places?tab=sites`, { waitUntil: "networkidle" });
  await page.getByRole("columnheader", { name: "Recorded here" }).waitFor({ timeout: 30000 });
  assert.ok(await page.locator("tbody tr").count() > 0);
});
await check("To confirm tab: this project's own words, or the all-clear sentence", async () => {
  await page.goto(`${base}/projects/${project}/places?tab=confirm`, { waitUntil: "networkidle" });
  await page.getByText(/no place answers to yet|Every place typed on this project is matched/).first().waitFor({ timeout: 30000 });
});
await check("Drawing: add a place, draw a four-corner outline, save it, see it counted, remove it", async () => {
  stage = 'await page.goto(${base}/where-we-work/manage, { waitUntil: n';
  await page.goto(`${base}/where-we-work/manage`, { waitUntil: "networkidle" });
  const form = page.locator("form", { has: page.getByRole("button", { name: "Add place" }) });
  stage = 'await form.getByLabel(Name).fill(NAME);';
  await form.getByLabel("Name").fill(NAME);
  stage = 'await form.getByLabel(What is it?).selectOption(4);';
  await form.getByLabel("What is it?").selectOption("4");
  const inside = form.getByLabel("Inside");
  stage = 'const opts = await inside.locator(option).allInnerTexts();';
  const opts = await inside.locator("option").allInnerTexts();
  const pick = opts.findIndex((o) => /› Kenya$/.test(o));
  assert.ok(pick > 0, "a parent to put it in");
  stage = 'await inside.selectOption({ index: pick });';
  await inside.selectOption({ index: pick });
  stage = 'await form.getByRole(button, { name: Add place }).click();';
  await form.getByRole("button", { name: "Add place" }).click();
  stage = 'await page.getByLabel(Search places).fill(NAME);';
  await page.getByLabel("Search places").fill(NAME);
  const row = page.locator("li", { hasText: NAME }).first();
  stage = 'await row.waitFor({ timeout: 30000 });';
  await row.waitFor({ timeout: 30000 });
  stage = 'await row.getByRole(button, { name: Draw outline }).click();';
  await row.getByRole("button", { name: "Draw outline" }).click();
  const editor = page.getByRole("region", { name: `Outline of ${NAME}` });
  stage = 'await editor.waitFor({ timeout: 30000 });';
  await editor.waitFor({ timeout: 30000 });
  stage = 'await editor.getByRole(button, { name: Draw an outline }).an';
  await editor.getByRole("button", { name: "Draw an outline" }).and(page.locator(":enabled")).waitFor({ timeout: 60000 });
  stage = 'await editor.getByRole(button, { name: Draw an outline }).cl';
  await editor.getByRole("button", { name: "Draw an outline" }).click();
  const map = editor.locator("canvas").first();
  stage = 'await map.waitFor({ timeout: 30000 });';
  await map.waitFor({ timeout: 30000 });
  stage = 'await map.evaluate((e) => e.scrollIntoView({ block: center }';
  await map.evaluate((e) => e.scrollIntoView({ block: "center" }));
  stage = 'await page.waitForTimeout(500);';
  await page.waitForTimeout(500);
  stage = 'const box = await map.boundingBox();';
  const box = await map.boundingBox();
  const pts = [[0.42, 0.42], [0.58, 0.42], [0.58, 0.58], [0.42, 0.58]].map(([x, y]) => ({ x: box.x + box.width * x, y: box.y + box.height * y }));
  stage = 'for (const p of pts) { await page.mouse.click(p.x, p.y); awa';
  for (const p of pts) { await page.mouse.click(p.x, p.y); await page.waitForTimeout(250); }
  stage = 'await page.mouse.dblclick(pts[3].x, pts[3].y);';
  await page.mouse.dblclick(pts[3].x, pts[3].y);
  stage = 'await editor.getByText(/Outline · corners: d+/).waitFor({ ti';
  await editor.getByText(/Outline · corners: \d+/).waitFor({ timeout: 20000 });
  stage = 'await editor.getByRole(button, { name: Save the outline }).c';
  await editor.getByRole("button", { name: "Save the outline" }).click();
  stage = 'await page.getByRole(button, { name: Edit outline }).first()';
  await page.getByRole("button", { name: "Edit outline" }).first().waitFor({ timeout: 30000 });
  // put it back: remove the outline, then retire the test place
  stage = 'await page.locator(li, { hasText: NAME }).first().getByRole(';
  await page.locator("li", { hasText: NAME }).first().getByRole("button", { name: "Edit outline" }).click();
  const ed2 = page.getByRole("region", { name: `Outline of ${NAME}` });
  stage = 'await ed2.getByRole(button, { name: Remove the shape }).and(';
  await ed2.getByRole("button", { name: "Remove the shape" }).and(page.locator(":enabled")).click({ timeout: 60000 });
  stage = 'await ed2.getByRole(button, { name: Remove the outline from ';
  await ed2.getByRole("button", { name: "Remove the outline from this place" }).click();
  stage = 'await page.locator(li, { hasText: NAME }).first().getByRole(';
  await page.locator("li", { hasText: NAME }).first().getByRole("button", { name: "Draw outline" }).waitFor({ timeout: 30000 });
  stage = 'await page.locator(li, { hasText: NAME }).first().getByRole(';
  await page.locator("li", { hasText: NAME }).first().getByRole("button", { name: "Retire" }).click();
  stage = 'await page.locator(li, { hasText: NAME }).first().getByText(';
  await page.locator("li", { hasText: NAME }).first().waitFor({ state: "detached", timeout: 30000 });
});
if (canvas) {
  let link = null;
  await check("Share link: made on a canvas that has a map", async () => {
    await page.goto(`${base}/visuals/${canvas}`, { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Edit", exact: true }).click({ timeout: 40000 });
    await page.getByTestId("share-publish").evaluate((e) => { e.open = true; });
    const make = page.getByTestId("make-link");
    await make.first().waitFor({ timeout: 40000 });
    await make.first().click();
    const text = page.getByText(/https?:\/\/[^\s]*\/shared\/canvas\/[A-Za-z0-9_-]+/).first();
    await text.waitFor({ timeout: 30000 });
    link = (await text.innerText()).match(/https?:\/\/[^\s]*\/shared\/canvas\/[A-Za-z0-9_-]+/)[0];
  });
  await check("Share link: opens in a fresh signed-out browser, draws, and never sends the visitor to sign in", async () => {
    assert.ok(link, "a link was made");
    const fresh = await browser.newContext({ viewport: { width: 1300, height: 900 } });
    const p = await fresh.newPage();
    const bad = []; p.on("response", (r) => { if (r.status() >= 500) bad.push(`${r.status()} ${r.url()}`); });
    await p.goto(link, { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(25000);
    assert.ok(!p.url().includes("/login"), "no redirect to sign in");
    assert.ok((await p.locator("canvas").count()) > 0, "the map is drawn");
    assert.equal(await p.getByText(/Manage places/).count(), 0, "no hint that points a visitor at a screen they cannot open");
    assert.deepEqual(bad, []);
    await fresh.close();
  });
  await check("Share link: revoked at the end", async () => {
    await page.goto(`${base}/visuals/${canvas}`, { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Edit", exact: true }).click({ timeout: 40000 });
    await page.getByTestId("share-publish").evaluate((e) => { e.open = true; });
    await page.waitForTimeout(4000);
    const revoke = page.getByTestId("publish-panel").getByRole("button", { name: /Withdraw/ }).first();
    await revoke.waitFor({ timeout: 40000 });
    await revoke.evaluate((b) => b.click());
  });
}
console.log(results.join("\n"));
console.log(`${results.filter((r) => r.startsWith("ok")).length}/${results.length} checks passed`);
process.exit(results.some((r) => r.startsWith("FAIL")) ? 1 : 0);
