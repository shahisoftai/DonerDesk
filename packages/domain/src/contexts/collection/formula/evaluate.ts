import type { Ast } from "./parser.js";
import { FUNCTION_DEFS } from "./functions.js";
import { date, flat, fromAnswer, isList, num, str, type V } from "./value.js";

/** What a formula reads: the answers a path names (the same reader the calculated questions use). */
export interface FormulaEnv { read(path: string): unknown[] }

const MAX_STEPS = 20_000;
const MAX_LIST = 5_000;
const MAX_TEXT = 2_000;

/** Works a formula out. A missing input gives a missing answer (`null`), never 0; an answer that would be too large to be sensible is missing too. */
export function evaluateFormula(ast: Ast, env: FormulaEnv): V {
  let steps = 0;
  const scope = new Map<string, V>();
  const tick = (): void => { steps += 1; if (steps > MAX_STEPS) throw new RangeError("budget"); };

  const lookup = (path: string): V => {
    const root = path.split(".")[0]!;
    // A loop variable is one value, not a table: a dotted path through it reads nothing.
    if (scope.has(root)) return path === root ? scope.get(root)! : null;
    const raw = env.read(path);
    if (raw.length > MAX_LIST) throw new RangeError("budget");
    return path.includes("*") || raw.length !== 1 ? raw.map(fromAnswer) : fromAnswer(raw[0]);
  };

  const compare = (op: string, a: V, b: V): V => {
    if (isList(a) || isList(b) || a === null || b === null) return null;
    const x = num(a), y = num(b);
    if (x !== null && y !== null) return op === "==" ? x === y : op === "!=" ? x !== y : op === "<" ? x < y : op === "<=" ? x <= y : op === ">" ? x > y : x >= y;
    const s = String(a).trim().toLowerCase(), t = String(b).trim().toLowerCase();
    if (op === "==") return s === t;
    if (op === "!=") return s !== t;
    return op === "<" ? s < t : op === "<=" ? s <= t : op === ">" ? s > t : s >= t;
  };

  const arithmetic = (op: string, a: V, b: V): V => {
    const x = num(a), y = num(b);
    if (x === null || y === null) return null;
    const r = op === "+" ? x + y : op === "-" ? x - y : op === "*" ? x * y : y === 0 ? null : x / y;
    return r !== null && Number.isFinite(r) ? r : null;
  };

  /** Lazy functions: they choose which arguments are worked out. */
  const SPECIAL: Readonly<Record<string, (args: Ast[]) => V>> = {
    IF: (args) => { const c = go(args[0]!); if (typeof c !== "boolean") return null; return c ? go(args[1]!) : args[2] ? go(args[2]) : null; },
    COALESCE: (args) => { for (const a of args) { const v = go(a); if (v !== null && !(typeof v === "string" && v.trim() === "") && !(isList(v) && flat(v).every((x) => x === null))) return v; } return null; },
    MAP: (args) => {
      const list = go(args[0]!);
      const lam = args[1]!;
      if (lam.t !== "lambda" || !isList(list)) return null;
      const out: V[] = [];
      for (const item of list.slice(0, MAX_LIST)) { scope.set(lam.param, item); out.push(go(lam.body)); }
      scope.delete(lam.param);
      return out;
    },
  };

  function go(n: Ast): V {
    tick();
    switch (n.t) {
      case "num": return n.v;
      case "str": return n.v;
      case "bool": return n.v;
      case "ref": return lookup(n.path);
      case "lambda": return null;
      case "un": { const a = go(n.a); if (n.op === "!") return typeof a === "boolean" ? !a : null; const x = num(a); return x === null ? null : -x; }
      case "bin": {
        if (n.op === "&&" || n.op === "||") {
          const a = go(n.a); if (n.op === "&&" ? a === false : a === true) return a;
          const b = go(n.b);
          if (n.op === "&&") return b === false ? false : a === null || b === null ? null : a === true && b === true;
          return b === true ? true : a === null || b === null ? null : false;
        }
        const a = go(n.a), b = go(n.b);
        return ["+", "-", "*", "/"].includes(n.op) ? arithmetic(n.op, a, b) : compare(n.op, a, b);
      }
      case "call": {
        const special = SPECIAL[n.name];
        if (special) return special(n.args);
        const out = FUNCTION_DEFS[n.name]!.run!(n.args.map(go));
        return typeof out === "string" && out.length > MAX_TEXT ? null : out;
      }
    }
  }

  try { return go(ast); } catch (e) { if (e instanceof RangeError) return null; throw e; }
}

/** A condition: only a real TRUE counts. Anything missing or unknown is neither true nor false here; the caller says what unknown means. */
export const asTruth = (v: V): boolean | null => (typeof v === "boolean" ? v : null);
export const asDay = date;
export const asText = str;
