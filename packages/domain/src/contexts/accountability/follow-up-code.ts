/** A code an anonymous sender keeps to ask how their case is going. Only its hash is stored (by the adapter); this is the format. */
export const FOLLOW_UP_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I/L: easy to read aloud and copy by hand
const GROUP = 4;
const GROUPS = 3;

/** Builds a code from random numbers (each reduced to the alphabet). The caller supplies the randomness, so this stays pure. */
export function formatFollowUpCode(randomBytes: ReadonlyArray<number>): string {
  const need = GROUP * GROUPS;
  if (randomBytes.length < need) throw new RangeError(`need ${need} random numbers`);
  const chars = randomBytes.slice(0, need).map((b) => FOLLOW_UP_ALPHABET[Math.abs(Math.trunc(b)) % FOLLOW_UP_ALPHABET.length]);
  return Array.from({ length: GROUPS }, (_, i) => chars.slice(i * GROUP, (i + 1) * GROUP).join("")).join("-");
}

/** The code as typed by a person: upper case, spaces and dashes ignored, dashes put back. Null when it cannot be a code we issued. */
export function normaliseFollowUpCode(input: string): string | null {
  const s = input.toUpperCase().replace(/[\s-]/g, "");
  if (s.length !== GROUP * GROUPS) return null;
  if ([...s].some((ch) => !FOLLOW_UP_ALPHABET.includes(ch))) return null;
  return Array.from({ length: GROUPS }, (_, i) => s.slice(i * GROUP, (i + 1) * GROUP)).join("-");
}
