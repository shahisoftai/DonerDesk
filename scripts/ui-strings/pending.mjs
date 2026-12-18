#!/usr/bin/env node
// Run with: node --experimental-strip-types scripts/ui-strings/pending.mjs
// Lists the <Tx> sentences in apps/web/src that still lack a translation in any language, as a JSON array (OUT=file) and prints how many.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const dir = path.join(root, "apps/web/src");
const tables = {};
for (const l of ["fr", "es", "ar", "ur"]) tables[l] = (await import(pathToFileURL(path.join(dir, `features/i18n/ui-strings/${l}.ts`)).href))[`uiStrings${l[0].toUpperCase()}${l.slice(1)}`];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (e.name === "node_modules" ? [] : walk(path.join(d, e.name))) : e.name.endsWith(".tsx") ? [path.join(d, e.name)] : []);
const pending = new Set();
for (const f of walk(dir)) {
  if (f.endsWith("components/i18n/Tx.tsx")) continue;
  const src = fs.readFileSync(f, "utf8"); if (!src.includes("<Tx ")) continue;
  for (const m of src.matchAll(/<Tx s=(?:"((?:[^"\\]|\\.)*)"|\{("(?:[^"\\]|\\.)*")\})/g)) {
    const text = m[1] !== undefined ? m[1] : JSON.parse(m[2]);
    if (Object.values(tables).some((t) => !(text in t))) pending.add(text);
  }
}
const list = [...pending];
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(list));
console.log("pending", list.length);
list.forEach((s, i) => { if (process.env.SHOW) console.log(`${i}|${s}`); });
