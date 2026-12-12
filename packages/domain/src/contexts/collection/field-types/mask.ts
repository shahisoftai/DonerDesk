/**
 * A text format ("input mask"): `0` is a digit, `L` a letter, `A` a letter or a digit, `\x` the character x itself, anything else is written
 * as it is. "1-00000000" is a registration number; "LLL" are initials. Pure; checked on every path an answer arrives by.
 */
const KINDS: Readonly<Record<string, { test: RegExp; word: string }>> = {
  "0": { test: /^[0-9]$/, word: "a digit" },
  L: { test: /^\p{L}$/u, word: "a letter" },
  A: { test: /^[\p{L}0-9]$/u, word: "a letter or digit" },
};

type Slot = { literal: string } | { kind: keyof typeof KINDS };

function slots(mask: string): Slot[] {
  const out: Slot[] = [];
  for (let i = 0; i < mask.length; i += 1) {
    const c = mask[i]!;
    if (c === "\\" && i + 1 < mask.length) { out.push({ literal: mask[i + 1]! }); i += 1; }
    else if (c in KINDS) out.push({ kind: c });
    else out.push({ literal: c });
  }
  return out;
}

/** True when the answer does not fit the mask. */
export function maskProblem(mask: string, answer: string): boolean {
  const s = slots(mask);
  const chars = [...answer];
  if (chars.length !== s.length) return true;
  return s.some((slot, i) => ("literal" in slot ? chars[i] !== slot.literal : !KINDS[slot.kind]!.test.test(chars[i]!)));
}

/** The shape in words and an example, for the sentence a person reads: "1-00000000 (a digit stands for 0)". */
export function maskSentence(mask: string): string {
  const shown = slots(mask).map((slot) => ("literal" in slot ? slot.literal : slot.kind)).join("");
  const used = [...new Set(slots(mask).flatMap((slot) => ("kind" in slot ? [slot.kind] : [])))];
  return used.length ? `${shown} (${used.map((k) => `${k} is ${KINDS[k]!.word}`).join(", ")})` : shown;
}

export function maskDefinitionProblems(mask: string, label: string): string[] {
  if (mask.trim() === "") return [`"${label}": the format is empty.`];
  if (mask.length > 60) return [`"${label}": the format is too long.`];
  if (/\\$/.test(mask)) return [`"${label}": the format ends with a lone backslash.`];
  return [];
}
