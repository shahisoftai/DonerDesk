import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const BASE = join(process.cwd(), "content", "support");
const LANGS = ["fr", "es", "ar", "ur"];
const LANG_DIRS = new Set(LANGS);
const walk = (dir: string, prefix = ""): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? prefix === "" && LANG_DIRS.has(e.name)
        ? []
        : walk(join(dir, e.name), `${prefix}${e.name}/`)
      : e.name.endsWith(".md") && e.name !== "INDEX.md"
        ? [`${prefix}${e.name}`]
        : [],
  );
const english = walk(BASE);
const heads = (t: string) => t.split("\n").filter((l) => /^#{1,6}\s/.test(l)).length;
const fences = (t: string) => (t.match(/^```/gm) ?? []).length;
const links = (t: string) => (t.match(/\]\((\/[^)\s]*)\)/g) ?? []).sort().join("|");

for (const lang of LANGS) {
  test(`${lang}: every translated support article has an English original and the same shape`, () => {
    const dir = join(BASE, lang);
    if (!existsSync(dir)) return;
    for (const f of walk(dir)) {
      assert.ok(english.includes(f), `${lang}/${f} has no English original`);
      const en = readFileSync(join(BASE, f), "utf8");
      const tr = readFileSync(join(dir, f), "utf8");
      assert.equal(heads(tr), heads(en), `${lang}/${f}: headings differ`);
      assert.equal(fences(tr), fences(en), `${lang}/${f}: code blocks differ`);
      assert.equal(links(tr), links(en), `${lang}/${f}: in-app links differ`);
      assert.ok(tr.startsWith("# "), `${lang}/${f}: first line must be the title`);
    }
  });
}
