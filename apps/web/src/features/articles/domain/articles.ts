/**
 * The articles the public site publishes. One row per article; the body is a markdown file under `content/articles`.
 * A new article is a file and a row here (the test fails until both exist). Pure: no file reads, no clock.
 */
export type ArticleTopic = "data-quality" | "reporting" | "field-data" | "programme-management";

export const ARTICLE_TOPICS: Record<ArticleTopic, { label: string; blurb: string }> = {
  "data-quality": { label: "Data quality", blurb: "Numbers you can trace, check and defend." },
  reporting: { label: "Donor reporting", blurb: "Reports that match the records behind them." },
  "field-data": { label: "Field data", blurb: "Collecting data well, with or without a signal." },
  "programme-management": { label: "Programme management", blurb: "Plans, results and risks in one place." },
};

export interface ArticleMeta {
  /** The URL segment: /articles/<slug>. */
  slug: string;
  title: string;
  /** One or two sentences: the card text, the search snippet and the social preview. */
  description: string;
  topic: ArticleTopic;
  /** The day it was published, YYYY-MM-DD. */
  published: string;
  /** The day it was last changed in substance, YYYY-MM-DD; absent means the published day. */
  updated?: string;
  /** Markdown file under content/articles. */
  file: string;
  /** A picture under public/ with its own size and a plain description. */
  cover: { src: string; width: number; height: number; alt: string };
}

export const ARTICLES: readonly ArticleMeta[] = [
  {
    slug: "data-quality-in-meal",
    title: "Can You Prove Your Numbers? Data Quality in MEAL",
    description: "Why data quality is the part of MEAL donors scrutinise most, seven habits that keep it strong, and how DonorDesk supports them.",
    topic: "data-quality",
    published: "2026-11-30",
    file: "data-quality-in-meal.md",
    cover: {
      src: "/articles/data-quality-in-meal.png",
      width: 1080,
      height: 1350,
      alt: "Infographic: why data quality matters, seven habits to manage it, and how DonorDesk helps.",
    },
  },
  {
    slug: "how-to-write-a-logframe",
    title: "How to Write a Logframe: A Step-by-Step Guide for NGOs",
    description: "Eight steps from the problem to the assumptions, with a worked example, a results table and the mistakes that send a logframe back for revision.",
    topic: "programme-management",
    published: "2026-12-01",
    file: "how-to-write-a-logframe.md",
    cover: {
      src: "/articles/how-to-write-a-logframe.png",
      width: 1080,
      height: 1350,
      alt: "Cover: how to write a logframe, with five key steps from the problem to the assumptions.",
    },
  },
  {
    slug: "smart-indicators-examples",
    title: "SMART Indicators: Examples, a Checklist and Common Mistakes",
    description: "Weak and strong indicators side by side, the parts every indicator needs, how counts and rates differ, and a checklist to run before you submit.",
    topic: "data-quality",
    published: "2026-12-01",
    file: "smart-indicators-examples.md",
    cover: {
      src: "/articles/smart-indicators-examples.png",
      width: 1080,
      height: 1350,
      alt: "Cover: SMART indicators, weak and strong examples, with a five-point checklist.",
    },
  },
  {
    slug: "donor-reporting-structure",
    title: "How to Structure a Donor Report That Gets Approved the First Time",
    description: "Ten sections for a quarterly or annual narrative report, and the habits that stop a donor sending it back: one source for each number, and every gap explained.",
    topic: "reporting",
    published: "2026-12-01",
    file: "donor-reporting-structure.md",
    cover: {
      src: "/articles/donor-reporting-structure.png",
      width: 1080,
      height: 1350,
      alt: "Cover: how to structure a donor report, with five habits that stop a report coming back.",
    },
  },
  {
    slug: "offline-data-collection-checklist",
    title: "Offline Data Collection for NGOs: A Field Checklist",
    description: "What to do before, during and after a field visit with no signal: form design, testing, consent, sending once, review and protecting data on the phone.",
    topic: "field-data",
    published: "2026-12-01",
    file: "offline-data-collection-checklist.md",
    cover: {
      src: "/articles/offline-data-collection-checklist.png",
      width: 1080,
      height: 1350,
      alt: "Cover: offline data collection, a field checklist with five points for before, during and after a visit.",
    },
  },
];

/** Newest first; ties keep the registry's order. */
export function articlesNewestFirst(list: readonly ArticleMeta[] = ARTICLES): ArticleMeta[] {
  return [...list].sort((a, b) => (a.published < b.published ? 1 : a.published > b.published ? -1 : 0));
}

export function articleBySlug(slug: string, list: readonly ArticleMeta[] = ARTICLES): ArticleMeta | undefined {
  return list.find((a) => a.slug === slug);
}

/** A topic named in the address, or null for "all" (an unknown word is ignored, never an error). */
export function parseTopic(value: string | undefined | null): ArticleTopic | null {
  return value && Object.hasOwn(ARTICLE_TOPICS, value) ? (value as ArticleTopic) : null;
}

/** Topics that have at least one article, in the table's order. */
export function topicsInUse(list: readonly ArticleMeta[] = ARTICLES): ArticleTopic[] {
  const used = new Set(list.map((a) => a.topic));
  return (Object.keys(ARTICLE_TOPICS) as ArticleTopic[]).filter((t) => used.has(t));
}

/** Up to `limit` other articles: the same topic first, then the newest. */
export function relatedArticles(slug: string, limit = 3, list: readonly ArticleMeta[] = ARTICLES): ArticleMeta[] {
  const self = articleBySlug(slug, list);
  const others = articlesNewestFirst(list).filter((a) => a.slug !== slug);
  return [...others.filter((a) => a.topic === self?.topic), ...others.filter((a) => a.topic !== self?.topic)].slice(0, limit);
}

const WORDS_PER_MINUTE = 220;

export function readMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/** "30 November 2026": fixed English month names, so the server and the browser always agree. */
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export function formatPublished(day: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  if (!m) return day;
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1] ?? ""} ${m[1]}`;
}
