// Finds every screen sentence written in the code: <Tx s="…" /> and the string props of the components that translate them (receivers.ts).
// Used by pending.mjs and by the unit test. Run through `node --experimental-strip-types` (it imports receivers.ts).
import ts from "typescript";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (e.name === "node_modules" ? [] : walk(path.join(d, e.name))) : e.name.endsWith(".tsx") ? [path.join(d, e.name)] : []);

export async function usedSentences(srcDir) {
  const { TRANSLATED_PROPS } = await import(pathToFileURL(path.join(srcDir, "features/i18n/ui-strings/receivers.ts")).href);
  const found = new Map();
  for (const f of walk(srcDir)) {
    if (f.endsWith("components/i18n/Tx.tsx") || f.endsWith("components/i18n/tx-node.tsx")) continue;
    // Public pages (legal, marketing, support, sign-in frames) stay English: their text is not routed through the screen catalogue.
    if (/(^|\/)src\/app\/(?!\(portal\))/.test(f) || /(^|\/)src\/components\/(legal|site|landing|support)\//.test(f)) continue;
    const src = fs.readFileSync(f, "utf8");
    const sf = ts.createSourceFile(f, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    (function visit(n) {
      if (ts.isJsxAttribute(n) && n.initializer) {
        const el = n.parent.parent; const tag = el.tagName?.getText(sf); const name = n.name.getText(sf);
        const lit = ts.isStringLiteral(n.initializer) ? n.initializer.text : (ts.isJsxExpression(n.initializer) && n.initializer.expression && (ts.isStringLiteral(n.initializer.expression) || ts.isNoSubstitutionTemplateLiteral(n.initializer.expression)) ? n.initializer.expression.text : null);
        if (lit !== null && ((tag === "Tx" && name === "s") || (TRANSLATED_PROPS[tag] ?? []).includes(name)) && /\p{L}/u.test(lit)) found.set(lit, f);
      }
      ts.forEachChild(n, visit);
    })(sf);
  }
  return found;
}
