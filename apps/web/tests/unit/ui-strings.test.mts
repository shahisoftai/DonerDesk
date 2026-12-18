import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { uiStringsFr } from "../../src/features/i18n/ui-strings/fr.ts";
import { uiStringsEs } from "../../src/features/i18n/ui-strings/es.ts";
import { uiStringsAr } from "../../src/features/i18n/ui-strings/ar.ts";
import { uiStringsUr } from "../../src/features/i18n/ui-strings/ur.ts";
import { placeholdersOf } from "../../src/features/i18n/domain/translate.ts";

/** Every `<Tx s="…" />` in the code has its sentence in all four other languages, with the same {placeholders}. */
const LANGS = { fr: uiStringsFr, es: uiStringsEs, ar: uiStringsAr, ur: uiStringsUr } as const;

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? (n === "node_modules" ? [] : walk(p)) : p.endsWith(".tsx") ? [p] : [];
  });
}

function used(): Map<string, string> {
  const found = new Map<string, string>();
  for (const f of walk("src")) {
    const src = readFileSync(f, "utf8");
    if (!src.includes("<Tx ") || f.endsWith("components/i18n/Tx.tsx")) continue;
    for (const m of src.matchAll(/<Tx s=(?:"((?:[^"\\]|\\.)*)"|\{("(?:[^"\\]|\\.)*")\})/g)) {
      const text = m[1] !== undefined ? m[1] : (JSON.parse(m[2]!) as string);
      found.set(text, f);
    }
  }
  return found;
}

test("every screen sentence written with <Tx> is translated into French, Spanish, Arabic and Urdu", () => {
  const sentences = used();
  const missing: string[] = [];
  for (const [text, file] of sentences) for (const [lang, table] of Object.entries(LANGS)) if (!(text in table)) missing.push(`${lang}: ${text.slice(0, 70)} (${file})`);
  assert.deepEqual(missing.slice(0, 15), [], `${missing.length} missing translations`);
});

test("a translated screen sentence keeps the English sentence's {placeholders} and is never empty", () => {
  for (const [lang, table] of Object.entries(LANGS)) {
    for (const [en, tr] of Object.entries(table)) {
      assert.ok(tr.trim().length > 0, `${lang}: empty for "${en.slice(0, 60)}"`);
      assert.deepEqual(placeholdersOf(tr), placeholdersOf(en), `${lang}: placeholders differ for "${en.slice(0, 60)}"`);
    }
  }
});
