#!/usr/bin/env node
// Reviewer sheets for translations, library-adjacent kits and form kits (Phase 70.8 follow-up): export → a person reviews → import → sign-off recorded per entry.
//   node --experimental-strip-types scripts/review-sheets.mjs export translations fr > review-fr.csv
//   node --experimental-strip-types scripts/review-sheets.mjs import translations fr review-fr.csv
//   node --experimental-strip-types scripts/review-sheets.mjs status translations fr
//   node --experimental-strip-types scripts/review-sheets.mjs export dataset-kits > kits.csv   (also: form-kits)
// Sign-offs are kept in memorybank/reviews/<kind>[-<lang>].json. Library indicators are reviewed in the product itself (Settings, Sector library).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildSheet, flattenText, mergeRecord, parseCsv, readSheet, statusOf, toCsv } from "./review-sheets/core.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const [cmd, kind, ...rest] = process.argv.slice(2);
const KINDS = ["translations", "dataset-kits", "form-kits"];
const usage = () => { console.error("Usage: review-sheets.mjs <export|import|status> <translations|dataset-kits|form-kits> [language] [sheet.csv]"); process.exit(2); };
if (!["export", "import", "status"].includes(cmd ?? "") || !KINDS.includes(kind ?? "")) usage();
const lang = kind === "translations" ? rest[0] ?? "fr" : null;

async function entriesFor() {
  if (kind === "translations") {
    const { MESSAGES } = await import("../apps/web/src/features/i18n/messages/index.ts");
    const table = MESSAGES[lang];
    if (!table) { console.error(`Unknown language "${lang}". Use one of: ${Object.keys(MESSAGES).join(", ")}`); process.exit(2); }
    return Object.keys(MESSAGES.en).map((key) => ({ key, text: MESSAGES.en[key], draft: table[key] ?? "" }));
  }
  const domain = await import("../packages/domain/dist/index.js");
  if (kind === "dataset-kits") return domain.KITS.flatMap((k) => flattenText(k).map((e) => ({ key: `${k.key}:${e.key}`, text: e.text, draft: "" })));
  return domain.FORM_KITS.flatMap((k) => flattenText({ name: k.name, description: k.description, source: k.source, notes: k.notes, suggestedIndicators: k.suggestedIndicators, form: k.build() }).map((e) => ({ key: `${k.id}:${e.key}`, text: e.text, draft: "" })));
}

const recordPath = join(root, "memorybank", "reviews", `${kind}${lang ? `-${lang}` : ""}.json`);
const loadRecord = () => (existsSync(recordPath) ? JSON.parse(readFileSync(recordPath, "utf8")) : { kind, ...(lang ? { lang } : {}), entries: {} });
const entries = await entriesFor();

if (cmd === "export") {
  process.stdout.write(toCsv(buildSheet(entries)));
  console.error(`${entries.length} entries.`);
} else if (cmd === "import") {
  const file = kind === "translations" ? rest[1] : rest[0];
  if (!file) usage();
  const read = readSheet(parseCsv(readFileSync(file, "utf8")), entries, new Date().toISOString().slice(0, 10));
  if (!read.ok) { for (const p of read.problems) console.error(`Row ${p.row}: ${p.message}`); console.error("Nothing was recorded. Fix the rows above and import again."); process.exit(1); }
  mkdirSync(dirname(recordPath), { recursive: true });
  writeFileSync(recordPath, `${JSON.stringify(mergeRecord(loadRecord(), read.signOffs), null, 2)}\n`);
  console.log(`Recorded ${read.signOffs.length} decisions in ${recordPath}.`);
} else {
  const s = statusOf(loadRecord(), entries);
  console.log(`Entries: ${s.total}. Signed off: ${s.signed}. Corrected by the reviewer (apply them): ${s.corrections}. Changed since signed (review again): ${s.stale}. Not looked at: ${s.pending}.`);
  for (const c of s.corrected.slice(0, 20)) console.log(`  correct ${c.key}: ${c.correction}`);
}
