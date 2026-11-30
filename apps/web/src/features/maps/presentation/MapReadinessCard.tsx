"use client";

import Link from "next/link";
import type { MapReadiness, MapSetupStep } from "@donordesk/domain/contexts/places/map-readiness.js";
import { useMapText } from "./useMapText";
import { RecordByPlaceButton } from "./RecordByPlaceButton";

/** Where each reason's one button goes. A table, so a new reason adds a row (the compiler asks for it). */
const ACTION_HREF: Record<MapReadiness["code"], (projectId: string) => string> = {
  NO_PLACES: (id) => `/projects/${id}/places`,
  NO_INDICATOR_BY_PLACE: (id) => `/projects/${id}/indicators`,
  NO_VALUES_YET: (id) => `/projects/${id}/enter`,
  PLACES_TO_CONFIRM: (id) => `/projects/${id}/places`,
};

/** What a map says instead of an empty ground: the first thing missing and one button to put it right (Phase 53.2). */
export function MapReadinessCard({ projectId, readiness, steps }: { projectId: string; readiness: MapReadiness; steps?: readonly MapSetupStep[] }) {
  const { t } = useMapText();
  return (
    <div className="card space-y-3 text-sm" role="status" data-testid="map-readiness">
      {steps && steps.length > 0 && (
        <div data-testid="map-setup-steps">
          <p className="font-medium">{t("maps.steps.title")}</p>
          <ol className="mt-2 space-y-1">
            {steps.map((st, i) => (
              <li key={st.code} aria-current={st.current ? "step" : undefined} className={`flex items-center gap-2 rounded px-2 py-1 ${st.current ? "bg-brand-50 font-medium dark:bg-white/10" : ""}`}>
                <span aria-hidden className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-xs ${st.done ? "bg-emerald-600 text-white" : st.current ? "bg-brand-700 text-white" : "bg-slate-200 text-slate-600"}`}>{st.done ? "✓" : i + 1}</span>
                <span className={st.done ? "text-slate-500 line-through decoration-slate-300" : ""}>{t(`maps.steps.${st.code}` as never)}</span>
                <span className="ms-auto text-xs text-slate-500">{st.done ? t("maps.steps.done") : st.current ? t("maps.steps.next") : t("maps.steps.later")}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
      <p>{t(`maps.ready.${readiness.code}` as never)}</p>
      {readiness.code === "NO_INDICATOR_BY_PLACE" && <RecordByPlaceButton projectId={projectId} />}
      <Link className={readiness.code === "NO_INDICATOR_BY_PLACE" ? "ms-3 text-sm underline" : "btn-primary inline-block"} href={ACTION_HREF[readiness.code](projectId)}>{t(`maps.ready.${readiness.code}.action` as never)}</Link>
    </div>
  );
}
