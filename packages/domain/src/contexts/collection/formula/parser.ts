import { tokenize, type Token } from "./lexer.js";
import { FUNCTION_DEFS } from "./functions.js";

/** The formula language, step 2: tokens into a tree, with the checks that need no answers (names of functions, how many arguments). */
export type Ast =
  | { t: "num"; v: number }
  | { t: "str"; v: string }
  | { t: "bool"; v: boolean }
  | { t: "ref"; path: string }
  | { t: "un"; op: "-" | "!"; a: Ast }
  | { t: "bin"; op: string; a: Ast; b: Ast }
  | { t: "call"; name: string; args: Ast[] }
  | { t: "lambda"; param: string; body: Ast };

export type Parsed = { ok: true; ast: Ast; /** The top-level questions the formula reads. */ refs: string[] } | { ok: false; reason: string };

const MAX_DEPTH = 30;
const BINARY: ReadonlyArray<ReadonlyArray<string>> = [["||"], ["&&"], ["==", "!="], ["<", "<=", ">", ">="], ["+", "-"], ["*", "/"]];

export function parseFormula(text: string): Parsed {
  const lexed = tokenize(text);
  if (typeof lexed === "string") return { ok: false, reason: lexed };
  const tokens: Token[] = lexed;
  if (tokens.length === 0) return { ok: false, reason: "The formula is empty." };
  let pos = 0;
  const refs = new Set<string>();
  const bound: string[] = [];
  const peek = (): Token | undefined => tokens[pos];
  const isOp = (v: string) => { const t = peek(); return t?.k === "op" && t.v === v; };
  const eat = (v: string): boolean => (isOp(v) ? (pos += 1, true) : false);
  let failure = "";
  const fail = (m: string): never => { failure = m; throw new Error(m); };

  function expr(level: number, depth: number): Ast {
    if (depth > MAX_DEPTH) fail("The formula is nested too deeply.");
    if (level >= BINARY.length) return unary(depth);
    let left = expr(level + 1, depth);
    for (;;) {
      const t = peek();
      if (t?.k !== "op" || !BINARY[level]!.includes(t.v)) return left;
      pos += 1;
      left = { t: "bin", op: t.v, a: left, b: expr(level + 1, depth) };
    }
  }
  function unary(depth: number): Ast {
    if (eat("-")) return { t: "un", op: "-", a: unary(depth + 1) };
    if (eat("!")) return { t: "un", op: "!", a: unary(depth + 1) };
    return primary(depth);
  }
  function primary(depth: number): Ast {
    const t = tokens[pos];
    if (!t) return fail("The formula ends too soon.");
    pos += 1;
    if (t.k === "num") return { t: "num", v: t.v };
    if (t.k === "str") return { t: "str", v: t.v };
    if (t.k === "op") {
      if (t.v === "(") { const inner = expr(0, depth + 1); if (!eat(")")) fail("A bracket is not closed."); return inner; }
      return fail(`Unexpected "${t.v}".`);
    }
    // A name: a literal, a call, or a reference.
    const lower = t.v.toLowerCase();
    if (!isOp("(")) {
      if (lower === "true") return { t: "bool", v: true };
      if (lower === "false") return { t: "bool", v: false };
      if (isOp("->")) { fail(`"${t.v} ->" can only be used inside MAP.`); }
      const root = t.v.split(".")[0]!;
      if (!bound.includes(root)) refs.add(root);
      return { t: "ref", path: t.v };
    }
    const name = t.v.toUpperCase();
    const def = FUNCTION_DEFS[name];
    if (!def) return fail(`"${t.v}" is not a function. Functions are ${Object.keys(FUNCTION_DEFS).join(", ")}.`);
    pos += 1; // (
    const args: Ast[] = [];
    if (!isOp(")")) {
      for (;;) {
        const next = tokens[pos];
        if (name === "MAP" && args.length === 1 && next?.k === "name" && tokens[pos + 1]?.k === "op" && (tokens[pos + 1] as { v: string }).v === "->") {
          pos += 2;
          bound.push(next.v);
          const body = expr(0, depth + 1);
          bound.pop();
          args.push({ t: "lambda", param: next.v, body });
        } else args.push(expr(0, depth + 1));
        if (eat(",")) continue;
        break;
      }
    }
    if (!eat(")")) fail(`The brackets of ${name} are not closed.`);
    if (args.length < def.min || args.length > def.max) fail(`${name} takes ${def.min === def.max ? def.min : `${def.min} to ${def.max === Infinity ? "any number of" : def.max}`} value${def.max === 1 ? "" : "s"}.`);
    return { t: "call", name, args };
  }

  try {
    const ast = expr(0, 0);
    if (pos < tokens.length) return { ok: false, reason: `Unexpected "${(tokens[pos] as { v: unknown }).v}".` };
    return { ok: true, ast, refs: [...refs] };
  } catch { return { ok: false, reason: failure || "The formula could not be read." }; }
}
