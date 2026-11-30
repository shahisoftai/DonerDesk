import type { DataTableSnapshot } from "../../infographics/composition.js";
import type { DataCompletenessModel } from "../blocks/data-completeness.js";
import type { DataDriversModel } from "../blocks/data-drivers.js";
import type { DataVisualModel } from "../blocks/data-visual.js";
import { CHART_PALETTES } from "../../reporting/data-charts.js";
import { dataVisualOption, type OptionTheme } from "./data-visual-option.js";
import { visualFamilyDef } from "../../visual-data/wells.js";

/**
 * A dataset block as a file holds it (Phase 54 follow-up): the table it showed when the file was made, built from the model the
 * screen uses, so a file never says anything the screen did not. A figure that is missing stays `null`; nothing is added up here.
 */
const FIGURE_ROWS = 40;
const BAR_FAMILIES: ReadonlySet<string> = new Set(["BAR", "STACKED_BAR", "LINE", "AREA", "PIE"]);

/** The look a picture in a file is first drawn with; the file's own theme then recolours it. */
const FILE_OPTION_THEME: OptionTheme = { palette: CHART_PALETTES[0]!.colors, text: "#1f2937", muted: "#6b7280", grid: "#e5e7eb", good: "#15803d", bad: "#b91c1c" };
const MAX_OPTION_JSON = 80_000;

/** The table a visual showed, and (for a family that has a picture) the picture's option, so a file can hold either. */
export function dataVisualTable(m: DataVisualModel): DataTableSnapshot {
  // A map is a table in a file: the facility's name, never the id it was matched to.
  const names = new Map((m.map?.places ?? []).map((p) => [p.id, p.name]));
  const columns = m.table.columns.filter((c) => c.id !== "_place_id" || !m.table.columns.some((x) => x.id === "facility")).slice(0, 9);
  const notes = [...m.table.notes, ...(m.table.rows.length > FIGURE_ROWS ? [`First ${FIGURE_ROWS} of ${m.table.rows.length} rows.`] : [])];
  return {
    columns: columns.map((c) => ({ label: c.id === "_place_id" ? "Place" : c.label, numeric: c.role !== "DIMENSION" && c.id !== "_place_id" })),
    rows: m.table.rows.slice(0, FIGURE_ROWS).map((r) => columns.map((c) => { const v = (r as Record<string, unknown>)[c.id]; return typeof v === "number" || typeof v === "string" ? (c.id === "_place_id" ? names.get(v as string) ?? v : v) : null; })),
    notes,
    ...(BAR_FAMILIES.has(m.family) && columns.some((c) => c.role !== "DIMENSION") ? { bars: true } : {}),
    ...pictureOf(m),
    ...figureOf(m),
  };
}

export function dataCompletenessTable(m: DataCompletenessModel): DataTableSnapshot {
  const periods = m.periods.slice(-6);
  return {
    columns: [{ label: m.unitLabel, numeric: false }, ...periods.map((p) => ({ label: p, numeric: false }))],
    rows: m.groups.slice(0, FIGURE_ROWS).map((g) => [g, ...periods.map((p) => { const x = m.cells.find((q) => q.group === g && q.period === p); return x ? `${x.reported}/${x.expected}` : null; })]),
    notes: [],
  };
}

export function dataDriversTable(m: DataDriversModel): DataTableSnapshot {
  return { columns: [{ label: m.outcome || "Finding", numeric: false }], rows: m.results.map((x) => [x.status === "RANKED" ? x.sentence : x.reason]), notes: [] };
}

function pictureOf(m: DataVisualModel): { option: Record<string, unknown> } | Record<string, never> {
  if (!BAR_FAMILIES.has(m.family) || visualFamilyDef(m.family)?.picture === "OTHER") return {};
  try {
    const option = JSON.parse(JSON.stringify(dataVisualOption(m, FILE_OPTION_THEME)).replace(/Score \(%\): /g, "")) as Record<string, unknown>;
    // A page cannot be paged through: every legend entry is written out and wraps.
    const plain = (l: unknown): unknown => (l && typeof l === "object" ? { ...(l as Record<string, unknown>), type: "plain" } : l);
    if (option.legend) {
      const grid = (Array.isArray(option.grid) ? option.grid[0] : option.grid) as Record<string, unknown> | undefined;
      option.grid = { ...(grid ?? {}), containLabel: true, bottom: 96 };
    }
    if (option.legend) option.legend = Array.isArray(option.legend) ? option.legend.map(plain) : plain(option.legend);
    return JSON.stringify(option).length <= MAX_OPTION_JSON ? { option } : {};
  } catch { return {}; }
}

/** A card shows one figure: the first measure of the first row, or nothing reported. */
function figureOf(m: DataVisualModel): { figure: { value: number | null; label: string } } | Record<string, never> {
  if (m.family !== "CARD") return {};
  const col = m.table.columns.find((c) => c.role !== "DIMENSION");
  if (!col) return {};
  const v = (m.table.rows[0] as Record<string, unknown> | undefined)?.[col.id];
  return { figure: { value: typeof v === "number" && Number.isFinite(v) ? v : null, label: m.title ?? col.label } };
}
