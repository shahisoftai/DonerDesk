import type { Code } from "./codebook.js";
import { makeExcerpt, type Excerpt } from "./excerpt.js";
import type { QualSource } from "./source.js";

export interface CodeSuggestion { codeId: string; excerpt: Excerpt; /** Why this was suggested, in the person's words. */ reason: string }

/**
 * A keyword matches a whole word, with the common endings s, es, ed and ing (walk, walks, walked, walking), never the start of a longer word: "fee" does not find
 * "feed" or "feeling". A person still decides what a passage means.
 */
export function keywordPattern(keyword: string): RegExp {
  const k = keyword.trim().toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![\\p{L}\\p{N}])${k}(?:s|es|ed|ing)?(?![\\p{L}\\p{N}])`, "u");
}

/** A suggestion a person has said is not right, kept so it does not come back. Identified by the code and the exact passage. */
export interface Dismissal { codeId: string; start: number; end: number }
export const isDismissed = (s: { codeId: string; excerpt: { start: number; end: number } }, dismissed: ReadonlyArray<Dismissal>): boolean =>
  dismissed.some((d) => d.codeId === s.codeId && d.start === s.excerpt.start && d.end === s.excerpt.end);

/** Plain keyword matching, sentence by sentence. It suggests, a person accepts or dismisses; nothing is coded by it. */
export function suggestCodes(source: Pick<QualSource, "id" | "text">, codes: ReadonlyArray<Code>): CodeSuggestion[] {
  const out: CodeSuggestion[] = [];
  const sentence = /[^.!?\n]+[.!?]?/g;
  for (const m of source.text.matchAll(sentence)) {
    const start = m.index ?? 0;
    const raw = m[0];
    const lead = raw.length - raw.trimStart().length;
    const text = raw.trim();
    if (text.length < 8) continue;
    const lower = text.toLowerCase();
    for (const c of codes) {
      const hit = c.keywords.find((k) => k.trim() && keywordPattern(k).test(lower));
      if (!hit) continue;
      const ex = makeExcerpt(source, start + lead, start + lead + text.length);
      if (ex.ok) out.push({ codeId: c.id, excerpt: ex.value, reason: `The passage mentions "${hit}".` });
    }
  }
  return out;
}
