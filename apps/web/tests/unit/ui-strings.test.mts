import { test } from "node:test";
import assert from "node:assert/strict";
import { uiStringsFr } from "../../src/features/i18n/ui-strings/fr.ts";
import { uiStringsEs } from "../../src/features/i18n/ui-strings/es.ts";
import { uiStringsAr } from "../../src/features/i18n/ui-strings/ar.ts";
import { uiStringsUr } from "../../src/features/i18n/ui-strings/ur.ts";
import { placeholdersOf } from "../../src/features/i18n/domain/translate.ts";
// @ts-expect-error plain JS helper shared with scripts/ui-strings/pending.mjs
import { usedSentences } from "../../../../scripts/ui-strings/scan.mjs";

/** Every screen sentence in the code (<Tx s="…" /> and the text props of the shared components) has its sentence in all four other languages, with the same {placeholders}. */
const LANGS = { fr: uiStringsFr, es: uiStringsEs, ar: uiStringsAr, ur: uiStringsUr } as const;

test("every screen sentence is translated into French, Spanish, Arabic and Urdu", async () => {
  const sentences = (await usedSentences("src")) as Map<string, string>;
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
