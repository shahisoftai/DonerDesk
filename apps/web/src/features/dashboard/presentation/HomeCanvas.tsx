"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition, type KeyboardEvent, type ReactNode } from "react";
import { resetHomeLayoutAction, saveHomeLayoutAction } from "@/lib/actions/home-layout";
import type { HomeVariant } from "@/features/navigation/domain/role-navigation";
import { GRID_COLS, GRID_ROW, gridRows, moveBox, resizeBox, sameGrid, setGridHidden, settleGrid, toStoredGrid, type GridLayout, type GridPanel } from "../domain/home-grid";
import { GRID_COPY, PANEL_HEADER } from "../domain/home-grid-copy";
import { useGridDrag } from "./use-grid-drag";

export interface HomeCanvasPanel { readonly key: GridPanel; readonly node: ReactNode }

/**
 * The body of Home: every part is a tile on a 12-column grid. Seen normally it is the page; with "Customise Home" the same page becomes the
 * editor (drag a title bar, resize from the corner, hide with the cross). Nothing is saved until Save; a refused save keeps the person's edit.
 * Under 700 px the tiles stack in reading order and nothing can be dragged.
 */
export function HomeCanvas({ variant, initial, version, panels }: { variant: HomeVariant; initial: GridLayout; version: string | null; panels: ReadonlyArray<HomeCanvasPanel> }) {
  const router = useRouter();
  const nodes = useMemo(() => new Map(panels.map((p) => [p.key, p.node])), [panels]);
  const start = useMemo(() => settleGrid(initial.filter((p) => nodes.has(p.key)), null), [initial, nodes]);
  const [layout, setLayout] = useState<GridLayout>(start);
  const [saved, setSaved] = useState<GridLayout>(start);
  const [editing, setEditing] = useState(false);
  const [live, setLive] = useState<GridPanel | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [width, setWidth] = useState(1200);
  const [pending, startTransition] = useTransition();
  const gridRef = useRef<HTMLDivElement>(null);
  const focusKey = useRef<GridPanel | null>(null);

  useEffect(() => { if (!editing) { setLayout(start); setSaved(start); } }, [start, editing]);
  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el); setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (!focusKey.current) return;
    gridRef.current?.querySelector<HTMLElement>(`[data-key="${focusKey.current}"] [data-bar]`)?.focus();
    focusKey.current = null;
  });

  const drag = useGridDrag({ enabled: editing, layout, gridWidth: () => gridRef.current?.clientWidth ?? width, onChange: (next, active) => { setLayout(next); setLive(active); } });
  const colW = width / GRID_COLS;
  const shown = layout.filter((p) => !p.hidden);
  const hidden = layout.filter((p) => p.hidden);
  const changed = !sameGrid(layout, saved);
  const stacked = [...shown].sort((a, b) => a.y - b.y || a.x - b.x);

  const open = () => { setSaved(layout); setEditing(true); setMessage(null); };
  const cancel = () => { setLayout(saved); setEditing(false); setMessage(null); };
  const save = () => startTransition(async () => {
    const r = await saveHomeLayoutAction({ variant, layout: toStoredGrid(layout), expectedUpdatedAt: version });
    if (!r.ok) { setMessage(r.error.message); return; }
    setEditing(false); setMessage(null);
    router.refresh();
  });
  const reset = () => startTransition(async () => {
    const r = await resetHomeLayoutAction(variant);
    if (!r.ok) { setMessage(GRID_COPY.resetFailed); return; }
    setEditing(false); setMessage(null);
    router.refresh();
  });

  const onKey = (e: KeyboardEvent, key: GridPanel) => {
    const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key];
    if (!editing || !d) return;
    e.preventDefault();
    const p = layout.find((q) => q.key === key)!;
    focusKey.current = key;
    setLayout(settleGrid(e.shiftKey ? resizeBox(layout, key, p.w + d[0], p.h + d[1]) : moveBox(layout, key, p.x + d[0], p.y + d[1]), key));
  };

  return (
    <section aria-label="Home" className="space-y-3">
      <div className="flex flex-wrap items-center justify-end gap-2">
        {message && <p role="alert" className="me-auto text-sm text-danger-600 dark:text-danger-400">{message}</p>}
        {editing && <button type="button" className="btn-secondary" disabled={pending} onClick={reset}>{GRID_COPY.reset}</button>}
        {editing && <button type="button" className="btn-secondary" disabled={pending} onClick={cancel}>{GRID_COPY.cancel}</button>}
        {editing
          ? <button type="button" className="btn-primary" disabled={!changed || pending} onClick={save}>{pending ? GRID_COPY.saving : GRID_COPY.save}</button>
          : <button type="button" className="btn-secondary" onClick={open}>{GRID_COPY.open}</button>}
      </div>
      {editing && <p className="hidden rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-800 dark:bg-brand-500/15 dark:text-brand-100 min-[700px]:block">{GRID_COPY.hint}</p>}
      {editing && hidden.length > 0 && (
        <div className="hidden flex-wrap items-center gap-2 min-[700px]:flex">
          <span className="text-sm text-slate-500 dark:text-slate-400">{GRID_COPY.hidden}</span>
          {hidden.map((p) => <button key={p.key} type="button" className="btn-secondary" onClick={() => setLayout(setGridHidden(layout, p.key, false))}>+ {PANEL_HEADER[p.key].title}</button>)}
        </div>
      )}
      <div ref={gridRef} className="relative max-[699px]:flex max-[699px]:flex-col max-[699px]:gap-4" style={{ height: width >= 700 ? gridRows(layout) * GRID_ROW : undefined }}>
        {(width >= 700 ? shown : stacked).map((p) => {
          const head = PANEL_HEADER[p.key];
          const wide = width >= 700;
          return (
            <div
              key={p.key} data-key={p.key}
              className={`${wide ? "absolute p-1.5" : ""} ${live === p.key ? "z-10" : "transition-[left,top,width,height] duration-150 motion-reduce:transition-none"}`}
              style={wide ? { left: p.x * colW, top: p.y * GRID_ROW, width: p.w * colW, height: p.h * GRID_ROW } : undefined}
            >
              <section aria-label={head.title} className={`flex h-full min-h-0 flex-col overflow-hidden rounded-xl border bg-[var(--tile-bg)] shadow-sm ${editing ? "border-dashed border-brand-400" : "border-[var(--tile-border)]"} ${live === p.key ? "border-solid shadow-xl" : ""}`}>
                <header
                  data-bar tabIndex={editing && wide ? 0 : -1}
                  aria-label={editing && wide ? `${head.title}. Arrow keys move, Shift plus arrows resize.` : undefined}
                  className={`flex min-h-[38px] touch-none items-center gap-2 border-b border-[var(--tile-border)] bg-[var(--tile-header-bg)] px-3 py-1.5 ${editing && wide ? (live === p.key ? "cursor-grabbing" : "cursor-grab") : ""}`}
                  onPointerDown={wide ? (e) => { if (!(e.target as HTMLElement).closest("button,a")) drag.begin(e, p.key, "move"); } : undefined}
                  onPointerMove={drag.drag} onPointerUp={drag.end} onPointerCancel={drag.end}
                  onKeyDown={(e) => onKey(e, p.key)}
                >
                  {editing && wide && <span aria-hidden="true" className="text-slate-400">⠿</span>}
                  <h2 className="min-w-0 flex-1 truncate text-sm font-semibold text-[var(--tile-title)]">{head.title}</h2>
                  {!editing && head.href && <Link href={head.href} className="shrink-0 text-xs font-medium text-brand-700 hover:underline dark:text-brand-300">{head.linkLabel ?? "Open →"}</Link>}
                  {editing && wide && <button type="button" aria-label={`Hide ${head.title}`} className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-slate-600 hover:bg-black/10 dark:text-slate-300 dark:hover:bg-white/10" onClick={() => setLayout(setGridHidden(layout, p.key, true))}>✕</button>}
                </header>
                <div className="home-tile-body min-h-0 flex-1 overflow-auto p-3">{nodes.get(p.key)}</div>
              </section>
              {editing && wide && (
                <div
                  aria-hidden="true" className="absolute bottom-2 right-2 h-5 w-5 cursor-nwse-resize touch-none rounded-br-lg border-b-[3px] border-r-[3px] border-brand-500"
                  onPointerDown={(e) => drag.begin(e, p.key, "resize")} onPointerMove={drag.drag} onPointerUp={drag.end} onPointerCancel={drag.end}
                />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
