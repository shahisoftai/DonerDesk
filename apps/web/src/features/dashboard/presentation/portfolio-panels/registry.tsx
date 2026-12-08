import type { ReactNode } from "react";
import type { HomeTile } from "../../domain/home-tiles";
import { HomePinsPanel } from "@/features/home-pins/presentation/HomePinsPanel";
import { BookmarksPanel } from "@/features/bookmarks/presentation/BookmarksPanel";
import { NeedsYouStrip } from "../HomeParts";
import type { PortfolioHomeData } from "../../application/portfolio-home-model";
import { BreakdownsPanel, FundingPanel, HeadlinesPanel, MapPanel } from "./headline-panels";
import { PipelinePanel, ProjectHealthPanel, ResultsPanel, RisksPanel, UpcomingReportsPanel } from "./project-panels";
import { DataEvidencePanel, DeliveryPanel, GrantsPanel, NotificationsPanel, QuickLinksPanel, YourWorkPanel } from "./work-panels";

/** A panel reads the Home data and answers its content, or `null` when it has nothing to say to this person. */
export type PortfolioPanelRenderer = (data: PortfolioHomeData) => ReactNode | null | Promise<ReactNode | null>;

/**
 * One row per arranged panel. The type is exhaustive over `HomeTile`, so adding a panel to the layout without a renderer here does not compile;
 * adding one never changes the grid, the layout rules or another panel.
 */
export const PORTFOLIO_PANELS: Readonly<Record<HomeTile, PortfolioPanelRenderer>> = {
  NEEDS_YOU: (d) => (d.needs.length === 0 ? null : <NeedsYouStrip items={d.needs} />),
  PINNED: () => <HomePinsPanel />,
  BOOKMARKS: () => <BookmarksPanel />,
  HEADLINES: HeadlinesPanel,
  FUNDING: FundingPanel,
  MAP: MapPanel,
  BREAKDOWNS: BreakdownsPanel,
  PROJECT_HEALTH: ProjectHealthPanel,
  UPCOMING_REPORTS: UpcomingReportsPanel,
  PIPELINE: PipelinePanel,
  RESULTS: ResultsPanel,
  RISKS: RisksPanel,
  DELIVERY: DeliveryPanel,
  DATA_EVIDENCE: DataEvidencePanel,
  NOTIFICATIONS: NotificationsPanel,
  YOUR_WORK: YourWorkPanel,
  GRANTS: GrantsPanel,
  QUICK_LINKS: QuickLinksPanel,
};
