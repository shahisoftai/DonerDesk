/**
 * Home as a free grid. Pure: no React, no clock, no storage.
 *
 * Every Home part (the arranged panels and the three that used to sit above them) is a box on a 12-column grid: x, y, width, height in
 * grid cells. A layout stores positions and a hidden flag, never data, and it can only move or hide what the role already shows
 * (`HOME_TILES_BY_VARIANT` stays the rule for visibility). A stored layout from before the grid (order and width only) is read once into
 * boxes, so nobody loses their arrangement; anything unreadable falls back to the default.
 */
import type { HomeVariant } from "../../navigation/domain/role-navigation.ts";
import { HOME_TILES, HOME_TILES_BY_VARIANT, type HomeTile } from "./home-tiles.ts";
import { resolveLayout } from "./home-layout.ts";

export const GRID_COLS = 12;
/** Height of one grid row, in pixels. */
export const GRID_ROW = 40;
const MAX_ROWS = 400;

export type GridPanel = HomeTile;
export interface GridBox { readonly x: number; readonly y: number; readonly w: number; readonly h: number }
export interface GridPlacement extends GridBox { readonly key: GridPanel; readonly hidden: boolean }
export type GridLayout = ReadonlyArray<GridPlacement>;

interface PanelSize { readonly w: number; readonly h: number; readonly minW: number; readonly minH: number }
const size = (w: number, h: number, minW = 3, minH = 2): PanelSize => ({ w, h, minW, minH });

/** One row per part; exhaustive over `HomeTile`, so a new part cannot be added without deciding its size. */
export const PANEL_GRID: Readonly<Record<GridPanel, PanelSize>> = {
  NEEDS_YOU: size(12, 3, 4, 3),
  PINNED: size(6, 4, 3, 2),
  BOOKMARKS: size(4, 8, 3, 2),
  HEADLINES: size(12, 5, 4, 3),
  PROJECT_HEALTH: size(8, 6, 4, 4),
  FUNDING: size(4, 8, 3, 3),
  MAP: size(8, 13, 3, 5),
  BREAKDOWNS: size(4, 9, 3, 4),
  UPCOMING_REPORTS: size(4, 8, 3, 3),
  PIPELINE: size(4, 8, 3, 3),
  RISKS: size(4, 8, 3, 3),
  RESULTS: size(4, 8, 3, 3),
  YOUR_WORK: size(4, 8, 3, 3),
  DELIVERY: size(4, 10, 3, 3),
  DATA_EVIDENCE: size(4, 8, 3, 3),
  NOTIFICATIONS: size(4, 8, 3, 3),
  GRANTS: size(6, 8, 3, 3),
  QUICK_LINKS: size(12, 4, 3, 2),
};

/**
 * Where each part starts in the default arrangement (column and row). The core of it is the layout a manager arranged and chose as the default
 * (2026-12-08); parts it had no data for follow below. A part with nothing to show leaves no tile and the rest settle upward, so these rows are
 * a reading order more than fixed positions.
 */
const DEFAULT_ORIGIN: Readonly<Record<GridPanel, { x: number; y: number }>> = {
  NEEDS_YOU: { x: 0, y: 0 },
  HEADLINES: { x: 0, y: 0 },
  MAP: { x: 0, y: 5 },
  BREAKDOWNS: { x: 8, y: 5 },
  DELIVERY: { x: 8, y: 14 },
  PROJECT_HEALTH: { x: 0, y: 18 },
  QUICK_LINKS: { x: 0, y: 24 },
  RESULTS: { x: 0, y: 28 },
  DATA_EVIDENCE: { x: 4, y: 28 },
  BOOKMARKS: { x: 8, y: 28 },
  FUNDING: { x: 0, y: 36 },
  UPCOMING_REPORTS: { x: 4, y: 36 },
  RISKS: { x: 8, y: 36 },
  PIPELINE: { x: 0, y: 44 },
  YOUR_WORK: { x: 4, y: 44 },
  NOTIFICATIONS: { x: 8, y: 44 },
  PINNED: { x: 0, y: 52 },
  GRANTS: { x: 6, y: 52 },
};

/** Reading order of the default arrangement; also breaks ties when two parts start in the same cell. */
export const GRID_DEFAULT_ORDER: ReadonlyArray<GridPanel> = [
  "NEEDS_YOU", "HEADLINES", "MAP", "BREAKDOWNS", "DELIVERY", "PROJECT_HEALTH", "QUICK_LINKS", "RESULTS", "DATA_EVIDENCE", "BOOKMARKS",
  "FUNDING", "UPCOMING_REPORTS", "RISKS", "PIPELINE", "YOUR_WORK", "NOTIFICATIONS", "PINNED", "GRANTS",
];

export const isGridPanel = (k: unknown): k is GridPanel => typeof k === "string" && (HOME_TILES as ReadonlyArray<string>).includes(k);
/** The parts a variant may show, in default order. */
export const gridPanelsFor = (variant: HomeVariant): GridPanel[] => GRID_DEFAULT_ORDER.filter((k) => HOME_TILES_BY_VARIANT[variant].has(k));

const hit = (a: GridBox, b: GridBox) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** A box held inside the grid and above its panel's smallest size. */
export function fitBox(key: GridPanel, b: GridBox): GridBox {
  const s = PANEL_GRID[key];
  const w = clamp(Math.round(b.w), s.minW, GRID_COLS);
  const h = clamp(Math.round(b.h), s.minH, MAX_ROWS);
  return { x: clamp(Math.round(b.x), 0, GRID_COLS - w), y: clamp(Math.round(b.y), 0, MAX_ROWS), w, h };
}

/**
 * Settles a layout: the panel being moved keeps its place, every other shown panel falls to the highest free row at its own column, in
 * reading order. Deterministic, so a drag is always recomputed from where it began. Hidden panels are left untouched.
 */
export function settleGrid(layout: GridLayout, fixedKey: GridPanel | null): GridLayout {
  const shown = layout.filter((p) => !p.hidden);
  const placed: GridPlacement[] = [];
  const out = new Map<GridPanel, GridPlacement>();
  const fixed = fixedKey ? shown.find((p) => p.key === fixedKey) : undefined;
  if (fixed) { placed.push(fixed); out.set(fixed.key, fixed); }
  for (const p of shown.filter((q) => q !== fixed).sort((a, b) => a.y - b.y || a.x - b.x)) {
    let c: GridPlacement = { ...p, y: 0 };
    while (placed.some((o) => hit(c, o))) c = { ...c, y: c.y + 1 };
    placed.push(c); out.set(c.key, c);
  }
  return layout.map((p) => out.get(p.key) ?? p);
}

/** Lays parts side by side in the given order, wrapping at the right edge, then settles. */
function pack(keys: ReadonlyArray<GridPanel>, hidden: ReadonlySet<GridPanel> = new Set(), sizes: Partial<Record<GridPanel, { w: number; h: number }>> = {}): GridLayout {
  let x = 0, y = 0, rowH = 0;
  const out: GridPlacement[] = keys.map((key) => {
    const w = sizes[key]?.w ?? PANEL_GRID[key].w, h = sizes[key]?.h ?? PANEL_GRID[key].h;
    if (x + w > GRID_COLS) { x = 0; y += rowH; rowH = 0; }
    const p = { key, x, y, w, h, hidden: hidden.has(key) };
    x += w; rowH = Math.max(rowH, h);
    return p;
  });
  return settleGrid(out, null);
}

export const defaultGrid = (variant: HomeVariant): GridLayout =>
  settleGrid(gridPanelsFor(variant).map((key) => ({ key, ...DEFAULT_ORIGIN[key], w: PANEL_GRID[key].w, h: PANEL_GRID[key].h, hidden: false })), null);

const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const SPAN_W: Readonly<Record<number, number>> = { 4: 4, 6: 6, 8: 8, 12: 12 };

/**
 * Reads a stored layout for a variant. Never throws. A stored entry that is unknown, not allowed for the role or repeated is skipped; a
 * box is fitted to the grid; parts the stored value does not mention are added below, shown. A layout written before the grid (a width
 * and an order, no boxes) is packed in its stored order.
 */
export function resolveGrid(variant: HomeVariant, stored: unknown): GridLayout {
  const allowed = gridPanelsFor(variant);
  if (!Array.isArray(stored) || stored.length === 0) return defaultGrid(variant);
  const entries = stored.filter((e): e is Record<string, unknown> => typeof e === "object" && e !== null && isGridPanel((e as { key?: unknown }).key) && allowed.includes((e as { key: GridPanel }).key));
  if (entries.length === 0) return defaultGrid(variant);
  const hasBoxes = entries.every((e) => num(e.x) && num(e.y) && num(e.w) && num(e.h));
  if (!hasBoxes) {
    const legacy = resolveLayout(variant, stored);
    const fixed = allowed.filter((k) => k === "NEEDS_YOU" || k === "PINNED" || k === "BOOKMARKS");
    const sizes: Partial<Record<GridPanel, { w: number; h: number }>> = {};
    for (const p of legacy) sizes[p.key] = { w: SPAN_W[p.span] ?? PANEL_GRID[p.key].w, h: PANEL_GRID[p.key].h };
    return pack([...fixed, ...legacy.map((p) => p.key)], new Set(legacy.filter((p) => p.hidden).map((p) => p.key)), sizes);
  }
  const seen = new Set<GridPanel>();
  const out: GridPlacement[] = [];
  for (const e of entries) {
    const key = e.key as GridPanel;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ key, ...fitBox(key, { x: e.x as number, y: e.y as number, w: e.w as number, h: e.h as number }), hidden: e.hidden === true });
  }
  let bottom = out.filter((p) => !p.hidden).reduce((m, p) => Math.max(m, p.y + p.h), 0);
  for (const key of allowed) {
    if (seen.has(key)) continue;
    out.push({ key, x: 0, y: bottom, w: PANEL_GRID[key].w, h: PANEL_GRID[key].h, hidden: false });
    bottom += PANEL_GRID[key].h;
  }
  return settleGrid(out, null);
}

/** Moves a part to a cell. The move is held inside the grid. */
export const moveBox = (layout: GridLayout, key: GridPanel, x: number, y: number): GridLayout =>
  layout.map((p) => (p.key === key ? { ...p, ...fitBox(key, { ...p, x, y }) } : p));

/** Resizes a part, never below its smallest size nor past the right edge. */
export const resizeBox = (layout: GridLayout, key: GridPanel, w: number, h: number): GridLayout =>
  layout.map((p) => {
    if (p.key !== key) return p;
    const s = PANEL_GRID[key];
    return { ...p, w: clamp(Math.round(w), s.minW, GRID_COLS - p.x), h: clamp(Math.round(h), s.minH, MAX_ROWS) };
  });

/** Hides or shows a part. A part shown again goes to the bottom of the page. */
export function setGridHidden(layout: GridLayout, key: GridPanel, hidden: boolean): GridLayout {
  if (hidden) return settleGrid(layout.map((p) => (p.key === key ? { ...p, hidden: true } : p)), null);
  const bottom = layout.filter((p) => !p.hidden).reduce((m, p) => Math.max(m, p.y + p.h), 0);
  return settleGrid(layout.map((p) => (p.key === key ? { ...p, hidden: false, x: 0, y: bottom } : p)), key);
}

/** What is stored. `span` stays beside the box so a layout is still readable by the older width-only reader. */
export const toStoredGrid = (layout: GridLayout) =>
  layout.map((p) => ({ key: p.key, span: (p.w <= 5 ? 4 : p.w <= 7 ? 6 : p.w <= 10 ? 8 : 12) as 4 | 6 | 8 | 12, hidden: p.hidden, x: p.x, y: p.y, w: p.w, h: p.h }));

export const sameGrid = (a: GridLayout, b: GridLayout): boolean =>
  a.length === b.length && a.every((p, i) => { const q = b[i]!; return p.key === q.key && p.x === q.x && p.y === q.y && p.w === q.w && p.h === q.h && p.hidden === q.hidden; });

/** The height of the page in grid rows. */
export const gridRows = (layout: GridLayout): number => layout.filter((p) => !p.hidden).reduce((m, p) => Math.max(m, p.y + p.h), 1);
