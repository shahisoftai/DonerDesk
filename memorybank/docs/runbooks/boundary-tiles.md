# Boundary tiles (districts and sub-districts) — runbook

**DonorDesk Version 4.01** · written 2026-11-30 (Phase 67)

Levels 2–4 of a country's boundaries are served as vector tiles where the catalogue says so: `<ISO>/ADM<n>.pmtiles` (outlines and `ref` only, never a value) plus `<ISO>/ADM<n>.index.json`, named in `manifest.json` (`tiles`, `index`). The map's reader (`TiledBoundarySource`, the PMTiles protocol) reads them by byte range.

## The failure that happened (2026-11-30) and how to check for it
All 88 tile files were **SQLite (mbtiles)** files with a `.pmtiles` name, so the reader threw *Wrong magic number for PMTiles archive*. Cause: `scripts/maps/build-boundary-tiles.mjs` wrote tippecanoe's output to `<file>.pmtiles.tmp`, and tippecanoe picks the format from the **file ending**.
- Check a file: `head -c 7 <file>` must print `PMTiles` (`SQLite` means the format is wrong).
- Check everything locally: `for f in apps/web/public/geo/*/ADM*.pmtiles; do [ "$(head -c 7 $f)" = PMTiles ] || echo $f; done`.
- Check production: the same loop in `/opt/donordesk/shared/geo`, or `curl -s -r 0-6 https://donordesk.online/geo/<ISO>/ADM<n>.pmtiles` (answers `PMTiles`).
- Repair a bad file: `pmtiles convert <file> <out>.pmtiles` (go-pmtiles; `~/.local/bin/pmtiles` on the dev box), then replace it.
- The build script now writes `*.tmp.pmtiles` and refuses an output whose first bytes are not `PMTiles`.

## Shipping boundary files
1. Build or repair locally (`build-admin-boundaries.mjs`, `build-ocha-boundaries.mjs`, then `build-boundary-tiles.mjs`).
2. **Bump `manifest.generatedAt`** (the build scripts do; by hand when you only replaced files). Every `/geo` address carries `?v=<generatedAt>` and nginx caches a versioned address for a year, so without a new stamp a browser keeps the old (possibly bad) file.
3. `DRY_RUN=1 scripts/sync-geo.sh`, read it, then `scripts/sync-geo.sh`. It sends the files first and the manifest last. **If the last step prints an rsync error, check the manifest on the host** (`head -c 120 /opt/donordesk/shared/geo/manifest.json`); on 2026-11-30 the manifest step failed once and had to be sent directly (`rsync -a --no-owner --no-group manifest.json contabo:/opt/donordesk/shared/geo/manifest.json`, then `chown donordesk:donordesk`).
4. Not part of a release: `deploy-fast.sh` excludes `geo` and `tiles`.

## Facility registry migration (same release)
`20261201090000_facility_registry` adds `Organization.facilityFieldsJson` and `Place.attributesJson` (additive). Applied 2026-11-30 after a fresh `donordesk-backup.service` run, with `prisma migrate deploy` from `/opt/donordesk/app/packages/infrastructure` using `DATABASE_ADMIN_URL`, before the code. `/ready` requires both columns. No row-level-security change (no new table).
