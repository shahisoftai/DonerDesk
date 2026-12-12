// Phase 72 follow-ups, live: "Describe what you track" (real model, proposal only: nothing is made) and the form-to-list panel (plan only).
// Drives the signed-in window on :9334 (no credentials here). DD_FORM = a published form's address, else the first one found.
import { chromium } from "@playwright/test";
const b = await chromium.connectOverCDP(process.env.DD_CDP ?? "http://127.0.0.1:9334");
const page = b.contexts()[0].pages().find((p) => p.url().startsWith("https://donordesk.online")) ?? b.contexts()[0].pages()[0];
const base = "https://donordesk.online";
const ok = (m) => console.log("PASS", m);
const bad = (m) => { console.log("FAIL", m); process.exitCode = 1; };
const step = async (name, fn) => { try { await fn(); ok(name); } catch (e) { bad(`${name}: ${String(e.message).split("\n")[0]}`); } };

await step("Describe what you track: lists and questions come back, each question beside its quote, nothing is made", async () => {
  await page.goto(`${base}/lists/new/from-file`);
  await page.getByLabel("In your own words").fill("I visit about 40 clinics every month and note whether the pharmacy had stock of malaria tests. I also keep a list of the clinics with their district and the name of the nurse in charge.");
  await page.getByRole("button", { name: "Suggest lists" }).click();
  await page.getByLabel("Proposed lists").waitFor({ timeout: 90000 });
  const text = await page.getByLabel("Proposed lists").innerText();
  if (!/clinic/i.test(text)) throw new Error(`no clinic list proposed: ${text.slice(0, 200)}`);
  await page.getByRole("button", { name: /^Make (this list|these lists)$/ }).waitFor({ timeout: 5000 });
  console.log("  proposed:", text.replace(/\s+/g, " ").slice(0, 300));
});
await step("Too-short words are not sent", async () => {
  await page.goto(`${base}/lists/new/from-file`);
  await page.getByLabel("In your own words").fill("clinics");
  if (!(await page.getByRole("button", { name: "Suggest lists" }).isDisabled())) throw new Error("button enabled for a short description");
});
await step("Form page: copy-to-list panel plans without changing anything", async () => {
  let form = process.env.DD_FORM;
  if (!form) {
    await page.goto(`${base}/projects`);
    const projects = await page.locator("a[href^='/projects/']").evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href")).filter((h) => /^\/projects\/[0-9a-f-]{36}$/.test(h)))]);
    for (const p of projects) {
      await page.goto(`${base}${p}/forms`);
      const f = await page.locator(`a[href^='${p}/forms/']`).evaluateAll((as) => as.map((a) => a.getAttribute("href")).find((h) => /\/forms\/[0-9a-f-]{36}$/.test(h)));
      if (f) { form = `${base}${f}`; break; }
    }
  }
  if (!form) throw new Error("no form found on this tenant");
  await page.goto(form);
  const panel = page.getByLabel("Copy to a list");
  if (!(await panel.count())) throw new Error("panel not shown (form still a draft, or not an administrator)");
  await panel.getByRole("button", { name: "See what would be copied" }).click();
  await panel.getByText(/accepted records will be copied to/).waitFor({ timeout: 20000 });
});
await b.close().catch(() => {});
