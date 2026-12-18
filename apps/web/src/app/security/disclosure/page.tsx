import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbList } from "@/lib/structured-data";
import { LEGAL } from "@/lib/legal-entity";
import { SiteShell } from "@/components/site/SiteShell";
import { SiteFooter } from "@/components/site/SiteFooter";

export const metadata: Metadata = pageMetadata({ path: "/security/disclosure", title: "Report a security issue: our disclosure policy", description: "How to report a vulnerability in DonorDesk, what we promise in return, and what is in scope. Good-faith researchers are welcome." });

export default function DisclosurePage() {
  return (
    <SiteShell footer={<SiteFooter />}>
      <JsonLd data={breadcrumbList([{ name: "Security", path: "/security" }, { name: "Report a security issue", path: "/security/disclosure" }])} />
      <div className="sx-wrap sx-prose">
        <h1>Report a security issue</h1>
        <p className="sx-lede" style={{ marginTop: 10 }}>
          We welcome reports from researchers and customers. If you find a weakness, tell us. We will thank you, fix it and keep you informed.
        </p>
        <section className="sx-prose-section">
          <h2>How to report</h2>
          <p>Email <a className="sx-link" href={`mailto:${LEGAL.privacyEmail}`}>{LEGAL.privacyEmail}</a> with the subject &ldquo;Security report&rdquo;. Include the page or address, the steps to reproduce it and what you saw. Please do not include real personal data.</p>
        </section>
        <section className="sx-prose-section">
          <h2>What we promise</h2>
          <ul>
            <li>We read every report and reply to confirm we have it.</li>
            <li>We tell you when it is fixed, and credit you if you wish.</li>
            <li>We will not pursue legal action against anyone who acts in good faith and follows this policy.</li>
          </ul>
        </section>
        <section className="sx-prose-section">
          <h2>What we ask</h2>
          <ul>
            <li>Use only your own account and test data. Do not read, change or delete another organisation&apos;s data.</li>
            <li>Do not run denial-of-service, spam or social-engineering attacks.</li>
            <li>Give us reasonable time to fix the issue before you share it.</li>
          </ul>
        </section>
        <section className="sx-prose-section">
          <h2>In scope</h2>
          <p>The DonorDesk website, web app and public API on donordesk.online. This policy does not offer a payment (bounty). For what we already do to protect data, see <Link className="sx-link" href="/trust">Trust centre</Link> and <Link className="sx-link" href="/security">Security</Link>.</p>
        </section>
      </div>
    </SiteShell>
  );
}
