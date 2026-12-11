// Phase 72.1 live check: drives a signed-in window on :9334 (no credentials here). Makes ZZ TEST lists and retires its entries. DD_SCHOOLS/DD_VISITS reuse existing test lists.
import { chromium } from "@playwright/test";
const b = await chromium.connectOverCDP(process.env.DD_CDP ?? "http://127.0.0.1:9334");
const page = b.contexts()[0].pages().find((p) => p.url().startsWith("https://donordesk.online")) ?? b.contexts()[0].pages()[0];
const base = "https://donordesk.online";
const run = Date.now().toString().slice(-5);
const ok = (m) => console.log("PASS", m);
const bad = (m) => { console.log("FAIL", m); process.exitCode = 1; };
const step = async (name, fn) => { try { await fn(); ok(name); } catch (e) { bad(`${name}: ${String(e.message).split("\n")[0]}`); } };

let schoolsUrl = process.env.DD_SCHOOLS ?? "", visitsUrl = process.env.DD_VISITS ?? "";
const reuse = !!(schoolsUrl && visitsUrl);
await step("Lists page opens with the heading", async () => {
  await page.goto(`${base}/lists`); await page.getByRole("heading", { name: "Lists", exact: true }).waitFor({ timeout: 15000 });
});
if (!reuse) await step("make ZZ TEST Schools", async () => {
  await page.goto(`${base}/lists/new`);
  await page.getByLabel("Name of the list").fill(`ZZ TEST Schools ${run}`);
  await page.getByRole("textbox", { name: "Question 1" }).fill("Name");
  await page.getByRole("button", { name: "Make the list" }).click();
  await page.waitForURL(/\/lists\/(?!new$)[^/]+$/, { timeout: 20000 }); schoolsUrl = page.url();
});
const addEntry = async (url, fill) => {
  await page.goto(url); await page.getByRole("button", { name: /^Add a / }).click();
  await fill();
  await page.getByRole("button", { name: /^Save the / }).click();
};
await step("add two schools", async () => {
  for (const n of ["Alpha School", "Beta School"]) {
    await addEntry(schoolsUrl, () => page.getByLabel("Name", { exact: true }).fill(n));
    await page.getByRole("link", { name: n }).waitFor({ timeout: 15000 });
  }
});
await step("a repeated name is refused in plain words", async () => {
  await addEntry(schoolsUrl, () => page.getByLabel("Name", { exact: true }).fill(" alpha  school"));
  await page.getByText(/Another .* already has the same Name/).waitFor({ timeout: 15000 });
});
if (!reuse) await step("make ZZ TEST Visits choosing a school", async () => {
  await page.goto(`${base}/lists/new`);
  await page.getByLabel("Name of the list").fill(`ZZ TEST Visits ${run}`);
  await page.getByRole("textbox", { name: "Question 1" }).fill("Visit note");
  await page.getByRole("button", { name: "Add a question" }).click();
  await page.getByRole("textbox", { name: "Question 2" }).fill("School");
  await page.getByLabel("Kind of answer").nth(1).selectOption("REFERENCE");
  await page.getByLabel("Choose from").selectOption({ label: `ZZ TEST Schools ${run}` });
  await page.getByRole("button", { name: "Make the list" }).click();
  await page.waitForURL(/\/lists\/(?!new$)[^/]+$/, { timeout: 20000 }); visitsUrl = page.url();
});
await step("a visit picks a school by name", async () => {
  await addEntry(visitsUrl, async () => {
    await page.getByLabel("Visit note", { exact: true }).fill("First visit");
    await page.getByLabel(/^Search School/).fill("Alpha");
    await page.getByRole("listbox").getByRole("button", { name: "Alpha School" }).click();
  });
  await page.getByRole("cell", { name: "Alpha School" }).waitFor({ timeout: 15000 });
});
await step("the school's page shows what points at it and its history", async () => {
  await page.goto(schoolsUrl); await page.getByRole("link", { name: "Alpha School" }).click();
  await page.getByRole("link", { name: /1 in ZZ TEST Visits/ }).waitFor({ timeout: 15000 });
  await page.getByText(/added in the form/).first().waitFor({ timeout: 5000 });
});
await step("retire and restore", async () => {
  await page.getByRole("button", { name: /^Retire this / }).click();
  await page.getByText(/is retired/).waitFor({ timeout: 15000 });
  await page.getByRole("button", { name: /^Restore this / }).click();
  await page.getByRole("button", { name: /^Retire this / }).waitFor({ timeout: 15000 });
});
await step("clean up: retire every test entry", async () => {
  for (const url of [visitsUrl, schoolsUrl]) {
    await page.goto(url);
    const links = await page.locator("tbody a").evaluateAll((as) => as.map((a) => a.href));
    for (const href of links) { await page.goto(href); await page.getByRole("button", { name: /^Retire this / }).click(); await page.getByText(/is retired/).waitFor({ timeout: 15000 }); }
  }
});
console.log("lists:", schoolsUrl, visitsUrl);
await b.close().catch(() => {});
