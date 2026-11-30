# Phase 67 — Maps and Places, simple for every level of user (2026-11-30, branch 0026-simpler-project)

Source: the 2026-11-30 audit (code + DevResults/ActivityInfo comparison) and a live walk on the test tenant (visible browser, DEMO-16, production).

## Live findings (before any change)
| # | Finding | Evidence |
|---|---|---|
| L1 | Backend healthy: `/ready` ok, geo manifest and PMTiles served (200/206 < 40 ms), no API errors in the last 2 h | ssh contabo |
| L2 | Project Places page and project map work (5 areas, 5 of 5 figures, Kenya choropleth drawn) | screenshots |
| L3 | Live checks `simple-maps.mjs` 2 of 4 failed: they test wording Phase 56 replaced ("Record one figure for each place", "areas of … are in your places list"); the product is fine, the checks are stale | run |
| L4 | Organisation "Where we work" is a table only: no map, though Home already has one | screenshot |
| L5 | Jargon a new user meets: "1 records at a place above this level", "Places matched … by name only … add their codes", "Number of activities · ✓ places with a figure", "Level shown: province", "This device cannot draw maps" (no reason, no fix) | screens |
| L6 | A browser without WebGL gets a table fallback (correct) but the message does not say why or what to do | map page |

## Plan (one batch, no schema change, no migration)
- **67.1 Org map**: Where we work shows the portfolio map (the Home component) above the table; a failed read hides only the map.
- **67.2 Plain words**: one sentence per status line, no codes: level tabs say "Provinces / states", "Districts / counties"; "records above this level" becomes a sentence that says what to do; map footers and legend rewritten; the no-WebGL message names the cause (graphics acceleration off) and says the table has the same figures.
- **67.3 Live checks repaired and extended**: `simple-maps.mjs` reads the current screens; new `where-we-work.mjs` checks the org map, the level tabs and the plain sentences; both run in a visible browser.
- Not in this batch (kept in the backlog, each needs its own design): a typed facility registry (ActivityInfo parity), first-map load time, native review of translations (fr/es/ar copy for changed English lines is updated by hand and is a draft).

## Rules kept
Reads only; a missing figure is never 0; nothing guessed; one component reused, not copied; copy in the catalogue where it already lives.
