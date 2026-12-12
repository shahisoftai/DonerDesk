import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/** `tsc` cannot see a `const` used before it is defined inside a closure; this reads each Lists component and fails when a later `const` is used in an earlier line of the same function body. */
test("no Lists component uses a local constant before it is defined", () => {
  const dir = new URL("../../src/features/records/presentation/", import.meta.url).pathname;
  const files = ["EntryDetailView.tsx", "ListEntries.tsx", "ListBuilder.tsx", "SentenceRule.tsx", "StarterSets.tsx", "FromFileBuilder.tsx", "ListSettings.tsx"];
  const problems: string[] = [];
  for (const f of files) {
    const lines = readFileSync(dir + f, "utf8").split("\n");
    const defined = new Map<string, number>();
    lines.forEach((l, i) => { const m = /^  const (\w+) = /.exec(l); if (m && !defined.has(m[1]!)) defined.set(m[1]!, i); });
    lines.forEach((l, i) => {
      for (const [name, at] of defined) if (i < at && new RegExp(`(?<![\\w.])${name}(?![\\w:])`).test(l.replace(/"[^"]*"|`[^`]*`/g, "")) && /^  (const|let) /.test(l) && !l.startsWith(`  const ${name}`)) problems.push(`${f}:${i + 1} uses ${name} before line ${at + 1}`);
    });
  }
  assert.deepEqual(problems, []);
});
