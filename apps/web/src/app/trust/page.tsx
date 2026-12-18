import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbList } from "@/lib/structured-data";
import { LEGAL } from "@/lib/legal-entity";
import { SiteShell } from "@/components/site/SiteShell";
import { SiteFooter } from "@/components/site/SiteFooter";

export const metadata: Metadata = pageMetadata({ path: "/trust", title: "Trust centre: how DonorDesk protects your data", description: "What we do to keep your organisation's data safe and private: isolation, audit trail, encrypted backups, two-step sign-in, data processing terms and how to ask us." });

const GROUPS: { title: string; items: { name: string; text: string }[] }[] = [
  { title: "Your data stays yours", items: [
    { name: "Separate by design", text: "Every organisation's records are kept apart by the database itself, so one organisation can never see another's." },
    { name: "You choose who sees what", text: "Roles, project membership and confidentiality levels decide who can open each record and file." },
    { name: "Personal data in AI is protected", text: "Names and identifiers are redacted before any text reaches an AI model. AI features are off until an administrator turns them on." },
  ]},
  { title: "A record of what happened", items: [
    { name: "Tamper-evident audit trail", text: "Changes are written to an audit log that cannot be edited, and it is checked on a schedule." },
    { name: "Backups you can rely on", text: "Backups are encrypted, kept off the server, and restored in tests to prove they work." },
  ]},
  { title: "Secure access", items: [
    { name: "Two-step sign-in", text: "Available to every staff account, and an administrator can require it for the whole organisation." },
    { name: "Outside partners, limited", text: "Partners reach only the projects and screens you name." },
    { name: "Sign-in protection", text: "Repeated wrong passwords lock an account for a time, and new passwords must be 12 characters or more." },
    { name: "Automatic user provisioning", text: "SCIM lets your directory add and remove people." },
  ]},
  { title: "Privacy and contracts", items: [
    { name: "Data Processing Addendum", text: "Our terms for handling personal data on your behalf, with standard contractual clauses for transfers." },
    { name: "Named sub-processors", text: "We publish who processes data for us and why." },
    { name: "Your choice on cookies", text: "Analytics runs only on public pages and only after you say yes." },
    { name: "Payments handled by a specialist", text: "Card payments are processed by our merchant of record, Creem. We never see or store your card number." },
  ]},
];

export default function TrustPage() {
  return (
    <SiteShell footer={<SiteFooter />}>
      <JsonLd data={breadcrumbList([{ name: "Trust centre", path: "/trust" }])} />
      <div className="sx-wrap sx-prose">
        <h1>Trust centre</h1>
        <p className="sx-lede" style={{ marginTop: 10 }}>
          Programme data is sensitive, so protecting it is part of how DonorDesk is built. Here is what we do, in plain words.
          DonorDesk is built to align with ISO 27001 controls.
        </p>
        {GROUPS.map((g) => (
          <section className="sx-prose-section" key={g.title}>
            <h2>{g.title}</h2>
            <ul>
              {g.items.map((i) => <li key={i.name}><b>{i.name}.</b> {i.text}</li>)}
            </ul>
          </section>
        ))}
        <section className="sx-prose-section">
          <h2>Straight answers</h2>
          <p>
            DonorDesk holds no external security certification today, and we do not claim one. Our controls are tested in our own pipeline; the{" "}
            <Link className="sx-link" href="/security">Security page</Link> lists what is in place and what is still on the way, so you can judge for yourself.
            Need our security questionnaire or contract terms? Write to{" "}
            <a className="sx-link" href={`mailto:${LEGAL.privacyEmail}`}>{LEGAL.privacyEmail}</a>.
          </p>
        </section>
        <section className="sx-prose-section">
          <h2>More</h2>
          <p>
            <Link className="sx-link" href="/security">Security</Link> · <Link className="sx-link" href="/dpa">Data Processing Addendum</Link> ·{" "}
            <Link className="sx-link" href="/subprocessors">Sub-processors</Link> · <Link className="sx-link" href="/privacy">Privacy</Link> ·{" "}
            <Link className="sx-link" href="/security/disclosure">Report a security issue</Link>
          </p>
        </section>
      </div>
    </SiteShell>
  );
}
