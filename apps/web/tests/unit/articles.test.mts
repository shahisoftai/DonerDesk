import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import {
  ARTICLES, ARTICLE_TOPICS, articlesNewestFirst, formatPublished, parseTopic, readMinutes, relatedArticles, topicsInUse, type ArticleMeta,
} from "../../src/features/articles/domain/articles.ts";
import { isAnalyticsRoute } from "../../src/features/analytics/domain/analytics-routes.ts";

const root = join(import.meta.dirname, "..", "..");

test("every article has a unique slug, a real topic, a body file and a cover picture", () => {
  assert.equal(new Set(ARTICLES.map((a) => a.slug)).size, ARTICLES.length);
  for (const a of ARTICLES) {
    assert.match(a.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(Object.hasOwn(ARTICLE_TOPICS, a.topic), a.slug);
    assert.match(a.published, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(a.description.length >= 40 && a.description.length <= 200, `${a.slug} description length`);
    assert.ok(existsSync(join(root, "content", "articles", a.file)), `${a.slug} body file`);
    assert.ok(existsSync(join(root, "public", a.cover.src.replace(/^\//, ""))), `${a.slug} cover`);
    assert.ok(a.cover.alt.length > 10, `${a.slug} cover needs a description`);
  }
});

test("articles are public pages the analytics allow-list knows, and newest comes first", () => {
  assert.equal(isAnalyticsRoute("/articles"), true);
  assert.equal(isAnalyticsRoute("/articles/data-quality-in-meal"), true);
  const mk = (slug: string, published: string, topic: ArticleMeta["topic"]): ArticleMeta => ({ ...ARTICLES[0]!, slug, published, topic });
  const list = [mk("a", "2026-01-01", "reporting"), mk("b", "2026-03-01", "data-quality"), mk("c", "2026-02-01", "data-quality")];
  assert.deepEqual(articlesNewestFirst(list).map((a) => a.slug), ["b", "c", "a"]);
  assert.deepEqual(relatedArticles("b", 2, list).map((a) => a.slug), ["c", "a"], "same topic first");
  assert.deepEqual(topicsInUse(list), ["data-quality", "reporting"]);
});

test("small helpers read as they should", () => {
  assert.equal(parseTopic("data-quality"), "data-quality");
  assert.equal(parseTopic("nope"), null);
  assert.equal(parseTopic("toString"), null);
  assert.equal(parseTopic(undefined), null);
  assert.equal(formatPublished("2026-11-30"), "30 November 2026");
  assert.equal(readMinutes("word ".repeat(440)), 2);
  assert.equal(readMinutes(""), 1);
});
