import type { GridPanel } from "./home-grid.ts";

/** The title bar of each Home part: its name and where its link goes. Exhaustive over the parts, so a new part must be named. */
export const PANEL_HEADER: Readonly<Record<GridPanel, { title: string; href?: string; linkLabel?: string }>> = {
  NEEDS_YOU: { title: "Needs you", href: "/inbox", linkLabel: "Open Inbox →" },
  PINNED: { title: "Pinned to your Home" },
  BOOKMARKS: { title: "Your bookmarks" },
  HEADLINES: { title: "Headline figures", href: "/portfolio", linkLabel: "Open portfolio →" },
  FUNDING: { title: "Funding" },
  MAP: { title: "Where we work", href: "/portfolio", linkLabel: "Open portfolio →" },
  BREAKDOWNS: { title: "Projects by …", href: "/portfolio", linkLabel: "Open portfolio →" },
  PROJECT_HEALTH: { title: "Project health", href: "/portfolio", linkLabel: "Open portfolio →" },
  UPCOMING_REPORTS: { title: "Upcoming reports", href: "/reports", linkLabel: "All reports →" },
  PIPELINE: { title: "Report pipeline", href: "/reports", linkLabel: "All reports →" },
  RESULTS: { title: "Results against target", href: "/portfolio/indicators", linkLabel: "Indicators →" },
  RISKS: { title: "Risks and problems", href: "/portfolio", linkLabel: "Portfolio →" },
  DELIVERY: { title: "Delivery this week", href: "/inbox", linkLabel: "Work plan →" },
  DATA_EVIDENCE: { title: "Data and evidence", href: "/portfolio/indicators", linkLabel: "Indicators →" },
  NOTIFICATIONS: { title: "Notifications", href: "/inbox?tab=updates", linkLabel: "Open inbox →" },
  YOUR_WORK: { title: "Your work", href: "/inbox", linkLabel: "View all →" },
  GRANTS: { title: "Grants", href: "/programmes", linkLabel: "Programmes and grants →" },
  QUICK_LINKS: { title: "Quick links" },
};

export const GRID_COPY = {
  open: "Customise Home",
  save: "Save layout",
  cancel: "Cancel",
  reset: "Back to the default",
  hint: "Drag a title bar to move a panel. Drag the corner to resize it. Focus a title bar and use the arrow keys to move, or Shift with the arrows to resize. ✕ hides a panel.",
  hidden: "Hidden panels:",
  saving: "Saving…",
  resetFailed: "The default could not be restored. Try again.",
} as const;
