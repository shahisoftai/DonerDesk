import Link from "next/link";
import { InlineError } from "@/components/feedback/PageState";
import { loadHomeLayout } from "../application/home-layout-read-model";
import { loadPortfolioHome, type PortfolioVariant, type SessionContext } from "../application/portfolio-home-model";
import { getTranslator } from "@/lib/server/locale";
import { headlineText } from "./home-text";
import { gridPanelsFor, resolveGrid } from "../domain/home-grid";
import { HomeCanvas, type HomeCanvasPanel } from "./HomeCanvas";
import { HomeHeader } from "./HomeParts";
import { PORTFOLIO_PANELS } from "./portfolio-panels/registry";
import type { HomeFilter } from "./ProjectBreakdown";

/**
 * Home for a director (and read-only viewers) and for a project or M&E manager. It loads once, renders each part through the registry and hands
 * them to the free grid (`HomeCanvas`), which places them where the person put them (or the default).
 */
export async function PortfolioHome({ ctx, variant, filter = {} }: { ctx: SessionContext; variant: PortfolioVariant; filter?: HomeFilter }) {
  const tr = await getTranslator();
  const { t } = tr;
  const [data, saved] = await Promise.all([loadPortfolioHome(ctx, variant, filter), loadHomeLayout(ctx.token, variant)]);
  const { overview, totals, needs, firstName, director } = data;
  const layout = resolveGrid(variant, saved.layout);
  // Each part is rendered here, on the server; a part with nothing to say to this person (null) leaves no tile.
  const rendered = await Promise.all(gridPanelsFor(variant).map(async (key) => ({ key, node: await PORTFOLIO_PANELS[key](data) })));
  const panels: HomeCanvasPanel[] = rendered.filter((p) => p.node !== null);

  return (
    <div className="animate-fade-in space-y-6">
      <HomeHeader
        eyebrow={director ? t("home.eyebrow.portfolio") : t("home.eyebrow.project")}
        title={`${firstName ? t("home.welcome.name", { name: firstName }) : t("home.welcome.anon")} ${headlineText(tr, needs)}`}
        subtitle={totals ? t("home.subtitle.projects", { count: totals.projects }) : t("home.subtitle.unavailable")}
        actions={<><Link className="btn-secondary" href="/portfolio">{t("home.action.portfolio")}</Link><Link className="btn-secondary" href="/inbox">{t("home.action.inbox")}</Link></>}
      />

      {!overview.ok && <InlineError title={overview.error.message} referenceId={overview.error.referenceId} />}

      <HomeCanvas variant={variant} initial={layout} version={saved.version} panels={panels} />
    </div>
  );
}
