"use client";

import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { getPlaceResultsAction } from "@/lib/actions/places";
import { getActivityMapAction, listPlacesForMapAction } from "@/lib/actions/map-widgets";
import type { WorkPlanRow } from "@/lib/server/schemas";
import type { PlaceItem, PlaceResults } from "@/lib/server/schemas-places";
import { MapExplorer, type PlaceResultsLoader } from "@/features/maps/presentation/MapExplorer";
import { useShareLink } from "./ShareLinkContext";
import { useMapText } from "@/features/maps/presentation/useMapText";
import { PlaceListSchema, PlaceResultsSchema } from "@/lib/server/schemas-places";
import { WorkPlanRowSchema } from "@/lib/server/schemas";
import { z } from "zod";
import { themeFor } from "@donordesk/domain/contexts/canvas/index.js";
import { useBlockEdit } from "@/components/editing/block-edit-context";
import type { ExplorerProps } from "@/features/maps/presentation/results-loader";

import { Tx } from "@/components/i18n/Tx";
/** How a dashboard map looks (Phase 50.3d), from its drawing: colour mode, labels and figure cards. */
export interface MapLook { ground?: "STREETS" | "SIMPLE" | "COUNTRY" | "NONE" | undefined; colorBy?: "VALUE" | "RULES" | "CATEGORY" | "NONE" | undefined; categoryLevel?: number | undefined; bands?: Array<{ from: number | null; to: number | null; color: string }> | undefined; areaLabels?: "NONE" | "NAME" | "VALUE" | "NAME_AND_VALUE" | undefined; markers?: { kind: "BAR" | "PIE"; indicatorIds: string[] } | undefined; callouts?: Array<{ key: string; name: string; text?: string | undefined; placeKey?: string | undefined; figures: Array<{ label: string; value: number | null; unit: string; reason: string | null; unverified: boolean }> }> | undefined; calloutOffsets?: Record<string, { dx: number; dy: number }> | undefined; calloutColumns?: number | undefined }

const THEME = themeFor("DEFAULT");
/** The map's look as the explorer's props; absent settings leave the explorer as it was. */
export function lookProps(look: MapLook | undefined, onMove?: ((key: string, offset: { dx: number; dy: number } | null) => void) | null): Pick<ExplorerProps, "areaStyle" | "callouts" | "ground" | "markers"> {
  if (!look) return {};
  const ground = look.ground ? { ground: look.ground } : {};
  const style = look.colorBy || look.areaLabels ? { areaStyle: { colorBy: look.colorBy ?? "VALUE", bands: look.bands, byParent: false, palette: THEME.palette, labels: look.areaLabels } } : {};
  const callouts = look.callouts?.length ? { callouts: { cards: look.callouts, columns: look.calloutColumns ?? 3, accent: "#d4a106", offsets: look.calloutOffsets ?? {}, ...(onMove ? { onMove } : { viewerMovable: true }) } } : {};
  return { ...ground, ...style, ...callouts, ...(look.markers ? { markers: look.markers } : {}) };
}

const PlanMapView = lazy(() => import("@/features/workplan/presentation/PlanMapView"));

type State<T> = { kind: "loading" } | { kind: "error"; message: string } | { kind: "ready"; value: T };

/**
 * A map card on a dashboard. Nothing is stored in the dashboard but what the card shows; the data is read here, for the person looking, under their
 * own access, so a project they cannot see is refused by the API rather than drawn. "Results by place" is the map page's explorer in a card (hover,
 * click, drill, detail, indicator, time slider); "Where activities are" is the plan's site map.
 */
export function MapWidget({ view, projectId, widgetId, preloaded, indicatorId, look }: { look?: MapLook | undefined; view: "RESULTS" | "ACTIVITIES"; projectId: string; widgetId: string; /** The indicator a results map opens on. */ indicatorId?: string | undefined; /** A share link: the data was read on the server and comes with the drawing (there is no session to read it with). */ preloaded?: Record<string, unknown> | undefined }) {
  if (preloaded) return view === "RESULTS" ? <SharedResultsMap projectId={projectId} widgetId={widgetId} data={preloaded} indicatorId={indicatorId} look={look} /> : <SharedActivityMap projectId={projectId} data={preloaded} />;
  return view === "RESULTS" ? <ResultsMap projectId={projectId} indicatorId={indicatorId} look={look} /> : <ActivityMap projectId={projectId} />;
}


/** Reads another level or period of this widget's own map through the link (the server decides what the link may read). */
function sharedLoader(token: string, widgetId: string, failed: string): PlaceResultsLoader {
  return async (_projectId, level, periodId) => {
    try {
      const query = new URLSearchParams({ widget: widgetId, level: String(level), ...(periodId ? { periodId } : {}) });
      const response = await fetch(`/api/shared/dashboard/${encodeURIComponent(token)}/map-results?${query}`, { headers: { accept: "application/json" } });
      if (!response.ok) return { ok: false as const, error: { kind: "unavailable" as const, message: failed, retryable: response.status >= 500 } };
      const parsed = PlaceResultsSchema.safeParse(await response.json());
      return parsed.success ? { ok: true as const, value: parsed.data } : { ok: false as const, error: { kind: "unexpected" as const, message: failed } };
    } catch {
      return { ok: false as const, error: { kind: "unavailable" as const, message: failed, retryable: true } };
    }
  };
}

function SharedResultsMap({ projectId, widgetId, data, indicatorId, look }: { projectId: string; widgetId: string; data: Record<string, unknown>; indicatorId?: string | undefined; look?: MapLook | undefined }) {
  const link = useShareLink();
  const { t } = useMapText();
  const parsed = useMemo(() => ({ places: PlaceListSchema.safeParse(data["places"]), results: PlaceResultsSchema.safeParse(data["results"]) }), [data]);
  const loader = useMemo<PlaceResultsLoader>(() => {
    if (link) return sharedLoader(link.token, widgetId, t("maps.shared.failed"));
    const fixed = parsed.results.success ? parsed.results.data : null;
    return async () => (fixed ? { ok: true as const, value: fixed } : { ok: false as const, error: { kind: "unexpected" as const, message: t("maps.shared.failed") } });
  }, [link, widgetId, parsed, t]);
  if (!parsed.places.success || !parsed.results.success) return <p role="alert" className="p-3 text-sm text-slate-600">{t("maps.shared.failed")}</p>;
  const fixed = parsed.results.data;
  // With the link's token the map opens districts and moves through periods like a signed-in one; without it, it stays the fixed view it was sent as.
  return (
    <div className="h-full overflow-auto p-2">
      <MapExplorer compact initialIndicatorId={indicatorId} staticData={!link} projectId={projectId} places={parsed.places.data.places} initial={fixed} periods={link ? fixed.periods : []} loadResults={loader} {...lookProps(look)} />
      <p className="px-1 pt-1 text-xs text-slate-500">{link ? t("maps.shared.live") : t("maps.shared.fixed")}</p>
    </div>
  );
}

const SharedActivitiesSchema = z.object({ rows: z.array(WorkPlanRowSchema), country: z.string().optional() });

function SharedActivityMap({ projectId, data }: { projectId: string; data: Record<string, unknown> }) {
  const { t } = useMapText();
  const parsed = SharedActivitiesSchema.safeParse(data);
  if (!parsed.success) return <p role="alert" className="p-3 text-sm text-slate-600">{t("maps.shared.failed")}</p>;
  return (
    <div className="h-full overflow-auto p-2">
      <Suspense fallback={<p className="p-3 text-sm text-slate-500"><Tx s="Loading the map…" /></p>}>
        <PlanMapView projectId={projectId} rows={parsed.data.rows} risks={[]} {...(parsed.data.country ? { country: parsed.data.country } : {})} />
      </Suspense>
      <p className="px-1 pt-1 text-xs text-slate-500">{t("maps.shared.fixed")}</p>
    </div>
  );
}

function ResultsMap({ projectId, indicatorId, look }: { projectId: string; indicatorId?: string | undefined; look?: MapLook | undefined }) {
  // While the canvas is edited, a dropped card is kept in the map's own settings (offset from its place); null puts it back to automatic.
  const edit = useBlockEdit();
  const onMove = edit ? (key: string, offset: { dx: number; dy: number } | null) => edit((props) => {
    const p = (props ?? {}) as { callouts?: { offsets?: Record<string, { dx: number; dy: number }> } };
    const offsets = { ...(p.callouts?.offsets ?? {}) };
    if (offset) offsets[key] = { dx: Math.round(offset.dx), dy: Math.round(offset.dy) }; else delete offsets[key];
    return { ...p, callouts: { ...(p.callouts ?? {}), offsets } };
  }) : null;
  const [state, setState] = useState<State<{ places: PlaceItem[]; results: PlaceResults }>>({ kind: "loading" });
  useEffect(() => {
    let live = true;
    void Promise.all([listPlacesForMapAction(), getPlaceResultsAction(projectId, 1)]).then(([places, results]) => {
      if (!live) return;
      if (!places.ok) return setState({ kind: "error", message: places.error.message });
      if (!results.ok) return setState({ kind: "error", message: results.error.message });
      setState({ kind: "ready", value: { places: places.value, results: results.value } });
    });
    return () => { live = false; };
  }, [projectId]);
  if (state.kind === "loading") return <p className="p-3 text-sm text-slate-500"><Tx s="Loading the map…" /></p>;
  if (state.kind === "error") return <p role="alert" className="p-3 text-sm text-slate-600">{state.message}</p>;
  return (
    <div className="h-full overflow-auto p-2">
      <MapExplorer compact initialIndicatorId={indicatorId} projectId={projectId} places={state.value.places} initial={state.value.results} periods={state.value.results.periods} {...lookProps(look, onMove)} />
    </div>
  );
}

function ActivityMap({ projectId }: { projectId: string }) {
  const [state, setState] = useState<State<{ rows: WorkPlanRow[]; country?: string }>>({ kind: "loading" });
  useEffect(() => {
    let live = true;
    void getActivityMapAction(projectId).then((r) => { if (live) setState(r.ok ? { kind: "ready", value: r.value } : { kind: "error", message: r.error.message }); });
    return () => { live = false; };
  }, [projectId]);
  if (state.kind === "loading") return <p className="p-3 text-sm text-slate-500"><Tx s="Loading the map…" /></p>;
  if (state.kind === "error") return <p role="alert" className="p-3 text-sm text-slate-600">{state.message}</p>;
  return (
    <div className="h-full overflow-auto p-2">
      <Suspense fallback={<p className="p-3 text-sm text-slate-500"><Tx s="Loading the map…" /></p>}>
        <PlanMapView projectId={projectId} rows={state.value.rows} risks={[]} {...(state.value.country ? { country: state.value.country } : {})} />
      </Suspense>
    </div>
  );
}
