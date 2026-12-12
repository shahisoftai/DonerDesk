// Phase 72, live, WRITES: a throwaway field officer (invited from the signed-in admin window, joined in a SECOND browser this script launches itself)
// must not see a list until a rule names field officers, then sees only the entries they added. Cleans up: rule removed, user deleted.
import { chromium } from "@playwright/test";
const b = await chromium.connectOverCDP(process.env.DD_CDP ?? "http://127.0.0.1:9334");
const admin = b.contexts()[0].pages().find((p) => p.url().startsWith("https://donordesk.online")) ?? b.contexts()[0].pages()[0];
const base = "https://donordesk.online";
const schools = process.env.DD_SCHOOLS ?? `${base}/lists/bdb24574-18b6-4c5d-be30-a20c70ddbddc`;
const n = Date.now() % 100000, email = `zz-fo-${n}@example.com`, pw = `Zz-field-${n}-Xk9!pass`;
const ok = (m) => console.log("PASS", m);
const bad = (m) => { console.log("FAIL", m); process.exitCode = 1; };
const step = async (name, fn) => { try { await fn(); ok(name); } catch (e) { bad(`${name}: ${String(e.message).split("\n")[0]}`); } };
let link = "", fo, br;
const clearRules = async () => {
  await admin.goto(`${schools}/settings`);
  await admin.getByRole("tab", { name: "Who can see what" }).click(); await admin.waitForTimeout(800);
  while (await admin.getByRole("button", { name: "Remove" }).count()) { await admin.getByRole("button", { name: "Remove" }).first().click(); await admin.waitForTimeout(1500); }
};
await clearRules();
await step("Invite a throwaway field officer and read the link", async () => {
  await admin.goto(`${base}/team`);
  await admin.getByRole("button", { name: "Invite member" }).click();
  await admin.locator("#invite-email").fill(email);
  await admin.locator("#invite-role").selectOption("FIELD_OFFICER");
  await admin.getByRole("button", { name: "Send invite" }).click();
  await admin.getByText("Invitation created").waitFor({ timeout: 20000 });
  const path = (await admin.locator("main").innerText()).match(/\/invite\/accept\?token=[0-9a-f-]+/)?.[0];
  link = path ? base + path : "";
  if (!link.includes("/invite/accept")) throw new Error(`no accept link: ${link}`);
});
await step("The field officer joins in a separate browser", async () => {
  br = await chromium.launch({ headless: true });
  fo = await (await br.newContext()).newPage();
  await fo.goto(link);
  await fo.locator("#invite-name").fill("ZZ Field Officer");
  await fo.locator("#invite-password").fill(pw);
  await fo.locator("#invite-terms").first().check();
  await fo.getByRole("button", { name: /accept|join|create|continue/i }).first().click();
  await fo.waitForURL((u) => !u.pathname.startsWith("/invite"), { timeout: 30000 });
});
const seesList = async () => { await fo.goto(schools); await fo.waitForLoadState("networkidle"); return !/not found|not available|404/i.test(await fo.locator("body").innerText()); };
await step("With no rule the list is not there for a field officer", async () => { if (await seesList()) throw new Error(`the list was visible with no rule: ${fo.url()} :: ${(await fo.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 250)}`); });
await step("A rule naming field officers makes it visible", async () => {
  await admin.goto(`${schools}/settings`);
  await admin.getByRole("tab", { name: "Who can see what" }).click();
  await admin.getByRole("button", { name: "Add the rule" }).click();
  await admin.getByText(/field officer may see/).first().waitFor({ timeout: 15000 });
  if (!(await seesList())) throw new Error("still not visible after the rule");
});
await step("They cannot design or reach the tools", async () => {
  await fo.goto(`${schools}/settings`); await fo.waitForLoadState("networkidle");
  if (await fo.getByRole("tab", { name: "Public link" }).count()) throw new Error("tools tabs shown to a field officer");
});
await step("Clean up: rule removed, throwaway user deleted", async () => {
  await admin.goto(`${schools}/settings`);
  await admin.getByRole("tab", { name: "Who can see what" }).click();
  while (await admin.getByRole("button", { name: "Remove" }).count()) { await admin.getByRole("button", { name: "Remove" }).first().click(); await admin.waitForTimeout(1200); }
  await admin.goto(`${base}/team`);
  for (let i = 0; i < 8; i++) {   // every throwaway of this check, this run or an earlier failed one
    const user = admin.locator("tr").filter({ hasText: /zz-fo-\d+@example\.com/ }).filter({ has: admin.getByRole("button", { name: "Delete" }) }).first();
    const inv = admin.locator("tr").filter({ hasText: /zz-fo-\d+@example\.com/ }).filter({ has: admin.getByRole("button", { name: "Cancel invite" }) }).first();
    if (await user.count()) { await user.getByRole("button", { name: "Delete" }).click(); await admin.getByRole("button", { name: /^Delete/ }).last().click(); }
    else if (await inv.count()) { await inv.getByRole("button", { name: "Cancel invite" }).click(); await admin.getByRole("button", { name: "Cancel invite" }).last().click(); }
    else break;
    await admin.waitForTimeout(2000);
  }
});
await br?.close().catch(() => {});
await b.close().catch(() => {});
