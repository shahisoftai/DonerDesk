import { SITE_URL } from "./page-metadata.ts";

/** Schema.org builders for the public pages. Pure: each one describes only what the page itself shows. */
export type JsonLdNode = Record<string, unknown>;

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const LINKEDIN_URL = "https://www.linkedin.com/company/donordesk-online/";

export interface Crumb { name: string; path: string }

/** The trail shown on the page, from the home page down. The last crumb is the page itself. */
export function breadcrumbList(trail: readonly Crumb[]): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...trail].map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: c.path === "/" ? SITE_URL : `${SITE_URL}${c.path}`,
    })),
  };
}

export interface Faq { q: string; a: string }

/** Questions and answers exactly as the page shows them. */
export function faqPage(faqs: readonly Faq[]): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export interface PricedPlan { name: string; priceUsd: number; description: string }

/** The product with its published monthly prices. A free plan is a real price of 0. */
export function softwareWithOffers(plans: readonly PricedPlan[], description: string): JsonLdNode {
  const prices = plans.map((p) => p.priceUsd);
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "DonorDesk",
    url: `${SITE_URL}/pricing`,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: plans.length,
      offers: plans.map((p) => ({ "@type": "Offer", name: p.name, description: p.description, price: p.priceUsd, priceCurrency: "USD" })),
    },
  };
}

/** A page that lists other pages (a collection of guides, comparisons or solutions). */
export function itemList(name: string, items: ReadonlyArray<{ name: string; path: string }>): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: `${SITE_URL}${it.path}` })),
  };
}

/** JSON for a script tag: a "<" can never close the tag early. */
export function jsonLdText(node: JsonLdNode | readonly JsonLdNode[]): string {
  return JSON.stringify(node).replace(/</g, "\\u003c");
}
