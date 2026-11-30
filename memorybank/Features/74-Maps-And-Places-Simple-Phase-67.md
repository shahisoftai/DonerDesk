# Maps and Places made simpler, and the facility registry — Phase 67 (DonorDesk Version 4.01, 2026-11-30)

Plan and results: [`imp/phase67-maps-places-simple.md`](../imp/phase67-maps-places-simple.md). Rules for code: AGENTS.md (Phase 67). Support: `how-to-keep-details-about-your-facilities`, and updates to `choose-where-you-work`, `set-up-your-places-list`, `see-your-work-on-a-map`, `pin-a-place-on-the-map`.

## What a person gets
- **Where we work (organisation) has a map** above its table (the Home portfolio map, reused), plain level names (**Provinces / states**, **Districts / counties**, **Sub-districts**, **Sites**), one sentence under it instead of codes, and a **Facilities** button.
- **Facility registry.** An administrator chooses the details kept about each facility (text, number, yes/no, one of a list, date), for every facility or chosen kinds (**Manage places → Facility details to keep**; a starting list per sector is one pick). A facility's page has **Kind of facility** and **Facility details**. **Where we work → Facilities** lists every facility with a column per detail, filters (kind, search, only incomplete) and how complete each record is, and a spreadsheet goes out and comes back (checked first; any bad row blocks the whole sheet and names its row). The Add-place form offers the kind when **A facility** is ticked.
- **An empty map walks you through it:** **Set up your map in three steps** (choose where you work, choose which numbers are recorded by place, enter a figure for each place) with done / next / later and the one button for the next step. Only at the top level and only for signed-in people.
- **Maps open sooner** (library and boundary catalogue start with the page): median to the map canvas about 3.5 s to 3.1 s cold; total settle unchanged (about 5.3 s); the 2.5 s target is not met.
- **Drawing an outline** is reliable: the buttons wait until the drawing layer is ready and say so; the drawing map is taller on large screens.
- **Honest edge cases:** an archived or no-longer-visible project says so in a sentence; drilling into a place with no figures below it keeps the map and its way back; a shared map with no figures says so and never shows set-up steps; the "add codes under Manage places" hint is hidden from share-link visitors.
- **Boundary tiles fixed:** all 88 district / sub-district tile files were SQLite files named `.pmtiles` and could not be read; they are now real PMTiles (runbook `docs/runbooks/boundary-tiles.md`).
- **Translations:** French, Spanish and Arabic for every new and rewritten string (drafts, no native reviewer).

## Where the code is
- Domain (pure): `packages/domain/src/contexts/places/facility-registry.ts` (`FIELD_KIND_DEFS`, `facilityFieldListProblems`, `fieldsFor`, `checkFacilityAttributes`, `facilityRegistry`, `facilityRegistryCsv`, `parseFacilitySheet`), `map-readiness.ts` (`mapSetupSteps`), `place.ts` (`attributes`).
- Application: `use-cases/places/facility-registry.ts` (`GetFacilityRegistryHandler`, `SaveFacilityFieldsHandler`, `SetFacilityDetailsHandler`, `ImportFacilitySheetHandler`), port `IFacilityFieldRepository`.
- Infrastructure: `repositories/facility-fields.ts`; `Place.attributesJson`, `Organization.facilityFieldsJson` (migration `20261201090000_facility_registry`).
- API (all in `RULES`): `GET /v1/organization/facility-registry` (`project.view`), `PUT /v1/organization/facility-fields` (`org.manage`), `PUT /v1/places/:id/facility-details` (`project.edit`), `POST /v1/organization/facility-registry/import` (`project.edit`).
- Web: `features/places/` (`FacilityFieldsCard`, `FacilityDetailsForm`, `FacilityRegistryView`, `domain/facility-view.ts`), `app/(portal)/where-we-work/facilities`, `features/maps/presentation/` (`MapReadinessCard`, `AreaDrawer`, `ResultsMap`, `MapExplorer`).

## Checks
- Domain 12, application handlers 11, web unit guards, `test:maps` harness 46/46, live checks in a visible browser on the test tenant: `test:places-registry` 7/7, `test:places-drawing` 6/6 (Sites, To confirm, drawing, share link made, opened signed-out, withdrawn), `test:where-we-work` 4/4, `test:simple-maps` 4/4.

## Not built
- A facility attribute is not read by any report writer, chart or dashboard (by design for now); facility details are not in the offline pack; bulk import takes a CSV/TSV, not .xlsx; native review of the translations; first-map load below 2.5 s.
