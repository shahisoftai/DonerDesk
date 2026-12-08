import test from "node:test";
import assert from "node:assert/strict";
import { HOME_TILES, HOME_TILES_BY_VARIANT } from "../../src/features/dashboard/domain/home-tiles.ts";
import { PANEL_HEADER } from "../../src/features/dashboard/domain/home-grid-copy.ts";
import {
  GRID_COLS, GRID_DEFAULT_ORDER, PANEL_GRID, defaultGrid, fitBox, gridPanelsFor, moveBox, resizeBox, resolveGrid, setGridHidden, settleGrid, toStoredGrid, type GridLayout,
} from "../../src/features/dashboard/domain/home-grid.ts";

const overlap = (a: GridLayout[number], b: GridLayout[number]) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const noOverlaps = (l: GridLayout) => { const s = l.filter((p) => !p.hidden); for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) assert.ok(!overlap(s[i]!, s[j]!), `${s[i]!.key} overlaps ${s[j]!.key}`); };

test("every Home part has a size, a place in the default order and a title", () => {
  assert.deepEqual([...Object.keys(PANEL_GRID)].sort(), [...HOME_TILES].sort());
  assert.deepEqual([...GRID_DEFAULT_ORDER].sort(), [...HOME_TILES].sort());
  assert.deepEqual([...Object.keys(PANEL_HEADER)].sort(), [...HOME_TILES].sort());
});

test("the default grid shows exactly what the role shows, with no overlap and inside the grid", () => {
  for (const v of ["DIRECTOR", "MANAGER", "FIELD", "GRANTS", "COMPLIANCE"] as const) {
    const g = defaultGrid(v);
    assert.deepEqual(g.map((p) => p.key).sort(), [...HOME_TILES_BY_VARIANT[v]].sort());
    noOverlaps(g);
    for (const p of g) assert.ok(p.x >= 0 && p.x + p.w <= GRID_COLS && !p.hidden);
  }
});

test("a move keeps the moved panel where it was dropped and pushes the others out of the way", () => {
  const g = defaultGrid("DIRECTOR");
  const moved = settleGrid(moveBox(g, "HEADLINES", 0, 0), "HEADLINES");
  const h = moved.find((p) => p.key === "HEADLINES")!;
  assert.equal(h.y, 0);
  noOverlaps(moved);
});

test("a resize never goes below the smallest size or past the right edge", () => {
  const g = defaultGrid("DIRECTOR");
  const p = resizeBox(g, "MAP", 1, 1).find((q) => q.key === "MAP")!;
  assert.equal(p.w, PANEL_GRID.MAP.minW); assert.equal(p.h, PANEL_GRID.MAP.minH);
  const q = resizeBox(g, "MAP", 99, 5).find((r) => r.key === "MAP")!;
  assert.ok(q.x + q.w <= GRID_COLS);
  assert.deepEqual(fitBox("MAP", { x: 50, y: -3, w: 99, h: 0 }), { x: 0, y: 0, w: 12, h: PANEL_GRID.MAP.minH });
});

test("hiding frees the space, showing again puts the panel at the bottom", () => {
  const g = defaultGrid("DIRECTOR");
  const hid = setGridHidden(g, "RISKS", true);
  assert.ok(hid.find((p) => p.key === "RISKS")!.hidden);
  const back = setGridHidden(hid, "RISKS", false);
  assert.ok(!back.find((p) => p.key === "RISKS")!.hidden);
  noOverlaps(back);
});

test("a stored layout can never reveal a part the role does not show, and unknown or repeated entries are skipped", () => {
  const stored = [{ key: "GRANTS", span: 6, hidden: false, x: 0, y: 0, w: 6, h: 5 }, { key: "NOPE", span: 6, hidden: false, x: 0, y: 0, w: 6, h: 5 }, { key: "RISKS", span: 4, hidden: false, x: 0, y: 0, w: 4, h: 4 }, { key: "RISKS", span: 4, hidden: false, x: 4, y: 0, w: 4, h: 4 }];
  const g = resolveGrid("MANAGER", stored);
  assert.ok(!g.some((p) => p.key === "GRANTS"));
  assert.equal(g.filter((p) => p.key === "RISKS").length, 1);
  assert.deepEqual(g.map((p) => p.key).sort(), gridPanelsFor("MANAGER").sort());
  noOverlaps(g);
});

test("a layout saved before the grid (order and width only) is read into boxes in its order, keeping hidden panels hidden", () => {
  const legacy = [{ key: "RISKS", span: 12, hidden: false }, { key: "FUNDING", span: 8, hidden: true }, { key: "MAP", span: 6, hidden: false }];
  const g = resolveGrid("DIRECTOR", legacy);
  assert.ok(g.find((p) => p.key === "FUNDING")!.hidden);
  assert.equal(g.find((p) => p.key === "RISKS")!.w, 12);
  assert.ok(g.findIndex((p) => p.key === "RISKS") < g.findIndex((p) => p.key === "MAP"));
  noOverlaps(g);
});

test("unreadable input is the default", () => {
  for (const bad of [null, undefined, 5, "x", [], [1, 2], {}]) assert.deepEqual(resolveGrid("DIRECTOR", bad), defaultGrid("DIRECTOR"));
});

test("a stored grid round-trips, and its width stays one the older reader knows", () => {
  const g = defaultGrid("DIRECTOR");
  const stored = toStoredGrid(g);
  assert.ok(stored.every((e) => [4, 6, 8, 12].includes(e.span)));
  assert.deepEqual(resolveGrid("DIRECTOR", stored), g);
});
