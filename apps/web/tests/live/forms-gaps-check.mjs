// Phase 73, live, WRITES (ZZ TEST names, run twice safely): the form gaps on a running site, as a person would use them.
//   no repeats on a form, a copied answer from a chosen list entry, GPS accuracy and barcode questions, an XLSForm into a form,
//   who sees which records, and a list's answers as columns of the form's data.
//
//   DD_PROJECT=<project id> [DD_CDP=http://127.0.0.1:9334] [DD_BASE=https://donordesk.online] [DD_XLSFORM=/path/zz-xlsform.xlsx] node tests/live/forms-gaps-check.mjs
//
// It attaches to an open Chromium that is already signed in (credentials are never read here). Records and forms it makes cannot be deleted
// (a published form is closed, a record stays), so use a test project.
import { createRequire } from "node:module";
const require = createRequire(new URL("../../package.json", import.meta.url));
const { chromium } = require("@playwright/test");

const BASE = process.env.DD_BASE ?? "https://donordesk.online";
const PROJECT = process.env.DD_PROJECT;
if (!PROJECT) { console.error("Set DD_PROJECT to a test project."); process.exit(2); }
const P = `${BASE}/projects/${PROJECT}`;
const n = Date.now() % 100000;
const b = await chromium.connectOverCDP(process.env.DD_CDP ?? "http://127.0.0.1:9334", { timeout: 20000 });
const ctx = b.contexts()[0];
const page = ctx.pages().find((p) => p.url().startsWith(BASE)) ?? ctx.pages()[0];
page.setDefaultTimeout(20000);
const errors = [];
page.on("pageerror", (e) => errors.push(`page error: ${e.message}`));
let failed = 0;
const ok = (m) => console.log("PASS", m);
const bad = (m) => { failed++; console.log("FAIL", m); };
const step = async (name, fn) => { try { await fn(); ok(name); } catch (e) { bad(`${name}: ${String(e.message).split("\n").slice(0, 3).join(" ")}`); } };
const settle = (ms = 1500) => page.waitForTimeout(ms);

const state = { facilities: `ZZ TEST Facilities ${n}`, formId: null, formUrl: null };

await step("a list of facilities with a district is made, and two entries added", async () => {
  await page.goto(`${BASE}/lists/new`);
  await page.getByLabel("Name of the list").fill(state.facilities);
  await page.getByRole("textbox", { name: "Question 1" }).fill("Name");
  await page.getByRole("button", { name: "Add a question" }).click();
  await page.getByRole("textbox", { name: "Question 2" }).fill("District");
  await page.getByLabel("Kind of answer").nth(1).selectOption("SELECT");
  await page.getByLabel("Choices, one per line").fill("Mardan\nSwat");
  await page.getByRole("button", { name: "Make the list" }).click();
  await settle(3000);
  await page.goto(`${BASE}/lists`);
  await page.getByRole("link", { name: new RegExp(state.facilities) }).first().click();
  await page.waitForURL(/\/lists\/(?!new)[^/?]+/, { timeout: 30000 });
  state.listUrl = page.url().split("?")[0];
  for (const [name, district] of [["Mardan BHU", "Mardan"], ["Swat RHC", "Swat"]]) {
    await page.goto(state.listUrl);
    await page.getByRole("button", { name: /^Add a / }).click();
    await page.getByLabel("Name", { exact: true }).fill(name);
    await page.getByText(district, { exact: true }).click();
    await page.getByRole("button", { name: /^Save the / }).click();
    await page.getByRole("link", { name }).waitFor({ timeout: 15000 });
  }
});

await step("designer: a copied answer, a GPS limit, a scanned code and a no-repeats rule are set, the form is saved and published", async () => {
  await page.goto(`${P}/forms/new`); await settle(2500);
  await page.getByLabel("Form name").fill(`ZZ TEST Visit ${n}`);
  const spec = [["Facility", "REFERENCE"], ["District", "LOOKED_UP"], ["Visit day", "DATE"], ["Position", "GPS"], ["Kit tag", "BARCODE"]];
  for (let i = 0; i < spec.length; i += 1) {
    await page.getByRole("button", { name: "Add a question", exact: true }).click();
    await page.getByLabel(`Question ${i + 1}`, { exact: true }).fill(spec[i][0]);
    await page.getByLabel("Type", { exact: true }).nth(i).selectOption(spec[i][1]);
    if (spec[i][1] === "REFERENCE") await page.getByLabel("Choose from", { exact: true }).selectOption({ label: state.facilities });
    if (spec[i][1] === "LOOKED_UP") {
      await page.getByLabel("Copy from the entry chosen in").selectOption("q1");
      await page.getByLabel("Which answer to copy").selectOption({ label: "District" });
    }
    if (spec[i][1] === "GPS") {
      await page.getByLabel(/Least exact position accepted/).fill("15");
      await page.getByLabel(/Accept a typed position/).check();
    }
  }
  await page.getByText("Assessment settings").click();
  await page.getByRole("button", { name: "Add a no-repeats rule" }).click();
  await page.getByLabel("No repeats 1: questions (keys, separated by commas)").fill("q1");
  await page.getByLabel("No repeats 1: date question").selectOption("q3");
  const sentence = await page.getByTestId("no-repeats-sentence-0").innerText();
  if (!/same Facility in the same month of Visit day/.test(sentence)) throw new Error(`sentence: ${sentence}`);
  // A form that is not about a facility must say which indicator it feeds before it can be published: count the records.
  await page.getByRole("button", { name: "Add an indicator" }).click();
  await page.getByLabel(/^Indicator/).first().selectOption({ index: 1 });
  await page.getByRole("button", { name: "Save the draft" }).click();
  await page.waitForURL(/\/forms\/[0-9a-f-]{36}$/, { timeout: 30000 });
  state.formUrl = page.url();
  await page.getByRole("button", { name: "Publish" }).click();
  await page.getByRole("tab", { name: /Fill/i }).first().waitFor({ timeout: 20000 });
});

await step("a visit is sent: the district is copied from the facility, the same facility in the same month is refused with the sentence", async () => {
  await page.goto(state.formUrl); await settle(2500);
  const send = async () => {
    await page.getByLabel(/^Search Facility/).first().fill("Mardan");
    await page.getByRole("listbox").getByRole("button", { name: "Mardan BHU" }).click();
    const shown = await page.getByTestId("lookup-q2").innerText();
    if (!/mardan/i.test(shown)) throw new Error(`copied answer not shown: ${shown}`);
    await page.getByLabel(/Visit day/).first().fill("2026-12-05");
    await page.getByLabel(/Position, Latitude/i).first().fill("34.2");
    await page.getByLabel(/Position, Longitude/i).first().fill("72.0");
    await page.getByLabel("Kit tag", { exact: true }).first().fill("KIT-001");
    await page.getByRole("button", { name: /^Send/ }).first().click();
  };
  await send();
  await settle(4000);
  if ((await page.getByLabel(/Visit day/).first().inputValue()) !== "") throw new Error("the form was not sent: the answers are still on the page");
  await page.getByRole("tab", { name: /^Records/ }).click(); await settle(2000);
  const rec = await page.locator("main").innerText();
  console.log("RECORDS:", rec.replace(/\s+/g, " ").slice(0, 700));
  if (!/Mardan BHU/.test(rec) || !/Mardan\b/.test(rec)) throw new Error(`record not listed with the facility and its copied district: ${rec.replace(/\s+/g, " ").slice(-250)}`);
  if (/\bmardan\b/.test(rec.replace(/Mardan/g, ""))) throw new Error("the copied district shows the stored value, not its label");
  await page.goto(state.formUrl); await settle(2000);
  await send();
  await page.getByText("Another record already has the same Facility in the same month.").waitFor({ timeout: 20000 });
});

await step("who sees which records: a rule is saved as a sentence and survives a reload", async () => {
  await page.goto(state.formUrl); await settle(2000);
  const panel = page.getByTestId("form-access");
  await panel.getByRole("button", { name: "Add a rule" }).click();
  const sentence = await panel.getByTestId("access-sentence-0").innerText();
  if (!/Field officers may see the records they sent themselves/.test(sentence)) throw new Error(sentence);
  await panel.getByRole("button", { name: "Save who sees what" }).click();
  await panel.getByRole("status").waitFor();
  await page.reload(); await settle(3500);
  if (!(await page.getByTestId("access-sentence-0").count())) throw new Error(`rule not kept after reload: ${(await page.getByTestId("form-access").innerText()).replace(/\s+/g, " ").slice(0, 300)}`);
  // remove it again so the test form is left open
  await page.getByTestId("form-access").getByRole("button", { name: "Remove rule 1" }).click();
  await page.getByTestId("form-access").getByRole("button", { name: "Save who sees what" }).click();
  await page.getByTestId("form-access").getByRole("status").waitFor();
});

await step("an XLSForm is read into a proposal: questions, a group, a range and what could not be read with its row", async () => {
  await page.goto(`${P}/forms`); await settle(2000);
  await page.getByTestId("xlsform-file").setInputFiles(process.env.DD_XLSFORM ?? "/tmp/claude-1000/live/zz-xlsform.xlsx");
  const r = page.getByTestId("xlsform-result");
  await r.waitFor({ timeout: 30000 });
  const text = await r.innerText();
  if (!/Read 6 questions in 1 sections/.test(text)) throw new Error(text.slice(0, 200));
  await r.getByText(/rows could not be read/).click();
  const rows = await r.innerText();
  if (!/Row 8:/.test(rows) || !/Row 9:/.test(rows)) throw new Error(rows.replace(/\s+/g," ").slice(0, 600));
});

await step("an uploaded table's Facility column is matched to the list: unique names match, the one that matches nothing is warned about", async () => {
  const fs = await import("node:fs");
  const file = "/tmp/claude-1000/live/zz-facs.csv";
  fs.writeFileSync(file, "Facility,Visits\nmardan bhu,12\nSwat RHC,7\nNowhere Clinic,3\n");
  await page.goto(`${BASE}/visuals/datasets/new?projectId=${PROJECT}`); await settle(3000);
  await page.locator("input[type=file]").first().setInputFiles(file); await settle(4000);
  await page.getByRole("button", { name: "Next", exact: true }).click(); await settle(4000);
  await page.locator("select").filter({ has: page.locator("option[value='LIST_ENTRY']") }).first().selectOption("LIST_ENTRY");
  await page.getByLabel("Which list").selectOption({ label: state.facilities });
  let text = "";
  for (let i = 0; i < 4 && !/matches no entry/.test(text); i += 1) { await page.getByRole("button", { name: "Next", exact: true }).click(); await settle(4000); text = await page.locator("main").innerText(); }
  if (!/1 row has a name in "Facility" that matches no entry/.test(text)) throw new Error(text.replace(/\s+/g, " ").slice(0, 300));
});

console.log(failed === 0 ? "\nAll checks passed." : `\n${failed} check(s) failed.`);
if (errors.length) console.log("page errors:", errors.slice(0, 5).join(" | "));
await b.close().catch(() => {});
process.exit(failed === 0 && errors.length === 0 ? 0 : 1);
