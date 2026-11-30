import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readMinutes, type ArticleMeta } from "../domain/articles";

/** Articles ship inside the app (apps/web/content/articles), resolved from the server's working directory. */
const BASE = process.env.ARTICLES_CONTENT_DIR ?? join(process.cwd(), "content", "articles");

export interface LoadedArticle {
  /** The markdown without its own first heading: the page draws the title. */
  body: string;
  minutes: number;
}

export function loadArticleBody(meta: ArticleMeta): LoadedArticle | null {
  try {
    const raw = readFileSync(join(BASE, meta.file), "utf-8");
    const title = raw.split("\n").find((l) => l.startsWith("# "));
    const body = (title ? raw.replace(title, "") : raw).replace(/^\s+/, "");
    return { body, minutes: readMinutes(body) };
  } catch {
    return null;
  }
}

export function minutesFor(meta: ArticleMeta): number {
  return loadArticleBody(meta)?.minutes ?? 1;
}
