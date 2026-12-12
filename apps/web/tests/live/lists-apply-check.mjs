// Phase 72 follow-ups, live, WRITES: makes the lists the builder proposes (named ZZ TEST) and copies a form's records to a list. Run twice safely (names carry a number).
import { chromium } from "@playwright/test";
const b = await chromium.connectOverCDP(process.env.DD_CDP ?? "http://127.0.0.1:9334");
const page = b.contexts()[0].pages().find((p) => p.url().startsWith("https://donordesk.online")) ?? b.contexts()[0].pages()[0];
const base = "https://donordesk.online";
const n = Date.now() % 100000;
const ok = (m) => console.log("PASS", m);
const bad = (m) => { console.log("FAIL", m); process.exitCode = 1; };
const step = async (name, fn) => { try { await fn(); ok(name); } catch (e) { bad(`${name}: ${String(e.message).split("\n")[0]}`); } };

await step("Make these lists: the proposed lists are created and opened in order", async () => {
  await page.goto(`${base}/lists/new/from-file`);
  await page.getByLabel("In your own words").fill(`I keep a list called ZZ TEST Wells ${n} with the name of each well and its village. Every week I record a visit to a well, noting which well it was and whether the water was clear.`);
  await page.getByRole("button", { name: "Suggest lists" }).click();
  await page.getByLabel("Proposed lists").waitFor({ timeout: 90000 });
  await page.getByRole("button", { name: /^Make (this list|these lists)$/ }).click();
  await page.waitForURL(/\/lists(\/|$|\?)/, { timeout: 60000 });
  await page.goto(`${base}/lists`);
  await page.getByText(/Well/i).first().waitFor({ timeout: 15000 });
});
await step("Copy a form's records to a list: made, then a repeat adds nothing", async () => {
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
  await page.goto(form);
  const panel = page.getByLabel("Copy to a list");
  await panel.getByRole("button", { name: "See what would be copied" }).click();
  await panel.getByText(/accepted records will be copied to/).waitFor({ timeout: 20000 });
  const make = panel.getByRole("button", { name: "Make the list" });
  if (await make.isDisabled()) { console.log("  no accepted records on this form: apply skipped"); return; }
  await make.click();
  await panel.getByRole("status").waitFor({ timeout: 30000 });
  console.log("  result:", (await panel.getByRole("status").innerText()).slice(0, 200));
  await panel.getByRole("button", { name: "See what would be copied" }).click();
  await panel.getByText(/The list already exists/).waitFor({ timeout: 20000 });
});
await b.close().catch(() => {});
