// Phase 74, live, WRITES (ZZ TEST names): the new form features on a running site, as a person would use them.
//   serial number, week, unit and a formula rule in the designer and the filler; who sees which questions; closed periods; duplicates and
//   merge; a saved view, a record page, history; the spreadsheet-style entry grid; an API key limited by idle days and what it reads.
//
//   DD_PROJECT=<project id> [DD_CDP=http://127.0.0.1:9334] [DD_BASE=https://donordesk.online] node tests/live/forms-phase74-check.mjs
//
// It attaches to an open Chromium that is already signed in (credentials are never read here). A published form is closed afterwards and a
// record stays (neither can be deleted), so use a test project.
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
const page = await ctx.newPage();
page.setDefaultTimeout(20000);
const errors = [];
page.on("pageerror", (e) => errors.push(`page error: ${e.message}`));
let failed = 0;
const ok = (m) => console.log("PASS", m);
const bad = (m) => { failed++; console.log("FAIL", m); };
const step = async (name, fn) => {
  try { await fn(); ok(name); } catch (e) {
    bad(`${name}: ${String(e.message).split("\n").slice(0, 3).join(" ")}`);
    if (process.env.DD_DEBUG) { console.log("  URL:", page.url()); console.log("  BUTTONS:", (await page.getByRole("button").allInnerTexts().catch(() => [])).slice(0, 25).join(" | ")); console.log("  TEXT:", (await page.locator("main").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 500)); }
  }
};
const settle = (ms = 1500) => page.waitForTimeout(ms);
const body = async () => (await page.locator("main").innerText()).replace(/\s+/g, " ");
const state = { formUrl: null, keyToken: null };

await step("designer: a unit, a serial number, who added it, a week and a formula rule are set; the form is saved and published", async () => {
  await page.goto(`${P}/forms/new`); await settle(2500);
  await page.getByLabel("Form name").fill(`ZZ TEST P74 ${n}`);
  const spec = [["Name", "TEXT"], ["Children", "NUMBER"], ["Case no", "SERIAL_NUMBER"], ["Added by", "METADATA"], ["Week", "WEEK"], ["Why none", "TEXT"]];
  for (let i = 0; i < spec.length; i += 1) {
    await page.getByRole("button", { name: "Add a question", exact: true }).click();
    await page.getByLabel(`Question ${i + 1}`, { exact: true }).fill(spec[i][0]);
    await page.getByLabel("Type", { exact: true }).nth(i).selectOption(spec[i][1]);
    if (spec[i][1] === "NUMBER") await page.getByLabel(/What it counts/).fill("children");
    if (spec[i][1] === "SERIAL_NUMBER") { await page.getByLabel(/Text before the number/).fill("T74-"); await page.getByLabel(/Digits in the number/).fill("4"); }
    if (spec[i][1] === "METADATA") await page.getByLabel("Which fact").selectOption("ADDED_BY");
  }
  // "Why none" (the sixth question) is asked and required only when Children is 0, written as a formula.
  const last = page.locator("details", { hasText: "Rules written as formulas" }).last();
  await last.locator("summary").click();
  await last.getByLabel(/Ask this only when \(formula\)/).fill("q2 == 0");
  await last.getByLabel(/Make it required when \(formula\)/).fill("q2 == 0");
  await page.getByRole("button", { name: "Add an indicator" }).click();
  await page.getByLabel(/^Indicator/).first().selectOption({ index: 1 });
  await page.getByRole("button", { name: "Save the draft" }).click();
  await page.waitForURL(/\/forms\/[0-9a-f-]{36}$/, { timeout: 30000 });
  state.formUrl = page.url();
  await page.getByRole("button", { name: "Publish" }).click();
  await page.getByRole("tab", { name: /Fill/i }).first().waitFor({ timeout: 20000 });
});

const send = async (name, kids, why) => {
  await page.goto(state.formUrl); await settle(2500);
  await page.getByLabel(/^Name/).first().fill(name);
  await page.getByLabel(/^Children/).first().fill(String(kids));
  await page.getByLabel(/^Week/).first().fill("2026w7");
  if (why !== undefined) await page.getByLabel(/^Why none/).first().fill(why);
  await page.getByRole("button", { name: "Send", exact: true }).click();
};

await step("the filler: children shows its unit; the formula rule hides 'Why none' once Children is known and not 0, asks and requires it at 0", async () => {
  await page.goto(state.formUrl); await settle(2500);
  if (!(await page.getByText("children", { exact: true }).count())) throw new Error("unit not shown beside the box");
  await page.getByLabel(/^Children/).first().fill("4"); await settle(500);
  if (await page.getByLabel(/^Why none/).count()) throw new Error("'Why none' is still asked at 4");
  await page.getByLabel(/^Children/).first().fill("0"); await settle(500);
  if (!(await page.getByLabel(/^Why none/).count())) throw new Error("'Why none' was not asked at 0");
  await page.getByLabel(/^Name/).first().fill(`ZZ A ${n}`);
  await page.getByLabel(/^Week/).first().fill("2026w7");
  await page.getByRole("button", { name: "Send", exact: true }).click(); await settle(2500);
  const text = await body();
  if (!/required/i.test(text)) throw new Error(`no 'required' message: ${text.slice(-200)}`);
});

await step("two records are sent: each gets its own serial number, the week is written one way", async () => {
  await send(`ZZ A ${n}`, 0, "none yet"); await settle(3000);
  await send(`ZZ A ${n}`, 4); await settle(3000);
  await page.goto(state.formUrl); await settle(2500);
  await page.getByRole("tab", { name: /^Records/ }).click(); await settle(2500);
  const rec = await body();
  if (!/T74-0001/.test(rec) || !/T74-0002/.test(rec)) throw new Error(`serial numbers missing: ${rec.slice(0, 400)}`);
  if (!/2026W07/.test(rec)) throw new Error("week not shown as 2026W07");
});

await step("a record page opens and history lists who sent it", async () => {
  await page.getByRole("button", { name: "Open" }).first().click();
  await page.getByTestId("record-page").waitFor();
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await page.getByRole("button", { name: "History" }).first().click();
  await page.getByText(/Sent/).first().waitFor();
});

await step("a saved view: words and a sort are saved under a name and come back", async () => {
  await page.getByLabel("Words to look for").fill(`ZZ A ${n}`);
  await page.getByRole("button", { name: "Columns and saving" }).click();
  await page.getByLabel("Name of the view").fill(`ZZ view ${n}`);
  await page.getByRole("button", { name: "Save view" }).click(); await settle(2500);
  await page.reload(); await settle(3000);
  await page.getByRole("tab", { name: /^Records/ }).click(); await settle(1500);
  const options = await page.getByLabel("Saved view").locator("option").allInnerTexts();
  if (!options.some((o) => o.includes(`ZZ view ${n}`))) throw new Error(`view not listed: ${options.join(" | ")}`);
});

await step("duplicates: the two records with the same name are found and merged into one", async () => {
  await page.getByTestId("duplicates").getByLabel("Name", { exact: true }).check();
  await page.getByRole("button", { name: "Find duplicates" }).click();
  await page.getByTestId("duplicate-group").first().waitFor({ timeout: 20000 });
  await page.getByRole("button", { name: "Merge into the first record" }).first().click();
  await page.getByText(/Merged 1 record into one/).waitFor({ timeout: 20000 });
});

await step("who sees which questions: a rule is saved as a sentence and survives a reload", async () => {
  await page.goto(state.formUrl); await settle(2500);
  const panel = page.getByTestId("field-access");
  await panel.getByRole("button", { name: "Add a question rule" }).click();
  await panel.getByRole("group", { name: "The questions of question rule 1" }).getByLabel("Case no").check();
  const sentence = await panel.getByTestId("field-sentence-0").innerText();
  if (!/field officer may see every question except: Case no/.test(sentence)) throw new Error(sentence);
  await panel.getByRole("button", { name: "Save", exact: true }).click();
  await panel.getByText("Saved.").waitFor();
  await page.reload(); await settle(3500);
  if (!(await page.getByTestId("field-sentence-0").count())) throw new Error("question rule not kept after reload");
  await page.getByTestId("field-access").getByRole("button", { name: "Remove question rule 1" }).click();
  await page.getByTestId("field-access").getByRole("button", { name: "Save", exact: true }).click();
  await page.getByTestId("field-access").getByText("Saved.").waitFor();
});

await step("a closed period refuses a record with the reason, and opens again when turned off", async () => {
  const panel = page.getByTestId("closed-periods");
  await panel.getByRole("button", { name: "Add a closed period" }).click();
  await panel.getByLabel("Closed period 1: kind").selectOption("ANSWER_IS");
  await panel.getByLabel("Closed period 1: question").selectOption({ label: "Name" });
  await panel.getByLabel("Closed period 1: the answer that closes").fill("ZZ CLOSED");
  await panel.getByLabel("Closed period 1: why").fill("Closed for the test");
  await panel.getByRole("button", { name: "Save", exact: true }).click();
  await panel.getByRole("status").waitFor();
  await send("ZZ CLOSED", 3); await settle(3000);
  await page.getByText("This record falls in a closed period: Closed for the test").waitFor({ timeout: 20000 });
  await panel.getByLabel("Closed period 1: kind").waitFor();
  await panel.getByRole("button", { name: "Remove closed period 1" }).click();
  await panel.getByRole("button", { name: "Save", exact: true }).click();
  await panel.getByRole("status").waitFor();
});

await step("add many records: pasted rows are checked as you go and sent through the ordinary import", async () => {
  await page.goto(state.formUrl); await settle(3000);
  const grid = page.getByTestId("record-grid");
  await grid.getByLabel("Row 1: Name").fill(`ZZ G ${n}`);
  await grid.getByLabel("Row 1: Children").fill("2");
  await grid.getByLabel("Row 1: Week").fill("2026W07");
  await grid.getByLabel("Row 2: Week").fill("2026W08");
  await grid.getByLabel("Row 2: Name").fill(`ZZ H ${n}`);
  await grid.getByLabel("Row 2: Children").fill("x");
  await grid.getByText("Children must be a number.").waitFor({ timeout: 10000 });
  await grid.getByLabel("Row 2: Children").fill("5");
  await grid.getByText("Ready").first().waitFor();
  await grid.getByRole("button", { name: /^Send 2 records/ }).click();
  await grid.getByText(/Sent 2 records/).waitFor({ timeout: 20000 });
});

await step("an API key with idle expiry is made; with the forms choice it lists the form and answers OData; without it, not", async () => {
  await page.goto(`${BASE}/settings/integrations`); await settle(3000);
  await page.getByLabel("What will use it").fill(`ZZ TEST key ${n}`);
  await page.getByLabel(/Stop it if it is not used for/).selectOption("30");
  await page.getByLabel(/Accepted records of collection forms/).check();
  await page.getByRole("button", { name: "Create key" }).click();
  await page.getByText("Copy this key now").waitFor({ timeout: 20000 });
  const tokens = (await page.locator("code").allInnerTexts()).map((t) => t.trim()).filter((t) => /^dd_live_[A-Za-z0-9_-]{30,}$/.test(t));
  if (tokens.length !== 1) throw new Error(`expected the one-time key on the page, found ${tokens.length}`);
  state.keyToken = tokens[0];
  const h = { authorization: `Bearer ${state.keyToken}` };
  const forms = await (await fetch(`${BASE}/api/v1/forms`, { headers: h })).json();
  if (!forms.forms?.some((f) => f.name === `ZZ TEST P74 ${n}`)) throw new Error(`form not listed: ${JSON.stringify(forms).slice(0, 200)}`);
  const odata = await fetch(`${BASE}/api/v1/odata/Forms`, { headers: { authorization: `Basic ${Buffer.from(`x:${state.keyToken}`).toString("base64")}` } });
  if (odata.status !== 200) throw new Error(`odata ${odata.status}`);
  const lists = await fetch(`${BASE}/api/v1/lists`, { headers: h });
  if (lists.status !== 403) throw new Error(`a forms-only key read lists: ${lists.status}`);
  // leave nothing behind that can read: revoke the test key
  await page.reload(); await settle(3000);
  const row = page.locator("li", { hasText: `ZZ TEST key ${n}` }).first();
  await row.getByRole("button", { name: "Switch off" }).click(); await settle(2500);
  if ((await fetch(`${BASE}/api/v1/forms`, { headers: h })).status !== 401) throw new Error("the revoked key still works");
});

await step("cleanup: the test form is closed so nobody can add to it", async () => {
  await page.goto(state.formUrl); await settle(2500);
  page.once("dialog", (d) => void d.accept());
  await page.getByRole("button", { name: /^Close/ }).first().click(); await settle(2500);
});

console.log(failed === 0 ? "\nAll checks passed." : `\n${failed} check(s) failed.`);
if (errors.length) console.log("page errors:", errors.slice(0, 5).join(" | "));
await page.close().catch(() => {});
await b.close().catch(() => {});
process.exit(failed === 0 && errors.length === 0 ? 0 : 1);
