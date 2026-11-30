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

## Built and verified (2026-11-30; releases 20261130135946, 20261130150111, 20261130190801, 20261130194351)
- **Typed facility registry** (migration `20261201090000_facility_registry`, additive; `/ready` requires `Place.attributesJson`, `Organization.facilityFieldsJson`): `contexts/places/facility-registry.ts` (one table of field kinds: text, number, yes/no, one-of-a-list, date; a number must be unambiguous; empty removes; a field applies to every facility or chosen kinds); handlers `GetFacilityRegistry`, `SaveFacilityFields` (org.manage), `SetFacilityDetails` (project.edit), `ImportFacilitySheet` (check, then all-or-nothing apply); pages `/where-we-work/facilities`, the details card on Manage places, the details and kind of facility on a place's page, kind of facility on the Add-place form. Spreadsheet out and back uses the same columns.
- **Map**: library and boundary catalogue start when the explorer opens (not after figures arrive); manifest preload. Measured cold cache, median time to the map canvas 3.5 s -> 3.1 s; settle time unchanged (~5.3 s). The 2.5 s target is **not** met; the rest is page JS and server rendering.
- **Guided setup**: an empty map shows three steps (done / next / later) with the one action.
- **Fixes found by the live walk**: drawing buttons were pressed but dead when clicked before the drawing layer was ready (now disabled with a note until ready; the pressed mode is applied when ready); the drawing map was 288 px (now 416 px on larger screens); share links showed visitors "add codes under Manage places".
- **Translations**: fr/es/ar for the three rewritten map lines and every new string (drafts, no native reviewer).
- **Live checks** (visible browser, test tenant): `test:places-registry` 7/7, `test:places-drawing` 6/6 (Sites, To confirm, drawing, share link made, opened signed-out, withdrawn), `test:where-we-work` 4/4, `test:simple-maps` 4/4.
- **Known, not fixed**: an archived project's map shows a raw red "Project not found"; `tests/harness/maps-v2` (`test:maps`) no longer builds a map in its fixture (stale since Phase 49; stubs for the newer actions were added, the fixture still needs repair); two architecture-boundary checks about canvas files and `my-assignments.ts` fail on files outside this phase.
- **Later in the same day (releases `20261130190801`, `20261130194351`, `20261130214116`, `20261130220110`):** the kind of facility selector (facility page, Add-place form); drawing buttons wait for the drawing layer; taller drawing map; the Manage-places hint hidden on share links; archived-project and shared-map sentences; set-up steps only at the top level (found by drilling into Turkana's districts live); a plain-language walkthrough for an empty map.
- **Found by repairing `test:maps`:** every boundary tile file was SQLite named `.pmtiles` (88 of 88, production too). Root cause: the build wrote `*.pmtiles.tmp`. All converted, script fixed, files and manifest synced. Runbook `docs/runbooks/boundary-tiles.md`.
- **Architecture checks:** `my-assignments.ts` no longer imports server code, `CanvasWorkspace.tsx` is under 300 lines (a `workspace-panels.ts` barrel), `to-widgets.ts` no longer compares a block kind; 26 of 27 pass, the last fails only on the owner's uncommitted data-table edits.
- **Process note:** see Fixes.md (2026-11-30) and AGENTS.md (Phase 67, git hygiene).

