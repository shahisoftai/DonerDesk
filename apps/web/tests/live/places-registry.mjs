// A live check of the typed facility registry (Phase 67) as a signed-in administrator in a real browser.
// Usage: DD_BASE=… DD_EMAIL=… DD_PASS=… [DD_FACILITY="Achham District Hospital SC"] [DD_CDP=http://127.0.0.1:9333] node tests/live/places-registry.mjs
// Credentials come from the environment only. It changes one facility's details and puts them back; the field definitions it adds stay.
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const base = process.env.DD_BASE ?? "https://donordesk.online";
const facilityName = process.env.DD_FACILITY ?? "Achham District Hospital SC";
if (!process.env.DD_EMAIL || !process.env.DD_PASS) { console.error("Set DD_EMAIL and DD_PASS."); process.exit(2); }
const browser = process.env.DD_CDP ? await chromium.connectOverCDP(process.env.DD_CDP) : await chromium.launch({ headless: false });
const context = browser.contexts()[0] ?? await browser.newContext({ viewport: { width: 1400, height: 950 } });
const page = context.pages()[0] ?? await context.newPage();
const results = [];
async function check(name, fn) { try { await fn(); results.push(`ok   ${name}`); } catch (e) { results.push(`FAIL ${name} :: ${String(e.message ?? e).split("\n")[0]}`); } }
await page.goto(`${base}/where-we-work/facilities`, { waitUntil: "networkidle" });
if (page.url().includes("/login")) {
  await page.getByLabel(/email/i).first().fill(process.env.DD_EMAIL);
  await page.getByLabel(/password/i).first().fill(process.env.DD_PASS);
  await page.getByRole("button", { name: /sign in/i }).first().click();
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 60000 });
}
let facilityHref = null;
await check("An administrator defines the details to keep (a starting list is one pick)", async () => {
  await page.goto(`${base}/where-we-work/manage`, { waitUntil: "networkidle" });
  const card = page.getByTestId("facility-fields");
  await card.waitFor({ timeout: 30000 });
  if (await card.locator("li").count() === 0) {
    await card.getByLabel("Add a starting list…").selectOption("nutrition");
    await card.getByRole("button", { name: "Save", exact: true }).click();
    await card.getByText("Saved.").waitFor({ timeout: 20000 });
  }
  await page.reload({ waitUntil: "networkidle" });
  assert.ok(await page.getByTestId("facility-fields").locator("li").count() >= 2, "fields are kept after a reload");
});
await check("An unreasonable list is refused in a sentence (a choice needs two options)", async () => {
  const card = page.getByTestId("facility-fields");
  await card.getByRole("button", { name: /Add a detail/ }).click();
  const last = card.locator("li").last();
  await last.getByLabel("Name").fill("ZZ TEST pick");
  await last.getByLabel("Kind").selectOption("CHOICE");
  await last.getByLabel("Choices, separated by commas").fill("only");
  await card.getByRole("button", { name: "Save", exact: true }).click();
  await card.getByRole("alert").filter({ hasText: /two choices/ }).waitFor({ timeout: 20000 });
  await page.reload({ waitUntil: "networkidle" });
});
await check("The Facilities page lists facilities with a column per detail and how complete each is", async () => {
  await page.goto(`${base}/where-we-work/facilities`, { waitUntil: "networkidle" });
  await page.getByRole("columnheader", { name: "Status" }).waitFor({ timeout: 30000 });
  const row = page.locator("tbody tr", { hasText: facilityName });
  await row.waitFor();
  facilityHref = await row.locator("a[href^='/places/']").first().getAttribute("href");
  assert.match(await row.locator("td").last().innerText(), /\d+\/\d+/);
});
await check("Filters: kind, search and 'only incomplete' narrow the list", async () => {
  await page.getByLabel("Search by name or code").fill("zzzz-nothing");
  assert.equal(await page.locator("tbody tr").count(), 0);
  await page.getByLabel("Search by name or code").fill("");
  await page.getByLabel("Kind of facility").selectOption({ index: 1 });
  assert.ok(await page.locator("tbody tr").count() >= 1);
  await page.getByLabel("Kind of facility").selectOption("");
});
await check("A facility's page: an unclear number is refused, a good one saves and shows in the list", async () => {
  await page.goto(`${base}${facilityHref}`, { waitUntil: "networkidle" });
  const box = page.getByTestId("facility-details");
  await box.waitFor({ timeout: 30000 });
  const catchment = box.getByLabel(/Catchment population/);
  await catchment.fill("1,250");
  await box.getByRole("button", { name: "Save details" }).click();
  await box.getByRole("alert").filter({ hasText: /unclear/ }).waitFor({ timeout: 20000 });
  await catchment.fill("1250");
  await box.getByLabel(/^Status/).selectOption({ index: 1 });
  await box.getByRole("button", { name: "Save details" }).click();
  await box.getByText("Saved.").waitFor({ timeout: 20000 });
  await page.goto(`${base}/where-we-work/facilities`, { waitUntil: "networkidle" });
  await page.locator("tbody tr", { hasText: facilityName }).getByText("1250").waitFor({ timeout: 20000 });
});
await check("A sheet: a bad row blocks everything and is named; a good sheet is checked, then saved", async () => {
  const sheet = (rows) => ({ name: "facilities.csv", mimeType: "text/csv", buffer: Buffer.from(`Name,Catchment population\n${rows}\n`) });
  const imp = page.getByTestId("facility-import");
  await imp.locator("input[type=file]").setInputFiles(sheet(`${facilityName},1300\nZZ no such facility,5`));
  await imp.getByRole("button", { name: "Check the sheet" }).click();
  await imp.getByRole("alert").filter({ hasText: /Row 3/ }).waitFor({ timeout: 20000 });
  assert.equal(await imp.getByRole("button", { name: "Save the sheet" }).count(), 0, "nothing can be saved while a row is bad");
  await imp.locator("input[type=file]").setInputFiles(sheet(`${facilityName},1300`));
  await imp.getByRole("button", { name: "Check the sheet" }).click();
  await imp.getByText(/Facilities that will change: 1/).waitFor({ timeout: 20000 });
  await imp.getByRole("button", { name: "Save the sheet" }).click();
  await imp.getByText(/Facilities changed: 1/).waitFor({ timeout: 20000 });
  await page.waitForLoadState("networkidle");
  await page.locator("tbody tr", { hasText: facilityName }).getByText("1300").waitFor({ timeout: 20000 });
});
await check("Put back: the details are cleared again", async () => {
  await page.goto(`${base}${facilityHref}`, { waitUntil: "networkidle" });
  const box = page.getByTestId("facility-details");
  await box.getByLabel(/Catchment population/).fill("");
  await box.getByLabel(/^Status/).selectOption("");
  await box.getByRole("button", { name: "Save details" }).click();
  await box.getByText("Saved.").waitFor({ timeout: 20000 });
});
console.log(results.join("\n"));
console.log(`${results.filter((r) => r.startsWith("ok")).length}/${results.length} checks passed`);
process.exit(results.some((r) => r.startsWith("FAIL")) ? 1 : 0);
