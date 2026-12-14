import { maskDefinitionProblems, maskProblem, maskSentence } from "./mask.js";
import { checkGps, gpsSentence } from "../gps-accuracy.js";
import { bad, ok, type FieldCtx, type FieldTypeDef } from "./contract.js";
import type { FormField } from "../form-model.js";

const at = (f: FormField, ctx: FieldCtx): string => ctx.prefix + f.key;

/** A position. Accuracy is kept as read; a limit on the question refuses a fix that is less exact (see `gps-accuracy.ts`). */
const GPS: FieldTypeDef = {
  asks: true,
  validate(f, raw, ctx) {
    const verdict = checkGps(raw, { maxAccuracyM: f.maxAccuracyM, allowTyped: f.allowTyped });
    if (verdict.ok) return ok(verdict.value);
    return bad(at(f, ctx), gpsSentence(f.label, verdict, f.maxAccuracyM), verdict.reason === "SHAPE" ? "GPS" : "ACCURACY", { label: f.label, ...(f.maxAccuracyM !== undefined ? { max: f.maxAccuracyM } : {}) });
  },
  checkDefinition(f) {
    const out: string[] = [];
    if (f.maxAccuracyM !== undefined && (!Number.isFinite(f.maxAccuracyM) || f.maxAccuracyM <= 0 || f.maxAccuracyM > 10_000)) out.push(`"${f.label}": the accuracy limit must be between 1 and 10,000 metres.`);
    if (f.allowTyped && f.maxAccuracyM === undefined) out.push(`"${f.label}": "accept a typed position" only matters when an accuracy limit is set.`);
    return out;
  },
};

/** A scanned or typed code (barcode, QR). The camera is a convenience; the answer is text and is checked like any text. */
const BARCODE: FieldTypeDef = {
  asks: true,
  validate(f, raw, ctx) {
    const t = String(raw).trim();
    const limit = f.maxLength ?? 500;
    if (t.length > limit) return bad(at(f, ctx), `${f.label} is longer than ${limit} characters.`, "TOO_LONG", { label: f.label, max: limit });
    if (f.mask && maskProblem(f.mask, t)) return bad(at(f, ctx), `${f.label} must look like ${maskSentence(f.mask)}.`, "FORMAT", { label: f.label, shape: maskSentence(f.mask) });
    return ok(t);
  },
  checkDefinition: (f) => (f.mask ? maskDefinitionProblems(f.mask, f.label) : []),
};

export const CAPTURE_FIELD_TYPES = { GPS, BARCODE } as const;
