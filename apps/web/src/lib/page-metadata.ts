import type { Metadata } from "next";

export const SITE_URL = "https://donordesk.online";
export const SITE_NAME = "DonorDesk";

export const SITE_TITLE_SUFFIX = " · DonorDesk";
/** The generated social picture every page without its own uses (app/opengraph-image.tsx). */
export const DEFAULT_OG_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: "DonorDesk: project and programme management for funded programmes" } as const;

export interface PageMetaInput {
  /** The page's own address, starting with a slash. */
  path: string;
  /** The words a person would search, without the site name (the layout adds it). */
  title: string;
  description: string;
  /** "article" for an article; everything else is a website page. */
  type?: "website" | "article";
  image?: { url: string; width: number; height: number; alt: string };
  /** The home page names itself in full instead of taking the suffix. */
  absoluteTitle?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
}

/**
 * The one way a public page states its metadata. A page that sets no Open Graph inherits the home page's (the wrong address and
 * title), so every field a search result or a shared link reads is written here, from the page's own path.
 */
export function pageMetadata(i: PageMetaInput): Metadata {
  const full = i.absoluteTitle ? i.title : `${i.title}${SITE_TITLE_SUFFIX}`;
  const image = i.image ?? DEFAULT_OG_IMAGE;
  return {
    title: i.absoluteTitle ? { absolute: i.title } : i.title,
    description: i.description,
    alternates: { canonical: i.path },
    openGraph: {
      title: full,
      description: i.description,
      url: i.path,
      siteName: SITE_NAME,
      locale: "en_US",
      type: i.type ?? "website",
      images: [image],
      ...(i.type === "article" ? { publishedTime: i.publishedTime, modifiedTime: i.modifiedTime, section: i.section } : {}),
    },
    twitter: { card: "summary_large_image", title: full, description: i.description, images: [image.url] },
  };
}
