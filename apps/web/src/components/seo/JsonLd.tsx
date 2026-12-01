import { jsonLdText, type JsonLdNode } from "@/lib/structured-data";

/** One or more structured-data blocks for the page; each is one script tag. */
export function JsonLd({ data }: { data: JsonLdNode | readonly JsonLdNode[] }) {
  const nodes = Array.isArray(data) ? (data as readonly JsonLdNode[]) : [data as JsonLdNode];
  return (
    <>
      {nodes.map((n, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(n) }} />)}
    </>
  );
}
