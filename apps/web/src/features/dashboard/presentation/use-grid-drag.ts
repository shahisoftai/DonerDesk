"use client";

import { useRef, type PointerEvent as ReactPointerEvent } from "react";
import { GRID_COLS, GRID_ROW, moveBox, resizeBox, settleGrid, type GridLayout, type GridPanel } from "../domain/home-grid";

/**
 * Pointer dragging and resizing for the Home grid. A gesture is always recomputed from the layout it began with, so dragging back returns
 * exactly where it was. Nothing is saved here: the caller owns the layout and is told every step.
 */
export function useGridDrag(opts: { enabled: boolean; layout: GridLayout; gridWidth: () => number; onChange: (next: GridLayout, active: GridPanel | null) => void }) {
  const gesture = useRef<{ key: GridPanel; mode: "move" | "resize"; sx: number; sy: number; base: GridLayout } | null>(null);

  const begin = (e: ReactPointerEvent, key: GridPanel, mode: "move" | "resize") => {
    if (!opts.enabled || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    gesture.current = { key, mode, sx: e.clientX, sy: e.clientY, base: opts.layout };
    opts.onChange(opts.layout, key);
  };
  const drag = (e: ReactPointerEvent) => {
    const g = gesture.current;
    if (!g) return;
    const dx = Math.round((e.clientX - g.sx) / (opts.gridWidth() / GRID_COLS));
    const dy = Math.round((e.clientY - g.sy) / GRID_ROW);
    const b = g.base.find((p) => p.key === g.key);
    if (!b) return;
    const moved = g.mode === "move" ? moveBox(g.base, g.key, b.x + dx, b.y + dy) : resizeBox(g.base, g.key, b.w + dx, b.h + dy);
    opts.onChange(settleGrid(moved, g.key), g.key);
  };
  const end = () => {
    const g = gesture.current;
    if (!g) return;
    gesture.current = null;
    opts.onChange(settleGrid(opts.layout, null), null);
  };
  return { begin, drag, end };
}
