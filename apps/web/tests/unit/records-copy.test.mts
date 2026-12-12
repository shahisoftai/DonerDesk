import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { findBannedWords } from "@donordesk/domain/contexts/records/index.js";
import { en } from "../../src/features/i18n/messages/en.ts";

/** Phase 72: no storage word (key, schema, subform, join, record id…) may reach a screen. */
test("the English catalogue uses no storage words", () => {
  const found = Object.entries(en as Record<string, string>).flatMap(([k, v]) => findBannedWords(v).map((w) => `${k}: ${w}`));
  assert.deepEqual(found, []);
});

test("the Lists screens use no storage words in what they show", () => {
  const dir = new URL("../../src/features/records/", import.meta.url).pathname;
  const files = readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith(".tsx") || f.endsWith(".ts"));
  const found: string[] = [];
  for (const f of files) {
    const text = readFileSync(join(dir, f), "utf8").split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*\*|import )/.test(l));
    // Only what a person reads: JSX text and string literals, not code identifiers.
    for (const line of text) for (const m of line.matchAll(/>([^<>{}]+)<|"([^"]{3,})"|`([^`]{3,})`/g)) {
      const words = (m[1] ?? m[2] ?? m[3] ?? "").replace(/\$\{[^}]*\}/g, "");
      // A sentence a person reads has spaces and only words and punctuation; header names, code and class names do not.
      if (!/^[A-Za-z][A-Za-z ,.'!?:;()\u2026-]*$/.test(words.trim()) || !words.includes(" ")) continue;
      for (const w of findBannedWords(words)) found.push(`${f}: ${w} in "${words.trim()}"`);
    }
  }
  assert.deepEqual(found, []);
});
