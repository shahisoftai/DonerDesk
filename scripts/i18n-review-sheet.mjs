#!/usr/bin/env node
// Writes the interface translations as a sheet for a native reviewer (Phase 70.8): one row per message, English beside each language, and columns for the
// reviewer's decision. The translations are drafts until a reader has signed them off; this makes that review possible, it does not do it.
//   node --experimental-strip-types scripts/i18n-review-sheet.mjs [fr|es|ar|ur|ps] > review-fr.csv
import { MESSAGES } from "../apps/web/src/features/i18n/messages/index.ts";

const lang = process.argv[2] ?? "fr";
const table = MESSAGES[lang];
if (!table) { console.error(`Unknown language "${lang}". Use one of: ${Object.keys(MESSAGES).join(", ")}`); process.exit(2); }
const en = MESSAGES.en;
const cell = (v) => { const s = String(v ?? ""); const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s; return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe; };
const rows = [["Key", "English", `Draft (${lang})`, "Reviewer: correct wording (leave empty if right)", "Reviewer: OK? (yes/no)", "Reviewer name and date"]];
for (const key of Object.keys(en)) rows.push([key, en[key], table[key] ?? "", "", "", ""]);
console.log(rows.map((r) => r.map(cell).join(",")).join("\n"));
console.error(`${rows.length - 1} messages, ${rows.slice(1).filter((r) => !r[2]).length} not yet translated into ${lang}.`);
