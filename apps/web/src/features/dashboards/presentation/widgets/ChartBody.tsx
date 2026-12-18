"use client";

import { useEffect, useMemo, useState } from "react";
import { forScreen, optionToTable } from "@donordesk/domain/contexts/reporting/chart-screen.js";
import { applyScreenInteraction } from "@donordesk/domain/contexts/reporting/chart-style.js";
import { useLowData } from "@/features/design/presentation/use-low-data";
import type { ChartDrawing } from "@/lib/server/schemas-dashboards";
import { DashboardChart } from "../DashboardChart";

import { Tx } from "@/components/i18n/Tx";
type Chart = NonNullable<ChartDrawing["chart"]>;

/**
 * A chart with a "View data" switch: the table of exactly the values the picture is drawn from (it is read from the same option, so the two
 * cannot disagree), which is also the way for a keyboard or screen-reader user to read the numbers. A picture that is not a table of
 * values (a map, a timeline) says so instead of offering an empty table.
 */
export function ChartBody({ chart, onPick, hoverName, onHover }: { chart: Chart; onPick?: ((name: string) => void) | undefined; hoverName?: string | null | undefined; onHover?: ((name: string | null) => void) | undefined }) {
  const { lowData } = useLowData();
  // A bar race carries a frame for every period; Play steps through them and names each. Reduced motion has no Play: the chart is the final picture.
  const frames = useMemo(() => (Array.isArray((chart.option as { raceFrames?: unknown }).raceFrames) ? ((chart.option as { raceFrames: Array<{ label: string; names: string[]; values: number[] }> }).raceFrames).filter((f) => f.values.length > 0) : []), [chart.option]);
  const [at, setAt] = useState<number | null>(null);
  const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
  useEffect(() => {
    if (at === null) return;
    if (at >= frames.length) { setAt(null); return; }
    const timer = window.setTimeout(() => setAt(at + 1), 1100);
    return () => window.clearTimeout(timer);
  }, [at, frames.length]);
  const shownFrame = at !== null && at < frames.length ? frames[at] : undefined;
  const [chosen, setChosen] = useState<boolean | null>(null);
  // Low-data mode shows the table until the person asks for the picture; a person's own choice on this tile always wins.
  const asTable = chosen ?? lowData;
  const screen = useMemo(() => forScreen(chart.option), [chart.option]);
  // Zoom bars and the picture button are for a screen only: they are added here, never in what a file or a report is drawn from.
  const shown = useMemo(() => (chart.interaction ? applyScreenInteraction(screen.option, { style: { interaction: { zoom: chart.interaction.zoom, toolbox: chart.interaction.toolbox }, ...(chart.interaction.stagger ? { animation: { stagger: chart.interaction.stagger } } : {}) } }) : screen.option), [screen.option, chart.interaction]);
  const table = useMemo(() => optionToTable(chart.option), [chart.option]);
  return (
    <div className="relative h-full min-h-0">
      {asTable ? (
        <div className="h-full overflow-auto p-2" data-testid="chart-data">
          {table ? (
            <table className="w-full text-xs">
              <thead><tr>{table.columns.map((c, i) => <th key={i} scope="col" className="border-b border-[var(--tile-border)] px-2 py-1 text-start font-semibold">{c}</th>)}</tr></thead>
              <tbody>{table.rows.map((r, i) => <tr key={i} className="border-t border-[var(--tile-border)]">{r.map((c, j) => (j === 0 ? <th key={j} scope="row" className="px-2 py-1 text-start font-normal">{c}</th> : <td key={j} className="px-2 py-1 tabular-nums">{c}</td>))}</tr>)}</tbody>
            </table>
          ) : <p className="p-2 text-sm text-[var(--tile-meta)]"><Tx s="This picture is not a table of values. The notes under it say what it shows." /></p>}
        </div>
      ) : (
        <DashboardChart option={shown} raceFrame={shownFrame} paletteId={chart.paletteId} label={chart.title} maps={chart.maps} regionNames={chart.regionNames} onPick={onPick} hoverName={hoverName} onHover={onHover} />
      )}
      {frames.length > 1 && !reduced && !asTable && (
        <div className="absolute bottom-1 start-1 z-10 flex items-center gap-2 text-xs">
          <button type="button" className="rounded border border-[var(--tile-border)] bg-[var(--tile-bg)] px-2 py-0.5 hover:bg-[var(--tile-header-bg)]" aria-pressed={at !== null} onClick={() => setAt(at === null ? 0 : null)}>{at === null ? "Play" : "Stop"}</button>
          <span aria-live="polite" className="text-[var(--tile-meta)]">{shownFrame ? shownFrame.label : ""}</span>
        </div>
      )}
      <button type="button" aria-pressed={asTable} onClick={() => setChosen(!asTable)} className="absolute end-1 top-0 z-10 rounded border border-[var(--tile-border)] bg-[var(--tile-bg)] px-2 py-0.5 text-xs text-[var(--tile-meta)] hover:bg-[var(--tile-header-bg)] [@media(pointer:coarse)]:min-h-11">
        {asTable ? "View chart" : "View data"}
      </button>
    </div>
  );
}
