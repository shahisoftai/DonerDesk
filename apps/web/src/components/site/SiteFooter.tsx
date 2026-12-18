import Link from "next/link";
import { SECTOR_PAGES } from "./site-data";
import { USE_CASES } from "./use-cases-data";
import { COMPARE_PAGES } from "./compare-pages";
import { CookieSettingsLink } from "@/features/analytics/presentation/CookieSettingsLink";

export function SiteFooter() {
  return (
    <footer>
      <div className="sx-wrap sx-fgrid">
        <div>
          <Link className="sx-logo" href="/" aria-label="DonorDesk home" style={{ padding: 0 }}>
            <img className="sx-logo-mark" src="/logo-mark.png" alt="" width={30} height={33} />
            DonorDesk
          </Link>
          <p style={{ marginTop: 10, maxWidth: "30ch" }}>Programme management for NGOs and the funders who back them.</p>
          <a href="https://www.linkedin.com/company/donordesk-online/" target="_blank" rel="noopener noreferrer" style={{ marginTop: 8 }}>LinkedIn</a>
        </div>
        <div>
          <h4>Product</h4>
          <Link href="/platform">Platform</Link>
          <Link href="/features">All features</Link>
          <Link href="/tour">Product tour</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/compare">Compare</Link>
          <Link href="/security">Security</Link>
          <Link href="/trust">Trust centre</Link>
        </div>
        <div>
          <h4>Solutions</h4>
          {SECTOR_PAGES.map((s) => <Link key={s.slug} href={`/solutions/${s.slug}`}>{s.name}</Link>)}
        </div>
        <div>
          <h4>Use cases</h4>
          {USE_CASES.map((u) => <Link key={u.slug} href={`/use-cases/${u.slug}`}>{u.eyebrow}</Link>)}
          <h4 style={{ marginTop: 14 }}>Compare</h4>
          {COMPARE_PAGES.map((c) => <Link key={c.slug} href={`/compare/${c.slug}`}>vs {c.slug === "spreadsheets" ? "spreadsheets" : c.seoTitle.split(" ")[0]}</Link>)}
        </div>
        <div>
          <h4>Company</h4>
          <Link href="/articles">Articles</Link>
          <Link href="/support">Support centre</Link>
          <Link href="/contact-sales">Talk to us</Link>
          <Link href="/privacy">Privacy</Link>
          <CookieSettingsLink className="sx-cookie" />
          <Link href="/terms">Terms</Link>
          <Link href="/refunds">Refunds</Link>
          <Link href="/subprocessors">Subprocessors</Link>
        </div>
      </div>
    </footer>
  );
}
