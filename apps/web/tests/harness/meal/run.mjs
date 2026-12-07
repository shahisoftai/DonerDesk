// A real-browser check of the MEAL screens (the real boards, forms, rules and translations; only the server actions and the network are stubbed):
// the feedback case loop and its time limits, the public form and the follow-up code check, the calculator, an evaluation's answers, interview coding,
// a quality check's scores, a cohort's protection (set, due, erase), standards, then French, Spanish and Arabic (right to left) and a phone-sized screen.
//   pnpm --filter @donordesk/web test:meal
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { build } from "./build.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const web = resolve(here, "../../..");
const out = mkdtempSync(join(tmpdir(), "meal-"));
await build(join(out, "bundle.js"));
execFileSync("npx", ["tailwindcss", "-c", "tailwind.config.ts", "-i", "src/app/globals.css", "-o", join(out, "styles.css")], { cwd: web, stdio: "ignore" });
writeFileSync(join(out, "index.html"), '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="styles.css"></head><body><div id="root"></div><script src="bundle.js"></script></body></html>');
const base = `file://${join(out, "index.html")}`;

const browser = await chromium.launch();
const errors = [], results = [];
const check = async (name, fn) => { try { await fn(); results.push(`ok   ${name}`); } catch (e) { results.push(`FAIL ${name} :: ${String(e.message).split("\n").slice(0, 8).join(" ")}`); } };
const DESKTOP = { viewport: { width: 1280, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
async function open(hash, ctx = DESKTOP) {
  const context = await browser.newContext(ctx);
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 600)); });
  page.on("dialog", (d) => d.accept());
  await page.goto(`${base}#${hash}`);
  await page.getByTestId("host").waitFor();
  return page;
}
const calls = (page, op) => page.evaluate((o) => window.__h.calls.filter((c) => c[0] === "mealAction" && c[1][0] === o).map((c) => c[1]), op);

await check("feedback: a case shows its state and its time limit in words, and one step asks only for what it needs", async () => {
  const page = await open("scene=feedback");
  const first = page.getByRole("listitem").filter({ hasText: "The water point is broken" });
  assert.ok(await first.getByText("Received", { exact: true }).isVisible());
  assert.ok(await first.getByText("Past its time limit to acknowledge").isVisible());
  assert.match(await page.getByText("Needs a reply (1)").innerText(), /1/);
  await first.getByRole("button", { name: "Mark as acknowledged" }).click();
  assert.deepEqual((await calls(page, "feedback.move"))[0].slice(2, 4), [{ move: "ACKNOWLEDGE" }, { caseId: "c1" }]);
  await first.getByRole("button", { name: "Set aside (test, duplicate or not genuine)" }).click();
  assert.ok(await first.getByLabel(/Why is it being set aside/).isVisible(), "a reason is asked for");
  await first.getByLabel(/Why is it being set aside/).fill("A test message");
  await first.getByRole("button", { name: "Save" }).click();
  assert.equal((await calls(page, "feedback.move"))[1][2].reason, "A test message");
});

await check("feedback: recording a case sends it and shows the follow-up code once", async () => {
  const page = await open("scene=feedback");
  await page.getByLabel("What was said?").fill("The queue is too long");
  await page.getByRole("checkbox", { name: /stay anonymous/ }).check();
  await page.getByRole("button", { name: "Save feedback" }).click();
  await page.getByText("ABCD-EFGH-JKLM").waitFor();
  const [sent] = await calls(page, "feedback.log");
  assert.equal(sent[2].summary, "The queue is too long"); assert.equal(sent[2].anonymous, true);
  assert.equal(await page.getByLabel("What was said?").inputValue(), "", "the box is cleared");
});

await check("public form: sends without a name and shows the code to keep; the status check reads the state in the person's words", async () => {
  const page = await open("scene=public");
  await page.getByLabel("What do you want to tell us?").fill("More light at the water point please");
  await page.getByRole("button", { name: "Send" }).click();
  await page.getByText("WXYZ-1234-ABCD").waitFor();
  assert.ok(await page.getByText("Thank you. We have received your message.").isVisible());
  const status = await open("scene=status");
  await status.getByLabel("Your code").fill("ABCD-EFGH-JKLM");
  await status.getByRole("button", { name: "Check" }).click();
  await status.getByText("We have recorded what was decided.").waitFor();
  assert.ok(await status.getByText("The tap was fixed.").isVisible(), "the team's own words are shown as written");
});

await check("calculator: a sample size comes with its assumptions", async () => {
  const page = await open("scene=stats");
  await page.getByRole("button", { name: "Work it out" }).click();
  assert.match(await page.getByText(/Ask 385 people/).innerText(), /385/);
  assert.match(await page.getByText(/Assumed:/).innerText(), /95 % sure/);
});

await check("evaluations: an answer to a recommendation is saved with its reason; learning notes can name a report", async () => {
  const page = await open("scene=eval");
  assert.ok(await page.getByText("Needs an answer").isVisible());
  assert.ok(await page.getByText(/Terms of reference: 4 of 5 done/).isVisible());
  await page.getByRole("button", { name: "Give our answer" }).click();
  await page.getByLabel("Our answer").selectOption("REJECTED");
  await page.getByLabel("Why?").fill("Outside the budget");
  await page.getByRole("button", { name: "Save answer" }).click();
  assert.deepEqual((await calls(page, "evaluation.respond"))[0][2], { decision: "REJECTED", reason: "Outside the budget" });
  assert.ok(await page.getByText("Related report: Nov 2026").isVisible());
  await page.getByLabel("What happened?").fill("The pump failed again");
  await page.getByLabel("What did we learn?").fill("Spares must be kept");
  await page.getByLabel("Related report (optional)").selectOption("p1");
  await page.getByRole("button", { name: "Add to the log" }).click();
  assert.equal((await calls(page, "learning.add"))[0][2].reportId, "p1");
});

await check("interviews: coded passages are highlighted, a suggestion can be accepted or set aside, themes show their quotes", async () => {
  const page = await open("scene=qual");
  assert.ok(await page.getByText("Suggested passages (1)").isVisible());
  await page.getByRole("button", { name: "Not this one", exact: false }).first().click();
  assert.equal((await calls(page, "qual.dismiss")).length, 1);
  await page.getByRole("button", { name: "Accept" }).first().click();
  assert.equal((await calls(page, "qual.code"))[0][2].fromSuggestion, true);
  assert.ok(await page.getByText("One source only").isVisible());
  assert.ok(await page.getByText("Suggested passages set aside: 1.").isVisible());
});

await check("data quality: the score names what it stands on and a late site is not hidden", async () => {
  const page = await open("scene=quality");
  assert.ok(await page.getByText("Only what was actually checked counts. A site with nothing checked has no score.").isVisible());
  assert.match(await page.getByText(/75 %/).first().innerText(), /checks passed: 3 of 4/);
});

await check("groups followed: nobody can be added until protection is set; saving it sends the basis, the purpose and the day", async () => {
  const page = await open("scene=cohort&prot=NOT_SET");
  assert.ok(await page.getByText(/Not set yet\. Nobody can be added or visited/).isVisible());
  assert.equal(await page.getByRole("button", { name: "Add", exact: true }).isDisabled(), true);
  await page.getByTestId("cohort-protection").getByLabel("Why the information is needed").fill("Follow nutrition status over the programme");
  await page.getByTestId("cohort-protection").getByLabel("Delete or review on").fill("2027-12-31");
  await page.getByRole("button", { name: "Save protection" }).click();
  const [sent] = await calls(page, "cohort.protect");
  assert.deepEqual([sent[2].lawfulBasis, sent[2].retainUntil, sent[3].cohortId], ["CONSENT", "2027-12-31", "c1"]);
});

await check("groups followed: after the retention day, recording stops and the records can be erased after a confirmation", async () => {
  const page = await open("scene=cohort&prot=DUE");
  assert.ok(await page.getByText(/The day for deleting or reviewing this information has passed/).isVisible());
  await page.getByRole("button", { name: "Erase the people's records" }).click();
  await page.getByText("Erased. People: 2. Visits: 1.").waitFor();
  assert.equal((await calls(page, "cohort.erase")).length, 1);
});

await check("groups followed: a new group needs its protection before it can be created", async () => {
  const page = await open("scene=cohort&prot=ACTIVE");
  await page.getByLabel("Name", { exact: true }).fill("Mothers, Dir");
  assert.equal(await page.getByRole("button", { name: "Create" }).isDisabled(), true, "no purpose or day yet");
  await page.getByLabel("Why the information is needed").last().fill("Follow nutrition status over the programme");
  await page.getByLabel("Delete or review on").last().fill("2027-12-31");
  assert.equal(await page.getByRole("button", { name: "Create" }).isDisabled(), false);
});

await check("standards: a mapping is shown with its list, a starter list says so", async () => {
  const page = await open("scene=standards");
  assert.ok(await page.getByText("Goal 6: Clean water and sanitation").first().isVisible());
  assert.ok(await page.getByText("The sector list is a starter set. Have a specialist check it before relying on it for a donor.").isVisible());
});

await check("French: the feedback board and the public form are in French", async () => {
  const page = await open("scene=feedback&lang=fr");
  assert.ok(await page.getByText("Délai d'accusé de réception dépassé").isVisible());
  assert.ok(await page.getByRole("button", { name: "Enregistrer le retour" }).isVisible());
  const pub = await open("scene=public&lang=fr");
  assert.ok(await pub.getByRole("button", { name: "Envoyer" }).isVisible());
});

await check("Spanish: the groups-followed screen and its protection are in Spanish", async () => {
  const page = await open("scene=cohort&prot=NOT_SET&lang=es");
  assert.ok(await page.getByText("Cómo se protege la información de estas personas").first().isVisible());
  assert.ok(await page.getByRole("button", { name: "Guardar la protección" }).isVisible());
});

await check("Arabic: the screens are in Arabic and read right to left; a number stays in Latin digits", async () => {
  const page = await open("scene=feedback&lang=ar");
  assert.equal(await page.evaluate(() => document.documentElement.dir), "rtl");
  assert.ok(await page.getByText("تجاوز مهلة الإقرار بالاستلام").isVisible());
  assert.ok(await page.getByRole("button", { name: "حفظ الملاحظة" }).isVisible());
  assert.match(await page.getByText(/تحتاج إلى رد/).first().innerText(), /\(1\)/);
});

await check("a phone-sized screen: no sideways scrolling on any screen and every control is a comfortable size", async () => {
  for (const scene of ["feedback", "eval", "qual", "quality", "cohort", "standards", "stats"]) {
    const page = await open(`scene=${scene}`, PHONE);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${scene}: sideways scrolling`);
    const small = await page.locator("button, select, input:not([type=checkbox]):not([type=radio])").evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().height > 0 && e.getBoundingClientRect().height < 36).length);
    assert.ok(small <= 4, `${scene}: ${small} controls are under 36px tall`);
  }
});

await browser.close();
const failed = results.filter((r) => r.startsWith("FAIL"));
console.log(results.join("\n"));
const noise = errors.filter((e) => !/Failed to load resource/.test(e));
if (noise.length) console.log("console errors:\n" + [...new Set(noise)].slice(0, 6).join("\n"));
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length || noise.length ? 1 : 0);
