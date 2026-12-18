#!/usr/bin/env node
// Adds translated screen sentences to apps/web/src/features/i18n/ui-strings/<lang>.ts.
//   node scripts/ui-strings/merge.mjs <lang> <strings.json> <translations.txt>
// strings.json is the list the wrapper wrote (OUT=…); translations.txt has one "N|translation" line per string, N = its position in the list.
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import path from "node:path";
const [lang, listFile, trFile] = process.argv.slice(2);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const file = path.join(root, `apps/web/src/features/i18n/ui-strings/${lang}.ts`);
const L = lang[0].toUpperCase() + lang.slice(1);
const existing = (await import(pathToFileURL(file).href))[`uiStrings${L}`];
const list = JSON.parse(fs.readFileSync(listFile, "utf8"));
const tr = {};
for (const line of fs.readFileSync(trFile, "utf8").split("\n")) { if (!line.trim()) continue; const i = line.indexOf("|"); tr[+line.slice(0, i)] = line.slice(i + 1).replace(/\\n/g, "\n"); }
const ph = (s) => (s.match(/\{[a-zA-Z0-9_]+\}/g) || []).sort().join();
let bad = 0, added = 0; const merged = { ...existing };
list.forEach((en, i) => {
  const u = tr[i];
  if (u === undefined || !u.trim()) { console.log("MISSING", i, en.slice(0, 60)); bad++; return; }
  if (ph(u) !== ph(en)) { console.log("PLACEHOLDERS", i, en, "=>", u); bad++; return; }
  if (!(en in merged)) added++;
  merged[en] = u;
});
const body = Object.entries(merged).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join("\n");
fs.writeFileSync(file, `/** ${lang}: the screen sentences written in English in the code (\`<Tx s="…" />\`), keyed by that English sentence. Written by scripts/ui-strings/merge.mjs. */\nexport const uiStrings${L}: Record<string, string> = {\n${body}\n};\n`);
console.log(lang, "added", added, "total", Object.keys(merged).length, "bad", bad);
