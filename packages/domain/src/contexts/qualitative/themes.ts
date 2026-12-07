import type { Code } from "./codebook.js";
import type { Excerpt } from "./excerpt.js";

/** A code applied to a passage, by whom. A suggestion becomes a coding only when a person accepts it. */
export interface Coding { id: string; codeId: string; excerpt: Excerpt; by: "PERSON" | "ACCEPTED_SUGGESTION" }
export interface Theme { codeId: string; name: string; passages: number; sources: number; /** Few sources mean few voices; the screen says so. */ singleSource: boolean; quotes: Array<{ sourceId: string; quote: string }> }

/** What a code stands for in the data: how many passages, from how many sources, and the words themselves. No score, no sentiment. */
export function themeSummary(codes: ReadonlyArray<Code>, codings: ReadonlyArray<Coding>, quotesPerTheme = 5): Theme[] {
  const nameOf = new Map(codes.map((c) => [c.id, c.name]));
  const by = new Map<string, Coding[]>();
  for (const c of codings) if (nameOf.has(c.codeId)) by.set(c.codeId, [...(by.get(c.codeId) ?? []), c]);
  return [...by.entries()].map(([codeId, cs]) => {
    const sources = new Set(cs.map((c) => c.excerpt.sourceId));
    return { codeId, name: nameOf.get(codeId)!, passages: cs.length, sources: sources.size, singleSource: sources.size === 1, quotes: cs.slice(0, quotesPerTheme).map((c) => ({ sourceId: c.excerpt.sourceId, quote: c.excerpt.quote })) };
  }).sort((a, b) => b.passages - a.passages || a.name.localeCompare(b.name));
}
