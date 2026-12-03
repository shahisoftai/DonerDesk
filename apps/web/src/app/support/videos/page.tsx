import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { WikiTopNav } from "@/components/support/CategoryNav";
import { CookieSettingsLink } from "@/features/analytics/presentation/CookieSettingsLink";
import {
  SUPPORT_VIDEOS, VIDEO_GROUPS, lengthLabel, posterUrl, videoUrl, type GroupKey,
} from "@/features/support-videos/domain/videos";

export const metadata = pageMetadata({
  path: "/support/videos",
  title: "Video tutorials: learn DonorDesk step by step",
  description: "Short narrated screen recordings for every part of DonorDesk: set up, plan, collect data, verify, report to donors, dashboards, maps, finance and settings.",
});

export default function VideosPage() {
  const groups = Object.keys(VIDEO_GROUPS) as GroupKey[];
  return (
    <div className="min-h-screen overflow-x-hidden bg-spruce text-paper">
      <WikiTopNav />
      <div className="border-b border-white/5 bg-spruce/50 px-6 py-3">
        <div className="mx-auto flex max-w-7xl items-center gap-1.5 text-xs text-mist">
          <Link href="/support">Support Center</Link><span>›</span><span className="text-paper">Video tutorials</span>
        </div>
      </div>
      <main className="mx-auto max-w-7xl px-6 py-8">
        <h1 className="text-3xl font-extrabold text-white">Video tutorials</h1>
        <p className="mt-2 max-w-2xl text-mist">
          {SUPPORT_VIDEOS.length} short narrated recordings of the real app. Each one has captions on screen and plays in your browser.
        </p>
        <nav aria-label="Video topics" className="mt-6 flex flex-wrap gap-2">
          {groups.map((g) => (
            <a key={g} href={`#${g}`} className="rounded-full border border-white/10 px-3 py-1 text-xs text-mist transition hover:border-skyline/40 hover:text-white">
              {VIDEO_GROUPS[g]}
            </a>
          ))}
        </nav>
        {groups.map((g) => (
          <section key={g} id={g} className="mt-10 scroll-mt-24">
            <h2 className="text-xl font-bold text-white">{VIDEO_GROUPS[g]}</h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {SUPPORT_VIDEOS.filter((v) => v.group === g).map((v) => (
                <article key={v.id} className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]">
                  <video controls preload="none" poster={posterUrl(v)} className="aspect-video w-full bg-black" aria-label={v.title}>
                    <source src={videoUrl(v)} type="video/mp4" />
                    Your browser cannot play this video. <a href={videoUrl(v)}>Download it</a>.
                  </video>
                  <div className="p-4">
                    <h3 className="font-semibold text-white">{v.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-mist">{v.summary}</p>
                    <p className="mt-2 text-xs text-fog">{lengthLabel(v.seconds)}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </main>
      <footer className="border-t border-white/10 px-6 py-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <p className="text-sm text-fog">© {new Date().getFullYear()} DonorDesk. All rights reserved.</p>
          <div className="flex gap-6 text-sm text-fog">
            <Link href="/support" className="transition hover:text-mist">Support</Link>
            <Link href="/privacy" className="transition hover:text-mist">Privacy</Link>
            <CookieSettingsLink className="transition hover:text-mist" />
          </div>
        </div>
      </footer>
    </div>
  );
}
