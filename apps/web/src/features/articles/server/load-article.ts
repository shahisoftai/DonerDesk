import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { readMinutes, type ArticleMeta } from "../domain/articles";

/** Articles ship inside the app (apps/web/content/articles), resolved from the server's working directory. */
const BASE = process.env.ARTICLES_CONTENT_DIR ?? join(process.cwd(), "content", "articles");

export interface LoadedArticle {
  /** The markdown without its own first heading: the page draws the title. */
  body: string;
  minutes: number;
}

/** A translated article lives beside the English one: content/articles/<locale>/<file>. English is the fallback. */
export function loadArticleBody(meta: ArticleMeta, locale = "en"): LoadedArticle | null {
  try {
    const translated = locale !== "en" && /^[a-z]{2}$/.test(locale) && existsSync(join(BASE, locale, meta.file));
    const raw = readFileSync(join(BASE, translated ? locale : "", meta.file), "utf-8");
    const title = raw.split("\n").find((l) => l.startsWith("# "));
    const body = (title ? raw.replace(title, "") : raw).replace(/^\s+/, "");
    return { body, minutes: readMinutes(body) };
  } catch {
    return null;
  }
}

export function minutesFor(meta: ArticleMeta, locale = "en"): number {
  return loadArticleBody(meta, locale)?.minutes ?? 1;
}
