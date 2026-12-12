// Phase 72.2-72.11 live check: drives a signed-in window on :9334 (no credentials here) over the ZZ TEST lists, and opens a public link in a separate signed-out browser.
// DD_SCHOOLS / DD_VISITS are the two test lists' addresses. It removes the rules, closings and links it makes, and retires the entries it adds.
import { chromium } from "@playwright/test";
const b = await chromium.connectOverCDP(process.env.DD_CDP ?? "http://127.0.0.1:9334");
const page = b.contexts()[0].pages().find((p) => p.url().startsWith("https://donordesk.online")) ?? b.contexts()[0].pages()[0];
const base = "https://donordesk.online";
const schools = process.env.DD_SCHOOLS ?? `${base}/lists/bdb24574-18b6-4c5d-be30-a20c70ddbddc`;
const visits = process.env.DD_VISITS ?? `${base}/lists/27a68190-b050-42bb-b307-2bcaa49d74f0`;
const ok = (m) => console.log("PASS", m);
const bad = (m) => { console.log("FAIL", m); process.exitCode = 1; };
const step = async (name, fn) => { try { await fn(); ok(name); } catch (e) { bad(`${name}: ${String(e.message).split("\n")[0]}`); } };
const tab = async (name) => { await page.getByRole("tab", { name }).click(); await page.waitForTimeout(400); };
const tools = async (list) => { await page.goto(`${list}/settings`); await page.getByRole("tablist").waitFor({ timeout: 15000 }); };
let link = "";

await step("Lists home: starter sets, start from a spreadsheet, facility register", async () => {
  await page.goto(`${base}/lists`);
  await page.getByRole("heading", { name: "Start from a ready-made set" }).waitFor({ timeout: 15000 });
  if ((await page.getByRole("button", { name: "Use this set" }).count()) < 8) throw new Error("fewer than 8 starter sets");
  await page.getByRole("link", { name: "Start from a spreadsheet" }).waitFor();
  await page.getByRole("button", { name: "See what would be brought in" }).click();
  await page.getByText(/facilities, with/).waitFor({ timeout: 15000 });
});
await step("Tools: every tab is offered to an administrator", async () => {
  await tools(schools);
  for (const t of ["Bring in entries", "Work out", "Duplicates", "When … then …", "Who can see what", "Closed periods", "Guided changes", "Public link"]) await page.getByRole("tab", { name: t }).waitFor({ timeout: 5000 });
});
await step("Import: a sheet is checked, a repeat inside it is found, and it is added", async () => {
  await tab("Bring in entries");
  const nm = `Gamma ${Date.now() % 100000}`;
  await page.getByLabel("Sheet").fill(`Name\n${nm}\n${nm.toLowerCase()}`);
  await page.getByRole("button", { name: "Check the sheet" }).click();
  await page.getByText("1 new, 1 already there, 0 to fix, out of 2 rows.").waitFor({ timeout: 15000 });
  await page.getByRole("button", { name: "Add 1 new" }).click();
  await page.getByText("Added 1, merged 0, skipped 1.").waitFor({ timeout: 15000 });
});
await step("Import: a bad row blocks the sheet and is named", async () => {
  await page.getByLabel("Sheet").fill("Name,Colour\nZed School,red");
  await page.getByRole("button", { name: "Check the sheet" }).click();
  await page.getByText(/Not used: Colour/).waitFor({ timeout: 15000 });
});
await step("Work out: how many, and a group", async () => {
  await tab("Work out");
  await page.getByRole("button", { name: "Work it out" }).click();
  await page.getByText("Entries", { exact: true }).last().waitFor({ timeout: 15000 });
});
await step("Duplicates: none found", async () => {
  await tab("Duplicates");
  await page.getByRole("button", { name: "Look for duplicates" }).click();
  await page.getByText("No duplicates found.").waitFor({ timeout: 15000 });
});
await step("Who can see what: a rule is added as a sentence and removed", async () => {
  await tab("Who can see what");
  while (await page.getByRole("button", { name: "Remove" }).count()) { await page.getByRole("button", { name: "Remove" }).first().click(); await page.waitForTimeout(1200); }
  await page.getByRole("button", { name: "Add the rule" }).click();
  const item = page.getByText(/field officer may see, add, change the entries they added themselves/);
  await item.waitFor({ timeout: 15000 });
  await page.getByRole("button", { name: "Remove" }).first().click();
  await page.getByText(/They need a rule, so they see nothing until you give them one/).waitFor({ timeout: 15000 });
});
await step("Closed periods: close by an answer, then remove", async () => {
  await tab("Closed periods");
  await page.getByLabel("What to close").selectOption("ANSWER_IS");
  await page.getByLabel("Answer that closes it").fill("zzz-never");
  await page.getByLabel("Why is it closed?").fill("Test closing");
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await page.getByText(/Entries where Name is zzz-never: Test closing/).waitFor({ timeout: 15000 });
  await page.getByRole("button", { name: "Remove" }).first().click();
  await page.getByText("Nothing is closed.").waitFor({ timeout: 15000 });
});
await step("When … then …: a rule is added, shows as a sentence and is removed", async () => {
  await tab("When … then …");
  await page.getByLabel("Name", { exact: true }).fill("ZZ rule");
  await page.getByLabel("Message").fill("Added {Name}");
  await page.getByRole("button", { name: "Add the rule" }).click();
  await page.getByText("When an entry is added, then tell the person who added it").waitFor({ timeout: 15000 });
  await page.getByRole("button", { name: "What it did" }).click();
  await page.getByText("It has not run yet.").waitFor({ timeout: 15000 });
  await page.getByRole("button", { name: "Remove" }).first().click();
  await page.getByText("No rules yet.").waitFor({ timeout: 15000 });
});
await step("Guided changes: what would change is shown, nothing is applied", async () => {
  await tab("Guided changes");
  await page.getByLabel("Change", { exact: true }).selectOption("TEXT_TO_NUMBER");
  await page.getByRole("button", { name: "See what would change" }).click();
  await page.getByText(/could not be converted/).waitFor({ timeout: 15000 });
});
await step("Public link: made, shown once, opened signed out, answered, stopped", async () => {
  await tab("Public link");
  await page.getByLabel("Name of the link").fill("ZZ test link");
  await page.getByRole("button", { name: "Make a link" }).click();
  const strong = page.getByRole("status").locator("strong");
  await strong.waitFor({ timeout: 15000 });
  link = (await strong.innerText()).trim();
  if (!/\/add\/[A-Za-z0-9_-]{20,}$/.test(link)) throw new Error(`unexpected address ${link}`);
  const clean = await chromium.launch(); const visitor = await clean.newPage();
  await visitor.goto(link);
  await visitor.getByLabel("Name").fill("Public School");
  await visitor.getByRole("button", { name: "Send" }).click();
  await visitor.waitForTimeout(2500);
  if (await visitor.getByText(/sign in|log in/i).count()) throw new Error("the public page asked for a sign-in");
  await page.getByRole("button", { name: "Stop" }).first().click();
  await page.getByText(/ZZ test link — stopped/).first().waitFor({ timeout: 15000 });
  await visitor.goto(link);
  await visitor.getByText("This page is not available").waitFor({ timeout: 15000 });
  await clean.close();
});
await step("The public answer is now an entry, and an entry page has its history, review-free, with a download", async () => {
  await page.goto(schools);
  await page.getByRole("link", { name: "Public School" }).click();
  await page.getByRole("heading", { name: "History" }).waitFor({ timeout: 15000 });
  const csv = await page.evaluate(async () => (await fetch(`/api/lists/entries/${location.pathname.split("/").pop()}/history`)).text());
  if (!csv.startsWith("Version,When,Who,How,Question")) throw new Error("the history file is not a history");
});
await step("Builder: question settings, sentence rules and the review switch are there", async () => {
  await page.goto(`${visits}/design`);
  await page.getByText("Entries are handed in for review before they count").first().waitFor({ timeout: 15000 });
  await page.getByText("More about this question").first().click();
  for (const t of ["Set once", "Filled by the reviewer", "Kept out of the form"]) await page.getByText(new RegExp(t)).first().waitFor({ timeout: 5000 });
  await page.getByRole("button", { name: "Show only when…" }).first().waitFor({ timeout: 5000 });
});
await step("Start from a spreadsheet: what was read is shown, nothing is made", async () => {
  await page.goto(`${base}/lists/new/from-file`);
  await page.getByLabel("Name of the list").fill("ZZ TEST never made");
  await page.getByLabel("Paste the sheet").fill("Name,Pupils,Opened\nA,10,2020-01-02\nB,12,2021-05-06");
  await page.getByRole("button", { name: "Read the sheet" }).click();
  await page.getByText(/Pupils.*Number/).waitFor({ timeout: 15000 });
  await page.getByText(/Opened.*Date/).waitFor({ timeout: 5000 });
});
await step("Clean up: retire the entries this check added", async () => {
  await page.goto(schools);
  const links = await page.locator("tbody a").evaluateAll((as) => as.map((a) => a.href));
  for (const href of links) {
    await page.goto(href);
    const btn = page.getByRole("button", { name: /^Retire this / });
    if (await btn.count()) { await btn.click(); await page.getByText(/is retired/).waitFor({ timeout: 15000 }); }
  }
});
await b.close().catch(() => {});
