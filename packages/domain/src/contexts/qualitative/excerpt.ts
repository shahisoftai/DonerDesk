import type { QualSource } from "./source.js";

/** A passage: its place in the source and the words exactly as they stand there. The quote is never edited. */
export interface Excerpt { sourceId: string; start: number; end: number; quote: string }
export type ExcerptResult = { ok: true; value: Excerpt } | { ok: false; message: string };
export const MAX_EXCERPT_CHARS = 1500;

export function makeExcerpt(source: Pick<QualSource, "id" | "text">, start: number, end: number): ExcerptResult {
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end > source.text.length || end <= start) return { ok: false, message: "Select some of the text to code." };
  if (end - start > MAX_EXCERPT_CHARS) return { ok: false, message: `Select a shorter passage (up to ${MAX_EXCERPT_CHARS} characters).` };
  return { ok: true, value: { sourceId: source.id, start, end, quote: source.text.slice(start, end) } };
}
/** An excerpt still says what the source says. A source whose text changed would break every quote, so editing it is refused once coded. */
export const excerptHolds = (source: Pick<QualSource, "text">, e: Excerpt): boolean => source.text.slice(e.start, e.end) === e.quote;

/** A suggested passage is accepted only when its words are in the source; whitespace may differ. Returns the real span, or null. */
export function groundQuote(source: Pick<QualSource, "text">, quote: string): { start: number; end: number } | null {
  const q = quote.trim();
  if (q.length < 8) return null;
  const exact = source.text.indexOf(q);
  if (exact >= 0) return { start: exact, end: exact + q.length };
  const words = q.split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const m = new RegExp(words.join("\\s+")).exec(source.text);
  return m ? { start: m.index, end: m.index + m[0].length } : null;
}
