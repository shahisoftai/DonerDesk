import type { Messages } from "./translate";

/**
 * Translating what is already on the page. Screen text that comes from a label table, a status word, an `aria-label` or a sentence
 * with a number in it is not written through `<Tx>`; this reads the page's own text and replaces any that is an English sentence the
 * catalogue knows. Pure (no DOM): the observer that calls it lives in `presentation/DomTranslator.tsx`.
 */

const squash = (s: string) => s.replace(/\s+/g, " ").trim();

export interface DomDictionary {
  exact: Map<string, string>;
  templates: { re: RegExp; names: string[]; to: string }[];
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Keys that are English sentences (with spaces or capital letters and no dot-path shape) become exact or template matches. */
export function buildDomDictionary(messages: Messages, english: Messages): DomDictionary {
  const exact = new Map<string, string>();
  const templates: DomDictionary["templates"] = [];
  for (const [key, to] of Object.entries(messages)) {
    if (typeof to !== "string" || !to || to === key) continue;
    if (!/[A-Za-z]{2}/.test(key) || /^[a-z0-9_]+(\.[a-zA-Z0-9_]+)+$/.test(key)) continue; // a message id, not a sentence
    if (english[key] !== undefined && english[key] !== key) continue; // an id whose English is its own text elsewhere
    const k = squash(key);
    if (!k.includes("{")) { exact.set(k, to); continue; }
    const names: string[] = [];
    const src = k.split(/(\{[A-Za-z0-9_]+\})/).map((part) => {
      const m = /^\{([A-Za-z0-9_]+)\}$/.exec(part);
      // A placeholder stands for a number, a name or a short phrase, never a whole sentence: text a person wrote must not match.
      if (m) { names.push(m[1]!); return "([^\\s]+(?: [^\\s]+)?)"; }
      return escapeRe(part);
    }).join("");
    // Enough fixed words that the sentence is ours: "{a} in {b}" would otherwise swallow anything with an "in" in it.
    const fixed = k.replace(/\{[A-Za-z0-9_]+\}/g, "").replace(/[^\p{L}]/gu, "");
    if (names.length && fixed.length >= 8) templates.push({ re: new RegExp(`^${src}$`), names, to });
  }
  // Longer templates first so the most specific sentence wins.
  templates.sort((a, b) => b.re.source.length - a.re.source.length);
  return { exact, templates };
}

/** The translation of one piece of page text, or null when it is not a sentence the catalogue knows. */
export function translateText(dict: DomDictionary, text: string): string | null {
  const k = squash(text);
  if (k.length < 2 || !/[A-Za-z]{2}/.test(k)) return null;
  const hit = dict.exact.get(k);
  if (hit !== undefined) return hit;
  for (const t of dict.templates) {
    const m = t.re.exec(k);
    if (!m) continue;
    return t.to.replace(/\{([A-Za-z0-9_]+)\}/g, (_x, n: string) => {
      const i = t.names.indexOf(n);
      return i >= 0 ? (m[i + 1] ?? "") : "";
    });
  }
  return null;
}
