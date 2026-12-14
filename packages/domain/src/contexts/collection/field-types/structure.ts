import { evaluateFormFormula, parseFormFormula, roundTo } from "../calc-expression.js";
import { evaluateAnswerFormula, parseAnswerFormula } from "../formula/index.js";
import { ok, type FieldTypeDef } from "./contract.js";

/** A heading and a block of read-only text take no answer: the engine only uses them to group and explain the questions. */
const SECTION: FieldTypeDef = { asks: false, validate: () => ok(undefined) };
const NOTE: FieldTypeDef = { asks: false, validate: () => ok(undefined) };

const CALCULATED: FieldTypeDef = {
  asks: true,
  computed: true,
  validate(f, _raw, ctx) {
    const parsed = parseFormFormula(f.formula ?? "");
    if (!parsed.ok) {
      // Beyond plain arithmetic (IF, text and day functions, lists): the formula language. Only a figure is kept; anything else is missing.
      const wide = parseAnswerFormula(f.formula ?? "");
      if (!wide.ok) return ok(undefined);
      const v = evaluateAnswerFormula(wide.ast, { read: ctx.read });
      return ok(typeof v === "number" ? roundTo(v, f.decimals ?? 2) : undefined);
    }
    const n = evaluateFormFormula(parsed.expr, ctx.read);
    // A missing term gives no answer (never 0).
    return ok(n === null ? undefined : roundTo(n, f.decimals ?? 2));
  },
  checkDefinition(f, ctx) {
    const parsed = parseFormFormula(f.formula ?? "");
    if (!parsed.ok) {
      const wide = parseAnswerFormula(f.formula ?? "");
      if (!wide.ok) return [parsed.reason.length > 0 && !/not part|empty/.test(wide.reason) ? wide.reason : parsed.reason];
      const missing = wide.refs.map((r) => r.split(".")[0]!).find((root) => !ctx.earlier.has(root));
      return missing ? [`The formula names "${missing}", which must be an earlier field of the form.`] : [];
    }
    const unknown = parsed.refs.map((r) => r.split(".")[0]!).find((root) => !ctx.earlier.has(root));
    return unknown ? [`The formula names "${unknown}", which must be an earlier field of the form.`] : [];
  },
};

export const STRUCTURE_FIELD_TYPES = { SECTION, NOTE, CALCULATED } as const;
