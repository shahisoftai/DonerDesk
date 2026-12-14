import { asNumber, isRealDate } from "../answer-values.js";
import { fileAnswerOf, MAX_FILES_PER_QUESTION } from "../file-ids.js";
import { FILE_ID, type FormField } from "../form-model.js";
import { maskDefinitionProblems, maskProblem, maskSentence } from "./mask.js";
import { bad, ok, type FieldCtx, type FieldTypeDef } from "./contract.js";

const at = (f: FormField, ctx: FieldCtx): string => ctx.prefix + f.key;
const label = (f: FormField): string => f.label;

const NUMBER: FieldTypeDef = {
  asks: true, takesRange: true,
  checkDefinition: (f) => (f.unit !== undefined && (f.unit.trim() === "" || f.unit.length > 30) ? [`"${f.label}": the unit must be a few words (up to 30 characters).`] : []),
  validate(f, raw, ctx) {
    const n = asNumber(raw);
    if (n === null) return bad(at(f, ctx), `${label(f)} must be a number.`, "NUMBER", { label: f.label });
    if (f.min !== undefined && n < f.min) return bad(at(f, ctx), `${label(f)} cannot be below ${f.min}.`, "MIN", { label: f.label, min: f.min });
    if (f.max !== undefined && n > f.max) return bad(at(f, ctx), `${label(f)} cannot be above ${f.max}.`, "MAX", { label: f.label, max: f.max });
    return ok(n);
  },
};

const DATE: FieldTypeDef = {
  asks: true,
  validate(f, raw, ctx) {
    const t = String(raw).trim();
    return isRealDate(t) ? ok(t) : bad(at(f, ctx), `${label(f)} must be a real date written as YYYY-MM-DD.`, "DATE", { label: f.label });
  },
};

const YES_NO: FieldTypeDef = {
  asks: true,
  validate(f, raw, ctx) {
    const t = String(raw).trim().toLowerCase();
    if (raw === true || ["yes", "y", "true", "1"].includes(t)) return ok(true);
    if (raw === false || ["no", "n", "false", "0"].includes(t)) return ok(false);
    return bad(at(f, ctx), `${label(f)} should be Yes or No.`, "YES_NO", { label: f.label });
  },
};

const FILE: FieldTypeDef = {
  asks: true, files: "MANY",
  // One file is a plain id; several are a list (at most MAX_FILES_PER_QUESTION). A list of one is stored as the plain id.
  validate(f, raw, ctx) {
    const given = Array.isArray(raw) ? raw.map((x) => String(x).trim()) : [String(raw).trim()];
    if (given.length === 0 || !given.every((t) => FILE_ID.test(t))) return bad(at(f, ctx), `${label(f)}: attach a photo or document first.`, "FILE", { label: f.label });
    if (given.length > MAX_FILES_PER_QUESTION) return bad(at(f, ctx), `${label(f)}: attach at most ${MAX_FILES_PER_QUESTION} files.`, "FILE", { label: f.label });
    return ok(fileAnswerOf([...new Set(given)]));
  },
};

const SIGNATURE: FieldTypeDef = {
  asks: true, files: "ONE",
  validate(f, raw, ctx) {
    const t = String(raw).trim();
    return FILE_ID.test(t) ? ok(t) : bad(at(f, ctx), `${label(f)}: sign first.`, "FILE", { label: f.label });
  },
};

const text = (): FieldTypeDef => ({
  asks: true,
  validate(f, raw, ctx) {
    const t = String(raw).trim();
    const limit = f.maxLength ?? 2000;
    if (t.length > limit) return bad(at(f, ctx), `${label(f)} is longer than ${limit} characters.`, "TOO_LONG", { label: f.label, max: limit });
    if (f.mask && maskProblem(f.mask, t)) return bad(at(f, ctx), `${label(f)} must look like ${maskSentence(f.mask)}.`, "FORMAT", { label: f.label, shape: maskSentence(f.mask) });
    return ok(t);
  },
  checkDefinition: (f) => (f.mask ? maskDefinitionProblems(f.mask, f.label) : []),
});

/** A recorded clip: answered like a file question (the clip is uploaded first and the answer is its id), so a form checks it belongs to the form the same way. */
const AUDIO: FieldTypeDef = {
  asks: true, files: "MANY",
  validate(f, raw, ctx) {
    const given = Array.isArray(raw) ? raw.map((x) => String(x).trim()) : [String(raw).trim()];
    if (given.length === 0 || !given.every((t) => FILE_ID.test(t))) return bad(at(f, ctx), `${label(f)}: record a clip first.`, "FILE", { label: f.label });
    if (given.length > MAX_FILES_PER_QUESTION) return bad(at(f, ctx), `${label(f)}: attach at most ${MAX_FILES_PER_QUESTION} clips.`, "FILE", { label: f.label });
    return ok(fileAnswerOf([...new Set(given)]));
  },
};

export const SIMPLE_FIELD_TYPES = { NUMBER, DATE, YES_NO, FILE, AUDIO, SIGNATURE, TEXT: text(), PLACE: text() } as const;
