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
import { usedSentences } from "./scan.mjs";
const pending = new Set();
for (const text of (await usedSentences(dir)).keys()) if (Object.values(tables).some((t) => !(text in t))) pending.add(text);
const list = [...pending];
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(list));
console.log("pending", list.length);
list.forEach((s, i) => { if (process.env.SHOW) console.log(`${i}|${s}`); });
