/**
 * The formula language, step 1 (Phase 74.6): text into tokens. A formula is at most 1,024 characters. Names may be paths into a repeating
 * group or a table (`wards.*.beds`). Pure; nothing here evaluates anything.
 */
export const MAX_FORMULA_CHARS = 1024;

export type Token =
  | { k: "num"; v: number }
  | { k: "str"; v: string }
  | { k: "name"; v: string }
  | { k: "op"; v: string };

const TWO = ["==", "!=", "<=", ">=", "&&", "||", "->"];
const ONE = "+-*/<>!(),";

export function tokenize(text: string): Token[] | string {
  if (text.length > MAX_FORMULA_CHARS) return `A formula can be at most ${MAX_FORMULA_CHARS} characters.`;
  const out: Token[] = [];
  let i = 0;
  while (i < text.length) {
    const c = text[i]!;
    if (/\s/.test(c)) { i += 1; continue; }
    if (/\d/.test(c) || (c === "." && /\d/.test(text[i + 1] ?? ""))) {
      const m = /^\d*\.?\d+/.exec(text.slice(i))!;
      out.push({ k: "num", v: Number(m[0]) });
      i += m[0].length;
      continue;
    }
    if (c === '"') {
      let s = "";
      i += 1;
      while (i < text.length && text[i] !== '"') { if (text[i] === "\\" && i + 1 < text.length) { s += text[i + 1]; i += 2; } else { s += text[i]; i += 1; } }
      if (text[i] !== '"') return "A piece of text is not closed: add the closing quote.";
      i += 1;
      out.push({ k: "str", v: s });
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      const m = /^[A-Za-z_][A-Za-z0-9_]*(?:\.(?:\*|[A-Za-z_][A-Za-z0-9_]*))*/.exec(text.slice(i))!;
      out.push({ k: "name", v: m[0] });
      i += m[0].length;
      continue;
    }
    const two = text.slice(i, i + 2);
    if (TWO.includes(two)) { out.push({ k: "op", v: two }); i += 2; continue; }
    if (ONE.includes(c)) { out.push({ k: "op", v: c }); i += 1; continue; }
    return `"${c}" is not part of the formula language.`;
  }
  return out;
}
