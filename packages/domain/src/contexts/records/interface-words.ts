/**
 * Words that describe our storage, not the person's work. None may reach a screen (Phase 72 rule: an M&E officer is never made into a
 * database engineer). The web copy lint scans every catalogue value with `findBannedWords`.
 */
export const BANNED_INTERFACE_WORDS: readonly string[] = [
  "foreign key", "primary key", "record id", "subform", "schema", "join", "null", "cascade", "cuid", "payload", "json", "reference field",
];

/** The banned words a sentence uses, matched as whole words or phrases, case-insensitively. */
export function findBannedWords(sentence: string): string[] {
  const lower = sentence.toLowerCase();
  return BANNED_INTERFACE_WORDS.filter((w) => new RegExp(`(^|[^a-z])${w.replace(/ /g, "\\s+")}([^a-z]|$)`).test(lower));
}
