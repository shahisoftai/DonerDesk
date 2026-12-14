# Pending

**DonorDesk Version 4.01**

Outstanding and in-progress items for DonorDesk. Last updated: 2026-12-13 (Phase 74 section added; Phase 59 section added 2026-11-17) (Version 4.000 section added at the top; the priority board below was audited 2026-10-22).

## ActivityInfo gaps (Phase 74) — deployed 2026-12-12/13; what is left
- Built, deployed and browser-checked: see `Features/80-ActivityInfo-Gaps-Phase-74.md` (11 of 11 live checks, `apps/web/tests/live/forms-phase74-check.mjs`). Plan with the gap list and the research: `imp/phase74-activityinfo-parity.md`.
- **Owed by the owner (decisions):** whether to **commit** the Phase 74 work (nothing is committed; the release shipped the whole working tree, including the owner's other uncommitted edits: project navigation, Ask assistant, superadmin); pricing and seat model (a cheaper view-only seat, onboarding packages), ISO 27001, a self-managed licence (business items, decided at the end); an identity provider (a test Okta/Entra/Google tenant) to unblock per-organisation SSO.
- **Host fix to finish at the source:** `/opt/donordesk/shared/api.env` line 55 (`AI_REPORTER_MODEL= deepseek-flash`, a space after `=`) is written by the app's managed LLM block (`dd-managed:LLM`); the hourly reminders script no longer breaks on it, but the line should be written correctly.
- **Not built (reasons in `Features/80` and AGENTS.md):** OAuth 2.1 for apps and MCP write tools; per-organisation SSO and identity-provider deprovisioning; permission splits (export / bulk delete / translations / billing) and custom roles (owner: no); translations of answers and native review of every new screen's wording (English only); saved import configurations; malware scanning (owner: skip).
- **Follow-ups worth doing:** read the 38 unread ActivityInfo pages listed in the plan §0 (record locks, record history, ~70 function signatures, templates) and amend the gap list; a field-officer live check of the question rules (unit-tested and built, checked only as an administrator); run the 73.7 research gate (private table across forms) before building one; look at the leftover `ZZ TEST P74` closed forms and records on the Turkana demo project (records cannot be deleted); the assistant's `check_form_design` has no live check yet; offline collection links were checked in code and unit tests, not on a phone with no signal.
- **Known limits:** a record merged away is shown as "rejected" with the note `Merged into record <id>`; an offline collection link saves answers but not photos; a rule written for field officers does not cover a project manager (say so in the rule); "Last reviewed by" is the last reviewer, not an editor (a submitted record is never edited in place); `TODAY()` is not available in form formulas.

## Maps and Places (Phase 67) — deployed 2026-11-30; what is left
- Built and deployed: see `Features/74-Maps-And-Places-Simple-Phase-67.md`.
- **Owed:** native review of the French, Spanish and Arabic strings (drafts); a read of a district / sub-district **tile** file in production (the files are valid and served; the harness reads them locally; the live drill-down was checked to district level, which uses JSON); first-map load still about 3.1 s (target 2.5 s: the rest is page scripts and server rendering).
- Not built: facility details in reports, charts, dashboards or the offline pack; .xlsx for the facility sheet; a fix for two architecture checks that fail on the owner's uncommitted data-table work (`to-infographic.ts`, `render-canvas-file.ts`); the `/articles` pages (the owner's work in progress) have no row in the route map yet.
- **Security note for the owner:** a test account's password appears in three tracked files from October (`apps/web/.demo-browser.mjs`, `.demo30-browser.mjs`, `.probe-picker.mjs`) and is in the history of branches already on GitHub. Change that password; consider removing the files and purging history.

## Simpler wizard lists and workspace (Phase 59) — deployed 2026-11-17; what is left
- Built and deployed (`20261117052426`, web only): see `Features/69-Simpler-Wizard-Lists-And-Workspace-Phase-59.md`.
- **Owed:** a check in a signed-in browser on production (wizard steps 4 and 6, Start with a document, the Overview "Next:" line, a field officer's tabs, a remembered filter, an empty page); native review of the French, Spanish and Arabic text.
- Not built: apply to all outside the wizard (frequency, places, reviewers on other pages); remembered choices on lists beyond Projects and Evidence; the review default applies when the Data entry slide is opened, not as soon as the team is set.

## Simpler setup (Phase 58) — deployed 2026-11-16; what is left
- Built: suggested indicator settings, sheet Type / Break down by, plan Repeats, multi-file start limit, delete a draft form, Setup says why, dashboard-ready note (`Features/68-Simpler-Setup-Phase-58.md`).
- Backlog (reasons in `imp/phase58-simpler-for-everyone.md`): set a repeat by hand in the wizard; a read-coverage report and adding files after the first read; asking "district or sub-area?" for an ambiguous place and treating "Khyber Pakhtunkhwa" and the boundary's "K.P." as one place; computed totals and sector form templates; editing a published form with versions; listing dashboards made at launch or from a template before they are opened; a lone work-plan CSV was read as 25 results (seen once, not investigated); whether a missing baseline should block "reportable" (product decision); role-based screens; a four-slide simple mode; plain-language labels with native review.
- The Pakistan KP demo (`scripts/demo-pak-kp-cmam/`, `verification-demo-17.md`): `run-demo.mjs` was proven phase by phase, not as one run; 44 wizard draft forms and up to three duplicate dashboards remain on DEMO-17.

## Place-first entry and the by-place sheet (Phase 57) — deployed 2026-11-16; what is left

- ~~Commit and push the branch `0025-place-tree`~~ done 2026-11-16 (`5b23891e`, `ca3d6dec`, `a2b4a87a`).
- Native review of the place-entry copy in French, Spanish and Arabic (drafts).
- Splits inside a place are entered in place-first only: no splits column in By place or the Excel file yet.
- A DB journey test for two concurrent place saves (covered today by the domain merge tests and the live check, not by an integration test).
- DEMO-16: OP1-1a and OC1a were switched to "measured per county" for the live check and left that way.

## The new UX (Version 4.000, Phase 55) — deployed 2026-11-14 to 2026-11-15; what is left
- **Built, live and checked in a signed-in browser (2026-11-15):** see `Features/66-New-UX-Version-4.md` and `imp/phase55-new-ux.md` §8–§10. Branch `0024-new-ux` and tag `v3.007` are pushed.
- **Done 2026-11-15:** evidence selection bar, **Attach the files** (upload, verify, value verified in one step), form-draft restore, GPS **Here**, the wizard's **Only what is still needed** (skipped a completed slide), stacked panels (`test:drawer`), Arabic right-to-left layout on eleven main screens (no sideways scroll, rail on the right); Cancel invite; old test users deleted; redirects removed; legal label 4.000; Version 4 navigation labels translated (`ui-labels-*.ts`).
- **Owed by the owner:** native review of the French, Spanish and Arabic text (`imp/phase55-translation-review.md`); many older screens are still English inside an Arabic page (the layout mirrors correctly).
- Automatic checks that were fixed by hand: "link vs button" misuse (F58) and "one primary button per page" (F52). A script that regenerates the marketing site's screenshots (F88) was not built (the site uses drawn illustrations).
- The host's api systemd drop-in still sets `REPORT_EDITOR_V2=1` (no longer read; harmless).
- One failing unit test not from this phase: `packages/domain/test/billing.test.mjs` "plan catalog version is stable" expects 3, catalog is 4.
- Test data: the archived project "ZZ TEST v4 checks" (`678f0d74-…`) and two archived `ZZ-TEST-evidence.png` files on DEMO-15.

## Maps hardening (Phase 49) — deployed 2026-11-10; what is left
- Fetch OCHA boundaries for Indonesia, Thailand, the Philippines and Chile (HDX stalls their zips; `build-ocha-boundaries.mjs --countries IDN,THA,PHL,CHL --levels 1,2,3,4`), then tile and sync.
- Live checks still owed: dashboard share-link maps, boundary upload, drawing outlines, the no-WebGL table path; run `test:maps`, `test:maps-budget` (`BASELINE=1` writes `imp/phase49-baseline.json`), `test:maps-extras`, `test:tiles`.
- Install the monthly OCHA release check (`donordesk-cod-check` timer).
- Not built: canvas analysis block, server-side picture for devices without WebGL, place-name list behind a server route, browser use of `/map-points`, OGC API (declined).
- Native review of the fr/es/ar map labels.
- The Visual Studio tabs and "All periods" are still English in Arabic (Phase 48 surfaces).

## Priority board (audited 2026-10-22)

Each open item was checked against the code, docs or git history where possible. Ticked items are complete, and each tick carries its evidence. Items are named here by title, so the board does not depend on line numbers. Items marked *unverified* need a host or live-site check that this audit could not run.

### P0: fix now (verified on the host 2026-10-22)
- [x] **Audit chain verification** (fixed 2026-10-22). The nightly job failed from 05:49 because platform jobs write audit events under the pseudo-tenant `"*"`, which `TenantId.create` rejects. `verify-tenants.ts` (`auditTenantId`) now reads that chain the way the writers record it, and `verify-cli.ts` reports an unreadable tenant id instead of aborting the other checks. Test: `packages/infrastructure/test/audit-verify-tenants.test.mjs`. Shipped to the host as the two dist files only (the old CLI is kept as `verify-cli.js.bak-20261022`); the service now reports `checked:4, broken:0` and the failed state is cleared. *Committed (`0ae7776`) and deployed in release `20261022073456`; re-verified on production after the release: `checked:4, broken:0`.*
- [x] **Kestra** (fixed and deployed 2026-10-22; unit committed in `0ae7776`; after release `20261022073456` it is still active with `Restart=always`). Cause: the unattended upgrade restarted PostgreSQL at 06:28, Kestra lost its queue connection and exited cleanly (status 0) at 06:29, and `Restart=on-failure` never restarted it. `infra/systemd/donordesk-kestra.service` now has `Restart=always`; installed on the host (old unit kept as `.bak-20261022`; the host also gets the repo's `KillMode`/`TimeoutStopSec`/`SuccessExitStatus` lines it was missing). Kestra is up on 8093, and an external SIGTERM test proved it restarts itself. All seven flows the API dispatches (`donor_desk.phase1`) are deployed. The job outbox is empty, so nothing was lost.
- **Creem is in live mode.** `CREEM_TEST_MODE=false` on production, but the pending file said "test mode". Confirm the live products, prices and webhook URL in the Creem dashboard before taking real payments. The key and webhook secret are set. *Open.*
- **Rotate the GLM API key.** It was printed in an operator session on 2026-10-22 while checking `workers.env`. Rotate it in the provider console and update `workers.env` and `api.env`. *Open.*
- **PostgreSQL `pg_hba.conf` trusts 127.0.0.1 over IPv4** (`host all all 127.0.0.1/32 trust`); IPv6 uses scram. *Open (host change, needs a tested window).*
- **`donordesk-api` does not restart after a clean exit.** The unit has `Restart=on-failure`. *Open.*

**Closed by the host check (2026-10-22):**
- **Login page prints demo credentials:** not in the served login page HTML (HTTP 200, no "demo" text). *Closed; re-check after any login change.*
- **Off-host backups:** running. The nightly job pushes to `rclone:gdrive:donordesk-backups`; the latest archive `20261022T021757Z` is on Drive, with `.last-success` set.
- **Restore test recorded:** two `BackupRun` rows have `restoreTestedAt`.
- **SSH password login disabled:** effective config is `passwordauthentication no`. Root key login is still allowed (`permitrootlogin without-password`); decide whether to tighten further.
- **Email delivery:** `EMAIL_PROVIDER=smtp` in production.
- **Demo 9 settings:** `AI_REPORTER_MAX_TOKENS=16384` is present in `workers.env`; `AI_REPORTER_HTTP_TIMEOUT_MS=240000` is in `api.env`; `AI_REPORTER_CONTRACT_VERSION=6` in both.

**Infographic Studio (2026-10-25, deployed, uncommitted):**
- [ ] Signed-in browser check of the Studio on donordesk.online with the user's own account (no password in files). Then publish `docs/support/_unpublished-phase32/` (checklist in its README).
- [ ] Commit and push the Phase 31/32 work (branch `0014-maps`).
- [ ] Native Arabic review of the wording the AI draft and the fixed patterns produce.
- [ ] Make `apps/web/content/support` and the `_unpublished` folder agree after publication.

**Still to decide or confirm:**
- **Draft timeout:** `workers.env` has `AI_REPORTER_DRAFT_TIMEOUT_MS=170000`, but AGENTS.md says 90000 per LLM call. Decide which is intended.
- [x] **First real reminder send:** confirmed. All organisations are UTC, so the send hour is 07:00 UTC = 09:00 CEST. The 09:00 run on 2026-10-22 returned `ran:true` and sent 4 summaries for one organisation.
- **Evidence encryption:** `EVIDENCE_ENCRYPTION_KEYS` is absent, so encryption at rest is off, as the feature doc says.

**Release `20261022073456` (2026-10-22, `SCOPE=both`, branch `0013-programme-management`):** commits `0ae7776` (audit verifier and Kestra unit), `7653941` (role-based home and navigation), `767ff9c` (refund-policy links, legal facts, support layout), `f67b120` (docs), `bc4c8e1` (demo scripts). Gate before deploy: typecheck and build green; contracts 14, domain 789, application 717, infrastructure 408, api 67, web unit 400, Playwright 12, Python workers all passing. The dashboard e2e test was updated for the new home (it looked for a retired heading). No migration (host already at `20261022170000_project_adaptations`). Production check after the release: all five services active, `/ready` ok, no failed `donordesk-*` units, no api/web errors in the journal, login/pricing/refunds/support pages 200, the security article shows the two-step wording, unauthenticated `/dashboard` redirects to login. *Not exercised: the signed-in home and navigation (needs a browser with a real account, per the existing live-site check item).*

### Demo 11, month 2 (December) — done 2026-10-22; what is left
Run log, findings and ids: `demo/verification-demo-11.md` §18. Four releases went out that day (`20261022073456`, `…094518`, `…112732`, `…115803`); about two dozen findings from the run are fixed and live.
- [ ] **Second approvals:** the November and December reports wait for a project manager or M&E officer other than the author (the account used here). Needs a second sign-in.
- [ ] **Open findings:** F-11 (two "Done" controls on every plan row, plus two December rows set Done at 08:38 UTC without an attributable click), F-15 (the results table's "This period" shows the cumulative value for summed indicators; fix in the worker's `artifact_builder.py` and its golden tests), F-16 (flag reason copy).
- [ ] **Period status of the two demo reports** still reads "draft generated" (only new submissions advance it). A one-line data repair was blocked as a direct production write; see D-11 in the run log.
- [ ] **Not exercised on the live site:** a second account (Field Officer My week, outside-partner view), two-step sign-in set-up, offline use, the organisation export download, January's Situation report.
- [ ] **AI usage page:** runs before 2026-10-22 keep cost 0 (the AI Reporter was priced at 0); only new runs are costed.

### P1: customer-visible gaps and publish gates
- **Live-site browser check** of the Phase 28 screens and Project Overview v2 (a publish gate for the "Plan it" wording and the support articles).
- **Support articles, deck and `/features`** updated and registered in the same release. The public security page still says two-factor is unavailable for tenant accounts (see `memorybank/docs/marketing/05-overhaul-changelog.md`).
- **Demo 9 findings:** Timeline "Whole project" unreadable for monthly series; lead change per activity only; a completed activity does not show or change its planned activity; backfilled activities have no completion date; logframe import parents by list order; a planned activity keeps its output when its logframe activity moves.
- **`attach-evidence` overwrites `evidence.indicatorId`** with the update id (one field, two meanings).
- **Dashboard cards** still use `loadWorkItems` (still imported by the Home, Portfolio, Field and Reviewer components).
- **Offline check** for My week status changes, and the reminder check: the first real 07:00 send on production.
- **Plan §16 decisions** (b) and (d) on the activity page.
- **Browser-verify the 2026-10-04 report-type work** (Annual/Final, Situation, finance, scope edit).
- **Session management UI** and a per-person data export (GDPR). The organisation export exists (admin only). *Partly built; the per-person part is unverified.*
- **Right-to-left export** (Arabic-script PDF does not render). Priority P1 only for ar/ur/ps customers.
- **Percentage indicator** with no numerator and denominator reads "needs review" (add "reported as a rate").

### P2: AI quality, translation and cleanup
- **EERP Q2 follow-ups:** "insufficient evidence" is the dominant review flag (entailment scorer); DeepSeek truncates long sections; link the Q2 indicator updates to evidence; triage the stale `UNSUPPORTED_REPORT_CLAIM` items; review draft v11.
- **Host env checks:** `workers.env` timeout (`AI_REPORTER_DRAFT_TIMEOUT_MS`), `api.env` `AI_REPORTER_HTTP_TIMEOUT_MS`, and the `llm_runs` check after deploy. *Unverified (host).* The "what rewrote `workers.env`" item may be obsolete, because `runtime-provisioner.ts` now owns the contract version. Confirm before closing.
- **Embeddings:** set `EMBEDDING_PROVIDER` and run `embedding:backfill`.
- **Evidence tagging:** real confidence scoring and sensitivity detection (currently heuristic).
- **AI polishing:** wire a real LLM provider.
- **Attestation kind:** report a sensitive-data attestation as its own kind, not as a confidentiality violation.
- **Native-speaker review** of ar/ur/ps titles and finance headers; the official French attribution wording; translate the fixed export strings.
- **Roll-up overlap** (donor quarterly alongside monthly reports): a product decision.
- **Production demo clean-up:** the `[DEMO] Learning Recovery` project and the archived builds; the EU nutrition verification records.
- **API tests need a local Postgres.** CI now runs the DB-backed tests (AGENTS.md). Confirm they run green in CI, then close.
- **Mention notifications, review deadlines, reminders for pending reviews** (in-app notes exist; confirm what is missing).
- **Kestra:** confirm the plugin flows load, and provision the connector credentials.
- **Creem:** Enterprise custom contract provisioning (the entitlement model exists; provisioning does not).
- **R2 storage env wiring** for production.
- **Chart sources** beyond the three table kinds, and the hand-made chart question.

### P3: backlog and later
- Delete the unused `apps/workers/app/ai_reporter/critique_writer.py` (still present).
- Interactive ECharts view; photo gallery; zip upload; video and audio; evidence batch operations; customisable dashboard widgets; comparative metrics; export progress and automatic export on period close; export to Drive or Dropbox.
- Donor portal and external reviewer access (signed links exist in code but are not wired to a route).
- LLM judge; AI logframe structuring from pasted text; Google OCR by `driveFileId`.
- BullMQ/Redis queue (the default is in-memory; a deployment choice).
- OpenTelemetry and Loki (both off by default).
- Sign-up with Google (auto-provisioning); email verification at sign-up; onboarding progress persistence.

### Close as superseded (confirm, then remove)
- **Deadline reminders via Kestra** (the `deadline_reminders` items and the "wiring to reporting profile" item). The flow exists in Kestra, but it has no schedule trigger of its own (it runs only when the API dispatches `reminder.deadline`), and reminders now run through `POST /internal/reminders/run` (Batch 28.5). `/internal/reminders/deadline` is a deprecated alias.
- **"Deadline reminder notifications are console-only"** (the email path is wired; see the ticked email items).
- **NeureCore backend restarts** sits in this file but belongs to the NeureCore project (its own AGENTS.md). Move it there.

## Programme management (Phase 28) — deployed; what is left (updated 2026-10-19)

- [x] 28.0–28.9 built, tested and **deployed** (`releaseId=20261018172624`; `CONTABO-DEPLOY.md`; plan §15; `Features/23-Work-Plan.md`, `Features/24-Programme-Management.md`). Writer contract v6 is live.
- [x] **Gap closure (Phase 28.1)** deployed 2026-10-19: `20261019093235` (dependencies, progress log, one-step Done, custom fields, budgets, RAID kinds, roll-up, people reached, workload, automations, bulk edit, offline shell) and `20261019104006` (targets by group in report tables, no migration). Plan and per-batch status: `imp/phase28-1-gap-closure.md` §0; `Features/25-Gap-Closure.md`.
- [ ] **Live-site browser check** with the owner's account of the screens built in 28.1–28.9 and the gap closure: wizard, List, Timeline drag and keyboard, My week on a phone, Done form, Progress log, budget, dependencies, people reached and Kobo import, Team workload, bulk edit, and a report's group-target table.
- [ ] **Project Overview v2 on the live site** (deployed `releaseId=20261020074758`): the Overview is now composed of sections and each role sees its own. Check with a Programme Manager (all sections), a field officer (own work only) and a viewer (read-only) that the parts are right, that "Needs you" lists what is really waiting, that the calendar has no duplicate entries, and that a project without a plan still looks as before. Not browser-verified on production: no production account was used.
- [ ] **Plan §16 (UX review) still open:** (b) remove or keep "Ask for completed activity" on the activity page (decide first); (d) fold Completed into a filter on the Planned tab. Built: one Done action (a), ghost of moved dates (c). See `imp/phase28-new-management.md` §16a.
- [ ] **Support articles:** eight Phase 28 drafts plus two gap-closure drafts in `docs/support/_unpublished-phase28/` are updated to the built behaviour. Publish them, apply the edits listed in its README, and restore "Plan it" on the site, only after the live-site check passes.
- [x] 28.12 **Demo 9** (CMAM, Nepal, 8 months) run on production in a visible browser; findings, simplicity measures per role and artifacts in `demo/verification-demo-9.md`.
- [x] Fixed after demo 9 (see `Fixes.md`): invite consent rejected by the API, plan-link suggestions ignoring the typed title, files-we-will-need history wording.
- [ ] **Open findings from demo 9** (details and severity in `demo/verification-demo-9.md`): Timeline "Whole project" is unreadable for monthly series (no grouping, truncated labels); Change lead is per activity only (a monthly series needs 8 edits); a completed activity does not show which planned activity it delivers and the link cannot be changed; backfilled activities read "done N days late" (no completion date); logframe import parents by list order only (a flat Outputs-then-Activities file mis-parents everything; re-parenting needs the reorder flag, off in production); a planned activity keeps its output when its logframe activity is moved; production login page prints demo credentials.
- [ ] **Offline check:** change a status in My week with the network off, reload, reconnect, confirm it sends; confirm a refused change is parked (not covered by demo 9).
- [ ] Update the deck (still v2.004) and `/features` in the same release as the support articles.
- [x] Reminders: confirm the first real 07:00 send on production (the timer is enabled; the first manual run answered `ran:false` outside 07:00).
  _Verified 2026-10-22: the 09:00 CEST (07:00 UTC) run sent 4 summaries (`ran:true`)._
- [ ] Dashboard cards still use the old `loadWorkItems` (My Work and Home use the new queue).
- [ ] Phase 29 remainder: offline app opening (service worker) and budget as a finance system (no ledger). Budget lines per activity and outside partners are built (Features 25, 28).
- [ ] Known small gaps: leads show a name only; the month calendar needs a wide screen; the Timeline is not offered under 640 px by design.

## Charts (2026-10-05)

- [x] Section- and table-aware charts, unit-safe data, constrained types, exports include charts (see `Fixes.md`).
- [ ] Add chart sources beyond the three table kinds (disaggregation table, previous-report comparison, activities per month) when the pipeline produces such tables.
- [ ] A hand-made chart is indicator-only; consider offering "choose a table of this section" instead, and hiding it when a derived chart already shows the same table.

## Education demo (verification demo 3) — follow-ups (updated 2026-10-05)

- [x] Disaggregation / attendance / "below expectation" / evidence-reaching-the-writer / record-grounded verification / preflight counts / overlap message / forgot-password e2e — done, see `Fixes.md` and `demo/verification-demo-3.md`.
- [x] Export blocked by open issues, 97 red issues in the wizard (lint false positives, stale checklist items, re-assessment without evidence) — fixed 2026-10-05 (round 3 in `demo/verification-demo-3.md`).
- [ ] **What stays flagged on the demo final report is genuine:** the writer's overreaching safeguarding sentence (regenerate to apply the new guidance, or exclude it), and four attestations a person
  must make (*Final report sign-off obtained*, *Sensitive data handling confirmed*, *Final procurement and expenditure records available*, *Confirm child-safeguarding compliance and donor visibility*).
  Causal claims always need a human decision (by design); a few long interpretive sentences stay `ENTAILMENT_UNCERTAIN` (non-material).
- [ ] Sensitive-data attestation is reported as a **confidentiality violation** in the gate; consider a distinct kind so a checklist attestation is not read as a leak.
- [x] Exports download with a readable name (`<project>-<kind>-<start>-to-<end>-v<n>[-draft].<ext>`), 2026-10-05.
- [ ] `apps/api` tests for billing/RBAC/internal routes need a local Postgres (they fail with "database credentials for `test` are not valid" without one); not part of the deploy gate today.
- [ ] A watermark is a header/banner only: a donor-submission-style export from an unapproved draft is still impossible (needs a sealed snapshot), which is intended.
- [ ] **Roll-up reports that overlap their periods** (e.g. a donor quarterly alongside monthly internal reports) are not supported: cadence types may not overlap and nothing rolls a finer period
  up into a coarser one. A FINAL report works as the closing period; a Custom report overlaps but has no finance or cumulative figures. A real roll-up (derive findings from contained periods,
  no double counting in `lifeOfProject`) touches ~7 readers of period updates; decide whether it is wanted.
- [ ] `attach-evidence` still overwrites `evidence.indicatorId` with the update id (the field then holds two meanings); uploading with tags does not attach. Consider separating the columns.
- [ ] A percentage indicator with no numerator/denominator now reports its latest rate but still reads "needs review"; add a one-click "reported as a rate" in the indicator editor.
- [ ] Clean up on production: `[DEMO] Learning Recovery for Displaced Children` (`3eef42c9-71fe-4eee-a333-219df707df87`, the current demo) and the two archived earlier builds
  (`42859390-ade2-42d6-b8d8-a45acd5e8400`, `52476c07-3cb7-417b-a362-3277e0e8c606`).

## Report types & scope — follow-ups (added 2026-10-03)

- [x] Dedicated checklist item types per report type and editable scope — done 2026-10-04 (see `Features/10-Reporting-Period-Manager.md` §"Report-type quality gaps closed").
- [ ] Browser-verify the 2026-10-04 report-type work (deployed as `20261004052515`, migration + RLS applied, `/ready` green): drive Annual/Final (cumulative table), Situation #2 (figures + previous), finance (typed + import + verify) and scope edit on production.
- [ ] Native-speaker review of the new finance/situation table headers in ar/ur/ps (`report-type-blueprint-i18n.ts`).
- [ ] Re-check a French report after release `20261003174505`: the attribution should appear once, in French only (verification was stopped before this run finished).
- [ ] Clean up the verification reports left on production in the EU nutrition project (`445e8a22…`): Activity `c0292aee-3684-4cd7-8a7c-d1d74595f5ec`, Activity (fr snapshot) `8c670920-cb9e-4a2c-802a-9da0cd7e2820`, Situation "QA panel check flood" `506681c8-96ff-4053-8c1b-21e0ab256540` — same guarded transaction as the earlier cleanup (keep `LlmRun` and audit rows).
- [ ] Official non-English attribution wording (e.g. the EU's French sentence) in the visibility catalog; today it is English-only and the writer translates it.
- [ ] Native-speaker review of the Arabic, Urdu and Pashto blueprint titles (`report-type-blueprint-i18n.ts`); French is done.
- [ ] Right-to-left export: DOCX paragraphs need `bidirectional`/`rightToLeft` for ar/ur/ps, and the PDF needs an embedded Arabic-script font (e.g. Noto Naskh Arabic / Noto Nastaliq Urdu) instead of Helvetica — today Arabic-script body text does not render in PDF at all.
- [ ] Translate the remaining fixed export strings (cover page "Project:", "Reporting period:", fallback section text) for non-English reports.

## Deadline reminders / auto-report audit (added 2026-09-28)

- [ ] **Verify the `deadline_reminders` Kestra flow actually exists and is
  scheduled.** `KestraJobQueue` maps job `"reminder.deadline"` → Kestra flow
  `deadline_reminders` (namespace `donor_desk.phase1`,
  `packages/infrastructure/src/jobs/kestra-job-queue.ts:22`), and
  `GenerateDeadlineRemindersHandler`
  (`packages/application/src/use-cases/support/generate-deadline-reminders.ts:19-69`)
  is wired to `POST /internal/reminders/deadline`
  (`apps/api/src/routes/internal.ts:191-196`). But
  `memorybank/imp/KESTRA-IMPLEMENTATION-PLAN.md` (lines 49/80/100/174) flags
  that several scheduled jobs, including this one, have "no flows and no
  handler entry points" — i.e. the daily-trigger `.yml` may be aspirational
  even though the endpoint/handler side is implemented. Confirm a real
  scheduled flow is deployed on Contabo; if not, deadline reminders never
  fire in production regardless of the code being present.
- [ ] **Deadline reminder notifications are console/log-only in production
  unless Postmark is explicitly enabled.** `container.ts:620-637` defaults to
  `LoggingNotificationAdapter`; real email requires
  `EMAIL_PROVIDER=postmark` + `POSTMARK_SERVER_TOKEN`
  (`packages/infrastructure/src/comms/postmark-notification-adapter.ts:17-38`).
  This matches the existing "Email/notification delivery" pending item above
  (in-app only, no delivery claims), but is called out again here
  specifically for the deadline-reminder path: even if the Kestra flow is
  fixed, no tenant will receive an actual email/Slack/Teams/WhatsApp message
  about an approaching deadline unless Postmark is wired and enabled — the
  other comms adapters (`slack.ts`, `teams.ts`, `whatsapp.ts`) exist but
  aren't wired into `generate-deadline-reminders.ts` at all.

> **Pending (Report Editor v2 — P7 rollout):** P0–P6 are code complete behind
> `REPORT_EDITOR_V2` and deployed 2026-09-27 (`releaseId=20260927062322`,
> see `CONTABO-DEPLOY.md`). Verified live on production against a real EERP
> report via `?editor=v2` (outline nav, statement inspector, inline claim
> highlighting, Rewrite/Regenerate all working, zero console errors — vs. a
> pre-existing `Minified React error #418` hydration warning on the same
> report in the classic workspace, unrelated to this deploy). `REPORT_EDITOR_V2=1`
> was then set for **all tenants** the same day, via a systemd drop-in
> (`/etc/systemd/system/donordesk-web.service.d/report-editor-v2.conf`) on
> `donordesk-web`, skipping the staged internal-tenant/EERP-pilot rollout
> at the user's explicit request. `?editor=classic` still reaches the old
> workspace for one release. Remaining: after one release delete
> `ReportWorkspace`, `ReportingStepGuide`, `ReportCheckPanel`,
> `SmartReviewPanel`, `ReportPreviewPanel`, `SectionEditor` and the
> Story/Flexible panels from the editor path. Also open: axe-core Playwright
> suite and an e2e `report-editor.spec.ts`; client analytics events
> (`editor.*`, needs analytics infrastructure); section-regenerate credit
> policy (currently not metered, 10 per draft per hour); regenerate with no
> AI provider always keeps the text ("could not be rewritten").
> Backlog [Later]: U3 length hints, U17 version compare, U20 tour, U30
> footnotes/comment-on-selection/track changes.

> **Done (2026-08-20):** **Portal typography pass — 14px baseline, medium
> weights, smaller badges** — release `20260820045004` (web-only, no
> migration). Body baseline 16px→14px (`text-sm leading-5` on AppShell root);
> `font-semibold`→`font-medium` appwide for card/section headings; metric
> labels de-uppercased (`text-xs font-medium`); eyebrows →
> `text-[10px] font-medium uppercase tracking-[0.12em]`; badges/tags and
> deadline chips → `text-[11px] font-medium` (overdue keeps semibold);
> metadata `text-xs leading-4`, card titles `leading-5`; ReadinessGauge →
> `text-3xl font-semibold tracking-tight tabular-nums`; uppercase removed from
> table headers, form labels, band labels, date groups, import chips; active
> nav/tabs `font-medium`; header org name `font-medium`. Brand palette
> unchanged; light + dark verified; gate green. Rollback:
> `RELEASE_ID=20260819184637 scripts/rollback.sh`.

> **Done (2026-08-19):** **Crisp UI rollout across all portal pages + modals**
> — release `20260819184637` (web-only, no migration). Extends the Geist/
> type-scale refresh to every left-nav destination and sub-page: page titles
> `text-2xl`/`3xl`→`text-xl font-semibold tracking-tight`, panel headings
> `text-lg`→`text-sm`, eyebrows `text-[11px]` across 52 portal pages + feature
> components (Reports, Evidence, Compliance, Projects + workspace, Team,
> Settings + audit/billing/setup, Notifications, onboarding, export center,
> reporting workspace). Card/list text wraps (`break-words` + `min-w-0`) in
> project compliance gaps, report workspace, export wizard, drive folder panel,
> file queue. Modals/popups flattened: Dialog/Drawer `rounded-lg p-4 shadow-xl`,
> notification + user menus, cookie banner, toasts, Button/IconButton/
> ThemeToggle (solid, brand primary kept, md 38px). Translucent panels → solid
> `bg-white`; glass header + avatar gradient retained; brand palette unchanged.
> Light + dark browser-verified; gate green. Rollback:
> `RELEASE_ID=20260819183029 scripts/rollback.sh`.

> **Done (2026-08-19):** **Vercel-inspired crisp UI refresh** — release
> `20260819183029` (web-only, no migration). Geist Sans wired as the app font;
> type scale reduced (page titles `3xl`→`xl`, section heads `lg`→`sm`, stat
> values `3xl`→`2xl` `tabular-nums`, eyebrows `text-[11px]`); `.card`/`.btn`/
> `.btn-secondary`/`.input` are now flat `rounded-lg` solid surfaces
> (`shadow-sm`, no glass/gradient/glow) with the brand palette unchanged; card
> text wraps (`break-words` + `min-w-0`) instead of truncating across My Work,
> deadline overview, readiness snapshot, queue cards, recent projects, and
> notifications; section spacing `mt-8`→`mt-6`; header/nav controls `h-10
> rounded-lg`. Light + dark variants browser-verified; typecheck/tests/build
> green. Rollback: `RELEASE_ID=20260819173232 scripts/rollback.sh`.

> **Done (2026-08-19):** **Portal UI polish — collapsible sidebar + home-page
> card overflow** — release `20260819173232` (web-only, no migration). The left
> nav slides to the left edge via a header toggle (lg+, same style as the
> hamburger) so pages regain the full 224px; the preference persists in
> localStorage (`donordesk:nav-collapsed`) and the collapsed sidebar is
> `inert` + `aria-hidden`. Home page: the My Work / Readiness snapshot grid
> (`xl:grid-cols-[1.25fr_0.75fr]`) overflowed because long card text (evidence
> filenames, project titles) forced the first column's min-content past the
> track, pushing the Readiness card off-screen — grid columns now carry
> `min-w-0` and WorkPreview text wraps (`break-words`) instead of truncating;
> the same min-content hardening applied to deadline overview, queue cards,
> recent projects, and notifications. Verified live (loopback health/ready 200,
> web 200, public HTTPS 200, new CSS/JS chunks confirmed on the server).
> Rollback: `RELEASE_ID=20260819165731 scripts/rollback.sh`.

> **Done (2026-08-19):** **Fix `/api/templates/*` download routes (release
> `20260819165731`).** OLS proxies `/api/*` to Fastify (4001); Next.js BFF
> routes at `apps/web/src/app/api/templates/*` were never reached. Fastify had
> no `/api/templates/*` routes — confirmed Fastify 404 in production. Added
> `GET /api/templates/logframe|activities|evidence` to `registerTemplateRoutes`
> using existing `build*Template()` functions. Verified live: all three return
> 401 on both loopback and public HTTPS.
>
> **Deployment (2026-08-19):** **Excel import templates + report section
> management** — release `20260819163537` (API + web; no migration). xlsx
> template download (BFF routes at `/api/templates/{logframe,activities,evidence}`
> — inaccessible behind OLS proxy, see "In progress" above); structured upload
> imports for indicators/activities/evidence with fuzzy header parsers
> (multi-sheet-safe boundary detection, delimiter-aware cells, Excel serial-date
> rejection, type-synonym normalization), code/title resolution, dedup, 1000-row
> caps, and audit events; report section add (`POST /v1/report-sections`) and
> delete (`DELETE /v1/report-sections/:id`, FK-safe ordering, DRAFT-gated);
> RBAC rules for every new route. Typecheck/build/tests green; deployed
> incrementally and verified live (health/ready ok, all new routes registered
> and auth-gated, public HTTPS 200). Rollback:
> `RELEASE_ID=20260819090000 scripts/rollback.sh`.

> **Deployment (2026-08-19):** **Professional donor reporting hardening** —
> release `20260819090000` (API + web + prisma migration `20260818180000_professional_reporting`).
> The `imp/PROFESSIONAL-REPORTING-IMPLEMENTATION-PLAN.md` (Phases 0–9) is now
> **IMPLEMENTED**: immutable `ReportRevision` with revision-bound `ReportClaim`
> assertions (revision id/hash, text span, numeric atoms, structured reason
> codes), single `IReportRevisionService` mutation pipeline (generation/edit/
> rewrite/shorten always create a new UNASSESSED revision), deterministic
> assertion extraction from final content (an empty writer `claims` array can
> never bypass verification), numeric verification bound to indicator/period/
> unit/entity/role with percentage derivation via domain decimal math, exact
> evidence chunk/hash/source-text integrity validation, entailment
> (supported/contradicted/insufficient/uncertain) + causal human-review policy,
> requirement packs/award overrides with deterministic precedence resolver and
> `IRequirementEvaluator`, immutable `SubmissionSnapshot` sealing, ONE gate
> evaluator shared by approval/preflight/submission/export (structured reason
> enums — no more prose string matching), export intent
> (`INTERNAL_REVIEW` watermarked vs `DONOR_SUBMISSION` snapshot-bound),
> coverage-gap projection into `UNSUPPORTED_REPORT_CLAIM` checklist items,
> neutral evidence-proportionate rewrite prompts, baseline-revision backfill,
> golden corpus + `reporting:eval` CLI + verifier contract suite, and ADRs
> 0005–0009. Full gate green (254 tests). Migration + RLS applied on Contabo;
> baseline revisions backfilled. See `Features/20-report-gen.md` §18,
> `contabo-ops.md` §26, and `Fixes.md`.

> **Deployment (2026-08-18):** **Report Writing Skills full course** — release
> `20260818162955` (web). Created 16 comprehensive donor-reporting lessons across 3 modules:
> - Foundation: Report Writing Fundamentals, Indicators & Evidence, Writing Clearly for Donors, Structuring Your Narrative
> - Donor-Specific: UNHCR, DG ECHO, USAID, Global Fund, GCF, FCDO/Bilateral, EU Grants, Gates Foundation
> - Tools & Templates: Pre-Report Checklist, Donor Comparison Table, Evidence Inventory Guide, Glossary
> All markdown source at `memorybank/docs/support/report-writing-skills/`. Wiki route at
> `apps/web/src/app/support/report-writing-skills/`. Added to wikiCategories, support index, and
> CategoryNav. Build green, all 16 routes verified 200 on donordesk.online.

> **Deployment (2026-08-18):** **Wiki support routes — FILE_MAP path fix** — release
> `20260818155600`. Fixed FILE_MAP path mappings where docs use two naming conventions:
> subfolder (`basic-information/<slug>.md`) vs root (`basic-information-<slug>.md`).
> Restored 18 previously-404ing getting-started articles (indicators-and-targets,
> report-sections/statuses/readiness, reporting-workflow, donor-templates, evidence-verification,
> logframe-hierarchy, storage-file-management). Restored 4 how-to articles
> (set-up-new-organisation, use-the-audit-trail, use-comments-feedback, onboard-team-member,
> prepare-for-donor-visit). Removed 6 orphaned wiki nav entries with no backing docs
> (email-delivery, payment-issues, webhooks, automation-rules, custom-integrations, analytics).
> Full route audit: **101 routes, 0 failures**. Typecheck green.

> **Deployment (2026-08-18):** **Wiki-style Support Center pages** — release
> `20260818152118` (web). Added full wiki-style support category pages:
> - `/support/getting-started` — 23 articles from basic-information
> - `/support/how-to` — 42 articles from how-to folder
> - `/support/troubleshooting` — 17 articles
> - `/support/advanced-features` — 16 articles
> - `/support/account-billing` — 2 articles
> - `/support/security-privacy` — 3 articles (new category added to support hub)
> - Individual article pages: `/support/getting-started/[article]`, `/support/how-to/[article]`, etc.
> - Components: `WikiLayout.tsx`, `CategoryNav.tsx` (client, active route highlighting),
>   `wikiCategories.tsx` (full category + article definitions), `wikiUtils.ts` (server-side
>   markdown loading from memorybank docs)
> - Added `react-markdown`, `remark-gfm`, `rehype-highlight` deps
> - Each article renders full markdown with styled prose (accent-colored per category)
> - Typecheck green; 42 MB incremental transfer (includes .next build)
> - Deployed and verified: all 8 category/index routes + article pages return 200.

> **Deployment (2026-08-18):** **Support Center with 100+ docs + Report Writing Skills** —
> release `20260818150143` (web-only). New `/support` page with hero, search bar, 6
> category cards, featured Report Writing Skills section (Foundation/Donor-Specific/Tools
> + donor name badges), Popular & Recent guides, and support options. Homepage nav
> gains "Support" link (teal brand color); homepage footer replaced with 4-column
> layout (Brand/Support Center/Report Writing Skills/Legal). `memorybank/docs/support/`
> now contains **104 markdown docs** across 8 categories (basic-information, how-to,
> troubleshooting, advanced-features, reference, account-billing, security-privacy,
> donor-reporting-guidelines). All `legal@donordesk.online` references replaced with
> `support@donordesk.online`. Typecheck + build green; 5.3 MB incremental transfer.
> Deployed and verified: public `/`, `/support`, `/login` all 200; API `/health`+`/ready`
> OK; services active.

> **Deployment (2026-08-18):** **Professional AI report generation** shipped in
> release `20260818074405` (API + web). Verified findings now carry indicator
> name/type/baseline/target, the previous-period `comparisonValue` (previously
> computed then dropped), and a deterministic `performanceEvaluation`
> (POSITIVE/NEGATIVE/NEUTRAL gated by semantics). The narrator prompt gains
> project/reporting-period/donor-template context blocks, per-section guidance
> (input type, mandatory questions, evidence needs, word limits), indicator
> target + period-on-period narration, evidence metadata, participant
> disaggregation, quality-flag caveat language, and a worked example; evidence
> chunks raised 3×600 → 8×800 chars (`maxTokens` stays 4096 for the MiniMax
> timeout constraint). Also fixed a flaky `phase4-security` token-tamper test.
> Full gate green (241 tests, 0 failures); deployed and verified live. See
> `Features/20-report-gen.md` §17, `Features/11-AI-Report-Draft-Generator.md`,
> `Fixes.md`, and `contabo-ops.md` §26.

> **2026-08-20 (deployed, release `20260820125717`):** **Section-wise AI report
> generation.** Fixes the "Generate AI draft" timeout (a single full-report LLM
> call raced the web gateway's 180s limit; see `Fixes.md`). `POST
> /generate-draft` now creates the draft + all sections as `NOT_STARTED`
> placeholders and returns immediately (`generating: true`); a background loop
> drafts one section per LLM call (`generateSection`, `maxTokens=2048`) and
> commits + assesses each as it completes. The web workspace polls the draft
> and flips sections greyed→normal one at a time. Resume-safe (skips
> already-`DRAFTED` sections); credit reserved in phase 1, reconciled at loop
> end. See `Features/11-AI-Report-Draft-Generator.md` and `contabo-ops.md` §26.

> **Deployment (2026-08-18):** **Feature 19 — Creem billing is live in
> production (real mode).** Release `20260818053116` shipped Phase 4
> reconciliation (all five handlers + `/internal/billing/*` routes), the shared
> `BillingSubscriptionSynchronizer`, webhook tenant resolution from checkout
> metadata, and the `/thanks` checkout return page with redirect-signature
> verification. Release `20260818061120` shipped the Continue checkout flow
> (pricing **Continue** buttons → `/checkout` → Creem) and removed all 14-day
> trial references (provisioning no longer grants trials; catalog `trialDays`
> nulled; every workspace starts on free STARTER). **2026-08-18 live switch:**
> server `api.env` now runs `BILLING_PROVIDER=creem` + `CREEM_TEST_MODE=false`
> with the production API key `creem_<redacted>`, live webhook
> secret `whsec_<redacted>`, and four live product IDs
> (`prod_4Rrpmx10tERDoDIPIMc7PS` Team monthly, `prod_56irLwhE9AbS0yQLJTLrDE`
> Team annual, `prod_6DXr5Ppqdkv5Xd86c5OdKi` Growth monthly,
> `prod_7jys5N5qQ3tAORihO9X2rF` Growth annual);
> `BILLING_SUCCESS_BASE_URL=https://donordesk.online`. **OLS vhost gained a
> `/v1` proxy context** so the public webhook
> `https://donordesk.online/v1/webhooks/creem` reaches the Fastify API (the
> `/api` context keeps its prefix, so `/api/v1/*` 404s; `api.donordesk.online`
> has no DNS record). Signed end-to-end webhook verified live (401 unsigned,
> 200 handled signed, inbox rows PROCESSED, cleaned up). Creem dashboard
> webhook must use `https://donordesk.online/v1/webhooks/creem` — NOT
> `https://api.donordesk.online/...`.

> **Deployment (2026-08-15):** Feature 18 — Project Creation Wizard — is
> **deployed to Contabo production as release `20260815054218`** (API + web +
> prisma). Migration `20260815000000_project_bootstrap` applied as
> `donordesk_migrator` (new `ProjectSetup`/`ReportingProfile` tables,
> `Project.workspaceRootId`, `Organization.driveRootFolderId`, unique
> `(tenantId, projectCode)` with legacy dedup, reporting-period snapshot
> columns). RLS extended to 24 tenant tables. Verified: API/web/workers/Kestra
> healthy, new `/v1/projects/:id/setup` + `/reporting-profile` +
> `/workspace/retry|repair` routes registered (auth-gated), no journal errors.
> See `Features/18-Project-Creation-Wizard.md` §16.

> **Deployment (2026-08-13):** Kestra plan Phases A–D code is **deployed to
> Contabo production** as release `20260813064828` (internal routes, workers
> refactor, job-queue adapters, outbox, idempotency, scheduled flows; API now
> binds loopback). Migration `20260813000000_idempotency` + RLS applied;
> `INTERNAL_TOKEN`/`INTERNAL_HMAC_SECRET` configured. **`donordesk-workers` is
> ENABLED** on `127.0.0.1:8092` (verified). **`donordesk-kestra` is ENABLED** on
> loopback `8093`/`8094`; its PostgreSQL schema is migrated and seven flows are
> deployed. Kestra→worker and signed Kestra→API smoke executions passed.
> Production API release `20260813081200` now uses `JOB_QUEUE=kestra`; a direct
> production adapter execution completed successfully.
> Off-host backup (`scripts/backup.sh`) remains to be scheduled.
> **Free Kestra plugins (Tika, Redis, JDBC-Postgres, GDrive, SFTP):** pinned
> provisioning (`infra/kestra/`), signed internal routes
> (`/internal/evidence/:id/content`, `/internal/evidence/upload`), five flows
> (`evidence_parse`, `period_cache`, `analytics_snapshot`, `gdrive_ingest`,
> `sftp_ingest`), and a SuperAdmin **Kestra plugins** tab. Kestra itself is
> **OPERATIONAL** on Contabo (7 core flows deployed, `period_cache` running via
> Redis). The five plugin JARs are staged but GATED: plugin flows are NOT yet
> deployed — see `imp/KESTRA-PLUGINS.md` for activation steps. GDrive and SFTP
> are also gated on SuperAdmin `CONNECTOR` credentials + Kestra secrets.
> **Google Drive primary storage (2026-08-13):** the link-first storage setup is
> **implemented** (Phases A–E) — see `gdrive.md`. Evidence can be stored in the
> tenant's own Google Drive (reference-only), Cloudflare R2 (paid), or LOCAL.
> R2 env wiring and per-tenant token store wiring remain to be completed.
> **Google Sign-In (2026-08-14):** login-page Google Sign-In is **implemented** —
> `POST /v1/auth/google` (id_token verified via jose) + web
> `/api/auth/google/start|callback` + login-page button (env-gated
> `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED`). Existing accounts only; auto-provisioning
> (sign-up with Google) is a follow-up. See `gdrive.md` §9.

## Frontend portal (implemented — latest web release `20260817082655`)

The portal frontend is implemented across Phases 0–7 of
`memorybank/imp/frontend-imp-plan.md` (reports in `memorybank/imp/PHASE*-FRONTEND-REPORT.md`
and `PHASE0-REPORT.md` / `PHASE1-REPORT.md`) and deployed to `DonorDesk.online`.
Items below that are **backend/API dependencies** are the real remaining work; the
UI deliberately does not claim stub/unsupported behavior as production.

Done (portal; includes the 2026-08-12 post-implementation integration audit in
`imp/FRONTEND-UX-INTEGRATION-AUDIT.md`; latest dashboard parity release is deployed).
Plus 2026-08-13 wire-up: DOCX/PDF parsing for templates, Excel/CSV import for
indicators. **2026-08-17:** logframe Excel/CSV/TXT import now **auto-parses into
structured `LogframeItem` records** with parent resolution + code deduplication
(vs. the prior text-preview UX):
- Server-only gateway, httpOnly session, typed errors, capability gating, no silent zero fallbacks (Phase 0).
- Design system + authenticated shell, route groups without URL changes (Phase 1).
- Auth, onboarding, guided project creation, templates, logframe/indicators (Phase 2).
- Home / My Work / portfolios / notifications / project overview (Phase 3).
- Field activity & evidence (ACT/EVD) — routes exist in code but **no dedicated Phase 4 report was written**.
- Reporting workspace with autosave conflict safety, compliance (Phase 5).
- Review/approval/export preflight + wizard + history, comments (Phase 6).
- Team, settings, audit explorer, hardening (Phase 7).
- Post-Phase-7 shell/route integration: cross-project Reports, Evidence, and Compliance queues; project context metadata; project Team/Settings destinations; indicator detail; and dedicated export center.
- Dashboard parity release `20260812224500`: My Work preview, readiness snapshot,
  deadline bands, evidence/compliance/activity queues, richer project cards,
  notifications, setup/storage notices, and `/my-work` server-render safety fix.
- `Ctrl/Cmd+K` focuses project portfolio search. This is deliberately **not** called global search; NTF-02 remains blocked on a permission-filtered backend contract.

Remaining backend dependencies that unblock the next UI tier (tracked, not claimed):
- **Project-assignment ABAC / cross-project isolation** (FE-B03) — backend must enforce non-admin project membership + integration tests before global lists are fully trusted. Feature 18 added `project.setup`/`project.archive` capabilities and scoped the setup/profile routes; full per-project membership ABAC remains a named dependency (Feature 18 §5.4).
- **Global search (NTF-02)** — no permission-filtered search contract exists.
- **Authoritative global queue read models** — current Reports and Compliance queues are composed server-side from accessible project APIs. Add organization-level paginated contracts before large-scale production use.
- **Indicator detail/history read model** — **DONE 2026-09-27 (Phase 20)**. `GET /v1/indicators/:id/updates` (`ListIndicatorUpdatesHandler`) now backs the indicator page's history panel; disaggregation is tracked per update and shown for the latest period.
- **Complete project settings update contract** — **DONE 2026-08-15 (release `20260815054218`)**. `UpdateProjectHandler` now supports editable dates/budget (ISO-4217 currency) with period-overlap protection (Feature 18 §5.2 / §5.11).
- **Claim-level provenance / source-linking (REP-06)** — **DONE 2026-08-16 (Feature 20 core)**. Structured `ReportClaim`/`ClaimSource` contract with evidence hash + chunker version snapshots, deterministic tiered claim verification, approval gates, reject/request-changes transition, and report plan / generation-run persistence landed in domain, application, infrastructure, and API. **Extended 2026-08-17:** evidence packages now carry the real extracted document text (`EvidenceFile.extractedText`, Tika-persisted), and the generation input includes activity + indicator-update narrative so claims are sourced from actual project records, not titles/stub summaries.
- **Real AI providers / job resources** — all AI handlers are stubs; UI labels them honestly.
- **Email/notification delivery** — in-app only; no delivery claims.
- **Report reject/request-changes endpoint** — **DONE 2026-08-16 (Feature 20 core)**. `POST /v1/report-drafts/:id/reject` returns drafts to DRAFT with an audit trail.

## EERP Q2 run — follow-ups (added 2026-09-26)

- [x] **Commit** the EERP Q2 run fixes. They are deployed, but at the time of writing they were uncommitted on branch `0007-ai-report`.
  _Verified complete 2026-10-22: Commit `ffd131b` ("EERP Q2 follow-ups") exists in git history._
- [ ] Confirm the worker **draft retry-on-no-JSON** deploy reached the host (see `CONTABO-DEPLOY.md`), then regenerate EERP Q2 and check that 9/9 sections are AI-written (no "drafted without AI" banner; no `ai-reporter/section … 500` in the worker journal).
- [ ] Find what rewrote `workers.env` at 18:11 on 2026-09-26 and dropped `AI_REPORTER_MAX_TOKENS`. Likely `RuntimeProvisioner` (it lists the key in `WORKERS_PRESERVED_KEYS`, so check why it was not carried forward). Also strip the leading space in `AI_REPORTER_MODEL= deepseek-flash`.
- [ ] DeepSeek still occasionally truncates below 16384 output tokens on long sections (Programme Overview, Annex A). Consider trimming `proposedSources` in the v4 contract, or asking for sources before artifacts.
- [ ] Triage the ~301 stale open `UNSUPPORTED_REPORT_CLAIM` compliance items on EERP (from superseded drafts). Consider auto-closing claims tied to superseded draft versions.
- [ ] Entailment "Insufficient evidence support" is now the dominant review flag. The lexical scorer vs. short evidence notes needs work, or the evidence files need richer extracted text.
- [ ] Link EERP evidence to the Q2 (not monthly) indicator updates with the new link manager. Existing links point mostly at the monthly-period updates.
- [ ] EERP Q2 draft v11 is generated but not reviewed, submitted or approved.

## SuperAdmin LLM providers — deploy follow-ups (added 2026-09-26)

- [x] Install `anthropic>=1.8,<2` in the host worker venv, and make sure the api
  `node_modules` has `@anthropic-ai/sdk` (done 2026-09-26, release `20260926153744`). See `Fixes.md` ("SuperAdmin LLM providers").
- [ ] In SuperAdmin, add Claude and/or Gemini, run **Test connection**, then enable the
  chosen all-tenants default. Set the DeepSeek model explicitly (the old alias is
  reportedly retired).
- [x] Reports generated with a **tenant's own API** no longer consume DonorDesk
  AI credits (user decision, deployed 2026-09-26).
- [x] Fix the production default model. The invalid `Haiku-4.5` was replaced by
  `claude-sonnet-4-6` (validated by Test connection, 2026-09-26).
- [ ] **Fund the Anthropic account.** A production smoke test (2026-09-26) got a
  400 "credit balance is too low", so every AI section currently falls back to the
  deterministic draft. After topping up, generate one report and check
  `llm_runs.responseText` for `parseOutcome: VALID`.
- [x] Stub fallback-text fix ("Performance: positive (undefined)" guard) — **obsolete**:
  the stub was rewritten in Phase 25 (`StubReportDraftGenerator`, chosen by section kind) and
  the old sentence no longer exists in the code; every release since 2026-09-27 shipped the new
  stub (live as of `20261030110007`). Closed 2026-10-30.
- [ ] Optional: teach `deploy-fast.sh` to run `pip install -r requirements.txt` in
  the worker venv.

## Report-quality v4 — deploy follow-ups (added 2026-09-26)

- [x] Deploy report-quality v4 (release `20260926153744`). No Prisma migration is needed.
  Deploy the worker and the api together, because the wire models use `extra="forbid"`.
- [ ] `workers.env`: change the **preserved** `AI_REPORTER_DRAFT_TIMEOUT_MS=45000` to
  `90000` and `AI_REPORTER_TOTAL_DRAFT_TIMEOUT_MS` to `200000`. Set
  `AI_REPORTER_CONTRACT_VERSION=4` on both sides, or remove it. If
  `AI_REPORTER_MAX_TOKENS` is pinned at 2048, raise it to 4096.
- [ ] `api.env`: add `AI_REPORTER_HTTP_TIMEOUT_MS=240000`, or re-provision.
- [ ] After the deploy, generate one report and check `llm_runs.responseText` for
  `parseOutcome` and `qualityIssues`. Track the `VALIDATOR_FAILED` rate per section.
- [ ] Set `EMBEDDING_PROVIDER` and a key, then run `embedding:backfill`, so retrieval
  uses semantic search. The lexical ranker is now section-aware, but semantic search
  is stronger.
- [ ] Delete the unused `apps/workers/app/ai_reporter/critique_writer.py` and
  `refiner.py` once their uncommitted edits are reviewed.
- [ ] Optional: an interactive ECharts view of the CHART artifact in the section
  editor. The Preview currently shows it as a data table.

## High priority — production hardening

- [x] **API bind to loopback only.** **DONE 2026-08-13 (release `20260813064828`).**
  API now binds `127.0.0.1:4001`, verified via `ss`.
- [x] **Versioned migrations committed.** Migrations ARE tracked at
  `packages/infrastructure/prisma/migrations/20260812000000_init/migration.sql`.
  The pending.md previously claimed they were untracked — corrected 2026-08-12.
- [x] **Off-host backups configured.** `scripts/backup.sh` (encrypted, off-host,
  _Host check 2026-10-22: running; off-host copy on `rclone:gdrive:donordesk-backups` (latest `20261022T021757Z`); restore test recorded (`BackupRun.restoreTestedAt`, 2 rows)._
  incl. Kestra DB + storage) is **prepared**; execution + rotation + restore-test
  remain a gated operator step. Record destination, retention, last success,
  checksum, and restore-test evidence. Local WAL archive is not DR.
- [x] **`api.env` line-8 stray `O`.** **DONE 2026-08-19** — removed during the
  `20260819090000` release; `api.env` now sources cleanly in bash
  (`DATABASE_ADMIN_URL` reachable). Backup at
  `api.env.bak-strayO-20260819`.
- [x] **Add the RLS step to the release procedure.** The RLS grants + policy were
  _Verified complete 2026-10-22: `scripts/deploy-fast.sh` runs `infra/postgres/rls.sql` (line 238)._
  applied manually during the 2026-08-12 fix. Bake `infra/postgres/rls.sql`
  (applied to 21 tenant tables) into the deployment runbook so it runs on
  every release, and keep `infra/postgres/rls.sql` in sync with the schema.
  - Note: pending.md previously said "28 tables" but `infra/postgres/rls.sql`
    lists 21 tables.
- [ ] **Document `API_INTERNAL_URL` and the OLS `Origin` dedupe requirement** in
  the deployment doc so future releases build web with
  `API_INTERNAL_URL=http://127.0.0.1:4001` and keep `src/middleware.ts`.
- [ ] **Supervise `donordesk-api` so clean exits self-heal.** On 2026-08-28 the
  _Host check 2026-10-22: still open: unit has `Restart=on-failure`, which does not restart after exit 0._
  service was found `inactive (dead)` for ~7 days (exited cleanly `status=0`),
  so `Restart=on-failure` never fired and all `/api/*` returned 503 while web
  stayed up. Restarted manually. Add a watchdog (e.g. a systemd timer that
  curls `/health` and restarts on failure, or `Restart=always` with a health
  check), plus an external availability alert so a silent API outage is not
  invisible for a week.

## Medium priority — async / AI features (Stage B)

- [ ] **Wire BullMQ / Redis.** `InMemoryJobQueue` is always selected. BullMQ
  _Host check 2026-10-22: production sets `JOB_QUEUE=kestra`, not BullMQ. This item is superseded unless BullMQ is wanted._
  adapter exists at `packages/infrastructure/src/security/priority-queue.ts` but
  `container.ts:209` always instantiates `InMemoryJobQueue`. Create a dedicated
  Redis ACL user (`dd:*`), wire and test the BullMQ factory, and set
  `JOB_QUEUE=redis` only after the adapter is runtime-wired and tested.
- [x] **Wire real LLM providers.** LLM factory with OpenAI/Anthropic/DeepSeek/
  MiniMax/Ollama adapters exists at `packages/infrastructure/src/llm/factory.ts`.
  **Implemented + deployed 2026-08-17:** SuperAdmin `PlatformConfiguration`
  (category `LLM`) resolves the tenant's provider at runtime
  (`PlatformLlmConfigResolver` + AES-256-GCM `SecretCipher`, TENANT>GLOBAL
  precedence); `LlmReportDraftGenerator` narrates via the configured provider
  with a deterministic stub fallback that is **never billed** (`usedFallback`
  semantics; the reserved AI credit is released and the run recorded as error).
  AI-credit quotas (STARTER 5 / TEAM 100 / GROWTH 500 / ENTERPRISE unlimited)
  are enforced per UTC month; SuperAdmin can set/increase/reduce the allowance
  or reset the month counter (see `../SUPERADMIN-PORTAL.md` and
  `imp/LLM-PROVIDER-WIRING.md` §14–15). Still pending: per-call provider
  rotation when multiple enabled configs exist, and real OpenAI/Anthropic
  runtime testing (MiniMax verified live; `LLM_PROVIDER`/Ollama paths remain
  unexercised in production).
- [x] **Google Drive primary storage (link-first) + R2 tier.** Implemented across
  Phases A–E: per-tenant `storageProvider` (`GOOGLE_DRIVE` / `R2` / `LOCAL`),
  `IEvidenceStorage` + `EvidenceStorageResolver`, `GoogleDriveEvidenceStorage`
  (reference-only, no byte copy), `R2EvidenceStorage` (S3-compatible, SigV4),
  onboarding OAuth connect step, `POST /v1/evidence/link-drive`, read-time
  resolution, and a reference-only Kestra `gdrive_ingest.yml`. See
  `memorybank/gdrive.md`.
- [ ] **Wire R2 config via env for production.** `R2EvidenceStorage` exists; the
  resolver passes `undefined` R2 config (placeholder). Add `R2_ACCOUNT_ID`,
  `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` env and instantiate it.
- [ ] **Wire the Drive token store to the encrypted credential store at runtime.**
  `GoogleDriveEvidenceStorage` currently reads OAuth tokens from env
  (`EnvGoogleDriveTokenStore`); the `PrismaGoogleDriveCredentialStore` persists the
  tenant refresh token encrypted. Point the resolver's token store at the
  credential store so per-tenant tokens are used.
- [x] **Wire email/notification delivery.** Postmark adapter exists at
  _Verified complete 2026-10-22: `EMAIL_PROVIDER=smtp` (host mail server) and `postmark` adapters are wired in `container.ts:535-540`; production uses smtp per the ops notes._
  `packages/infrastructure/src/comms/email.ts` but `container.ts` wires
  `LoggingNotificationAdapter` which only logs. Wire Postmark and set
  `EMAIL_PROVIDER=postmark` only when ready.
- [x] **Integrate worker service.** Workers refactored, token-authenticated
  `/v1/*` routes, `/health`+`/ready`, loopback `127.0.0.1:8092`, and a systemd unit.
  **ENABLED and verified in production** (2026-08-13; venv under
  `/opt/donordesk/workers/.venv`).
- [x] **Kestra flow.** The contracts/routes/modules exist (Phases A–D), and the
  seven flow YAMLs are deployed. **Resolved:** the correct Kestra 1.3.30 core
  migration command is `sys database migrate` with `datasources.postgres`; the
  `kestra migrate` command is a group command (subcommands `default-tenant`,
  `metadata`) that does not run core migrations, and `server standalone` does not
  auto-migrate. Kestra 1.3.30 is now enabled with its dedicated PostgreSQL
  database, Java 21, a 1 GiB heap cap, loopback listeners, and pinned Python
  task plugin 1.3.1.
- [x] **Free Kestra plugins (Tika, Redis, JDBC-Postgres, GDrive, SFTP).** Pinned
  provisioning (`infra/kestra/plugins.manifest.tsv` + `install-plugins.sh`),
  signed internal routes (`/internal/evidence/:id/content`, `/internal/evidence/upload`),
  five flow YAMLs (`evidence_parse`, `period_cache`, `analytics_snapshot`,
  `gdrive_ingest`, `sftp_ingest`), and a SuperAdmin **Kestra plugins** tab
  (`/superadmin/kestra`). Kestra core + 7 flows are operational on Contabo.
  **Plugin flows are GATED** — JARs staged but not deployed until verified.
  See `imp/KESTRA-PLUGINS.md`.
- [ ] **Deploy plugin flows.** Confirm each JAR loads under Kestra 1.3.30, add the
  `donordesk` datasource to the deployed `kestra.application.yml`, then run
  `workflows/kestra/sync-flows.sh`. A premature run hung Kestra (verified 2026-08-13).
  Smoke-execute `evidence_parse`, `period_cache`, and `analytics_snapshot` after.
- [ ] **Provision GDrive/SFTP connector credentials.** `gdrive_ingest` and
  `sftp_ingest` are wired but gated on SuperAdmin `CONNECTOR` records + Kestra
  secrets (`GDRIVE_SERVICE_ACCOUNT_JSON` + `GDRIVE_FOLDER_ID` or SFTP key/host/user).
  Add credentials, test the connection, then enable the trigger.
- [ ] **Verify `donordesk_app` grants + RLS for the JDBC analytics flow.** The
  `analytics_snapshot` flow is gated on the `donordesk` datasource, the
  `DONORDESK_APP_DB_PASSWORD` Kestra secret, and read-only `SELECT` grants;
  it must never be granted writes.

## Observability / operations

- [ ] **OTel tracing.** OTel is implemented but disabled by default (`OTEL_ENABLED`
  env var). Code at `apps/api/src/observability.ts:50-58` requires `OTEL_ENABLED=true`
  plus `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`. Set exact enable/endpoint variables
  and test trace ingestion before adding Tempo.
- [ ] **Loki/Alloy pipeline.** Loki runs in dev (`infra/docker-compose.dev.yml`)
  and is configured as a Grafana datasource, but no application logs are shipped
  to Loki. Implement fully or omit.

## Lower priority / shared-host hardening (separate, reviewed changes)

- [ ] **PostgreSQL loopback trust → SCRAM.** `pg_hba.conf` trusts all IPv4
  _Host check 2026-10-22: still open: `/etc/postgresql/16/main/pg_hba.conf` has `host all all 127.0.0.1/32 trust`; IPv6 is scram._
  loopback. Change to `scram-sha-256` in a separately tested window (affects all
  colocated apps).
- [ ] **SSH hardening.** Root login + password auth enabled. Schedule a tested,
  _Host check 2026-10-22: root password login and password auth are off; root key login remains allowed. Open: decide whether to restrict root further._
  recovery-safe change.
- [ ] **Investigate NeureCore backend restarts** (4,822 observed) before relying
  on aggregate host headroom.

## Feature-specific pending work

Items below are **backend/async** gaps. The portal UI for each feature is
implemented (see the frontend phase reports) but only exposes what the backend
actually supports; unsupported controls are omitted rather than simulated.

### Feature 01 — Authentication and Onboarding
- [x] **Google Sign-In on login page** — `POST /v1/auth/google` + web
  `/api/auth/google/start|callback` + login button (env-gated). Existing
  accounts only, matches by email. See `gdrive.md` §9.
- [x] **Onboarding wizard is account-wide only (2026-08-15)** — removed the
  project-specific steps (Create a project, Add a donor template, Add a
  logframe, Upload evidence) from the account onboarding. They live in the
  per-project setup checklist (Feature 18). Added an account-wide **Default
  reporting profile** step (`/onboarding/reporting-defaults`) that seeds every
  new project's `ReportingProfile` from `Organization.reportingDefaults`
  (tone, language, formatting rules, deadline offset, auto-period). Route
  `PUT /v1/organization/reporting-defaults`; migration
  `20260815060000_onboarding_reporting_defaults`.
- [ ] Sign-up with Google (auto-provisioning) — needs a `googleSubject` column +
  org creation flow
- [x] Complete password reset flow with email delivery
  _Verified complete 2026-10-22: Forgot/reset pages exist (`apps/web/src/app/forgot-password`, `reset-password`); mail goes through `EMAIL_PROVIDER` (`container.ts:538`)._
- [ ] Email verification on signup
- [ ] Onboarding wizard progress persistence
- **Frontend:** login/signup hardened, honest forgot-password guidance, derived
  onboarding checklist (Phase 2). Reset/verification require backend + email delivery.

### Feature 05 — Donor Template Manager (v2, rebuilt 2026-09-27; verified live 2026-09-27/28)
Full rebuild — see `Features/05-Donor-Template-Manager-Plan.md` (the design) and
`demo/verification-demo-1.md` (live verification, incl. two real bugs found and
fixed against a real donor DOCX/PDF). Superseded the entire earlier "Pending
Enhancements" list under this heading (stale paths/claims removed).
- [x] Structure-preserving parsing for DOCX/PDF/XLSX/CSV/TXT (`packages/infrastructure/src/parsers/structured/`).
- [x] LLM extraction (source-grounded, ungrounded items dropped) with a heuristic
  fallback (`FallbackTemplateExtractionService`); a no-structure-detected outline
  is always flagged `CANONICAL`, never silent.
- [x] Section hierarchy, donor instructions/questions/required tables/annexes/
  compliance rules extracted and threaded into both AI writers.
- [x] Lifecycle (`EXTRACTING → NEEDS_REVIEW → REVIEWED`) with per-version
  snapshots (`DonorTemplateVersion`); a full draft requires a REVIEWED template
  and pins that version onto the reporting period.
- [x] Web workspace: section tree editor, requirements editor, AI-brief preview,
  source panel with re-extraction, version diff, library/clone.
- **Known residual issues (see `demo/verification-demo-1.md` for detail):**
  - PDF-sourced templates have no equivalent of the DOCX TOC-hyperlink filter
    (PDF text has no anchor/hyperlink structure to detect a table of contents
    from), so a PDF template can retain a handful of TOC-duplicate section
    titles with a trailing page number (e.g. both "Table 1: Activity Details"
    and "Table 1: Activity Details 7"). Correctly typed and guidance-excluded
    where relevant, just duplicated. Not yet fixed.
  - The cross-section numeric-contradiction lint (report-approval gate, not the
    Template Manager itself) does not recognise activity participant counts,
    `Project.budgetAmount`, or literal document/section reference numbers as
    grounded, so it can flag a majority-false-positive set of "unsupported
    figure" blockers on a report built from a template with page-number
    residue in section titles (which the AI writer sometimes echoes as if it
    were a real count). Needs the lint's grounding scope widened. Not yet fixed.

### Feature 06 — Logframe and Indicator Manager
- [x] Logframe drag-and-drop reorder / re-parent — **DONE 2026-09-27 (Phase 20)**.
  `PUT /v1/logframe-items/:id/position` + `LogframeItem.sortOrder`; domain
  `planLogframeMove` validates level and cycle rules; UI (`LogframeTreeEditor`,
  `@dnd-kit`) behind `LOGFRAME_DND_ENABLED`, plus a "Move to" picker. There was
  previously no move/reorder endpoint at all. See
  `imp/Phase20_setup_logframe.md`.
- [x] Indicator baseline/target progress visualization — **DONE 2026-09-27
  (Phase 20)**. `IndicatorProgressCard` on the indicator detail page (handles
  lower-is-better targets).
- [x] Excel/CSV logframe file import — **STRUCTURED**. `POST /v1/logframe/import`
  (`ImportLogframeTextSchema`) runs `ImportLogframeHandler` which calls
  `parseLogframeText` (domain parser: tabular CSV/TSV with fuzzy Level/Code/Title/
  Description header detection + line-based text with GOAL/OUTCOME/OUTPUT/ACTIVITY
  keywords, dotted/lettered codes, indentation, em-dash split) then creates actual
  `LogframeItem` records with parent resolution by level rank and code deduplication.
  Frontend: `importLogframeTextAction` + "Create logframe items" button at
  `/projects/[id]/logframe/import` → created/skipped count, warnings, item list,
  "View logframe" link. Drive import (`POST /v1/projects/:id/drive/import-logframe`)
  routes through the same handler.
- [ ] AI logframe structuring from pasted text — **NOT in UI**. Add logframe item
  form is manual entry only; no AI structuring option.
- [x] Disaggregation tracking (Male/Female/Children/Disability) — **IMPLEMENTED in UI**.
  `NewActivityForm.tsx` has fields for `participantsMale`, `participantsFemale`,
  `participantsChildren`, `participantsDisability`. Detail page displays these.
  Separately, **indicator-value** disaggregation (distinct from activity
  participant counts above) shipped 2026-09-27 (Phase 20):
  `IndicatorUpdate.disaggregationJson`, validated per-dimension sum for
  NUMBER/CURRENCY indicators (`validateDisaggregation`,
  `disaggregationMustSum`), editable per row in the period entry grid. Not yet
  fed into report generation/grounding.
- [x] Bulk indicator import from Excel — **WIRED**. `POST /v1/indicators/parse-file` uses
  `TolerantDocumentParser`. Frontend has "Import indicators" button at
  `/projects/[id]/logframe/indicators/import` that accepts XLSX/CSV/TXT and shows
  extracted text for review.
- **Frontend:** results hierarchy tree, linked indicator definition/detail,
  indicator creation + update + verify wired to real routes (Phase 2 plus the
  post-implementation integration audit). Excel/CSV import wired for both logframe
  items and indicators. AI structuring remains backend.
- [x] **Spreadsheet-style indicator data entry** — **WIRED**. Per-reporting-period
  grid at `/projects/[id]/reports/[periodId]/indicators` (linked from the reports
  list, report workspace, and setup page). Rows come from the project logframe;
  bulk upsert is one call per sheet (`POST /v1/indicator-updates/bulk`), one
  `IndicatorUpdate` per (indicator, period) enforced by a new unique constraint,
  verified rows are locked, and Google Sheets import (`POST /v1/indicator-updates/
  parse-sheet`) previews a mapped sheet before applying it to the grid. See
  `Features/06-Logframe-And-Indicator-Manager.md`.

### Feature 07 — Evidence Library
- [x] **Google Drive primary storage (link-first)** — `storageProvider=GOOGLE_DRIVE`;
  `POST /v1/evidence/link-drive` links Drive files without a byte copy. See `gdrive.md`.
- [x] **Reporting-period tagging (2026-08-30, release `20260829160000`)** —
  `POST /v1/evidence/:id/period` + an inline "Reporting period" picker in the
  evidence library; readiness "Evidence" score counts the union of period-tagged
  + indicator-update-attached + activity-attached evidence. See
  `Features/07-Evidence-Library.md`.
- [ ] R2 storage wired via env for production (adapter exists, config placeholder)
- [ ] Google OCR tagging by `driveFileId` (currently byte-based Tika for LOCAL/R2)
- [ ] Bulk file upload (zip import)
- [ ] Video/audio file support
- [ ] Evidence batch operations
- [ ] **Observed 2026-09-27** (`demo/verification-demo-1.md`): a report's "Evidence
  log" annex said no evidence was recorded even though evidence files were
  uploaded and verified for the same reporting period just before generation.
  Suspected cause: `SemanticEvidenceRetriever`/embedding generation for newly
  uploaded evidence is asynchronous and hadn't caught up before the section
  writer ran. Not investigated further; worth a look if it reproduces outside
  a same-minute upload→generate demo sequence.
- [x] **Inbound ingestion (GDrive/SFTP)** — signed `/internal/evidence/upload`
  route + `gdrive_ingest`/`sftp_ingest` Kestra flows wired and deployed; `gdrive_ingest`
  is now **reference-only** (sends `driveFileId`, no base64 copy). Gated on
  SuperAdmin `CONNECTOR` credentials + Kestra secrets. See `imp/KESTRA-PLUGINS.md`.
- **Frontend:** project search/list, upload queue, detail + preview, verification,
  plus the organization evidence queue (Phase 4 in code plus the post-implementation
  integration audit). Drive evidence opens via Google Drive web link. R2/zip/media
  remain backend.

### Feature 08 — AI Evidence Tagging
- [ ] Real confidence scoring from LLM
- [ ] Real sensitivity detection
- [ ] Low-confidence highlighting in UI
- [ ] Batch tagging for multiple files
- [x] **Real document text for tagging** — `evidence_parse` Kestra flow fetches
  the actual file bytes (`/internal/evidence/:id/content`) and runs Apache Tika
  text/OCR extraction before the worker suggests tags; **staged (gated)** on the
  Tika plugin being loaded and the flow deployed. See `imp/KESTRA-PLUGINS.md`.
- **Frontend:** tag review requires human confirmation; shows only real
  confidence/sensitivity when supplied (stub backend, honestly labeled).

### Feature 09 — Activity Update Capture
- [ ] Wire real LLM provider for AI polishing
- [ ] Bulk activity update import
- [ ] Recurring activity templates
- [ ] Photo gallery view for activity evidence
- **Frontend:** capture form, AI assistance with original-vs-suggestion, review
  (Phase 4 in code). Real LLM/bulk/recurring remain backend.

### Feature 11 — AI Report Draft Generator
- [x] **Product recovery P0+P1 (2026-08-30, release `20260829160000`)** — fixed the
  writer↔verifier↔human boundary: numeric-atom parser (thousands separators,
  embedded-code digits, ambiguous tokens), temporary + relaxed narrator number
  discipline, tolerant verifier (target/baseline references, derived-percent
  1/2-decimal), human-readable failure detail, per-section fallback surfacing
  (`generatedWithAi` banner), generation ETA + Stop (`cancel-generation`),
  workspace claim resolution (Accept-with-note/Exclude) + Review/Preview views,
  "What to do next" panel. See
  `imp/RECOVERY-PLAN-IMPLEMENTATION.md` and `Features/11-AI-Report-Draft-Generator.md`.
- [x] Real LLM drafting (2026-08-17 — SuperAdmin MiniMax/DeepSeek config, live in production)
- [x] AI-credit metering — stub fallback never billed (2026-08-17)
- [x] Actual source reference population from evidence (2026-08-17 — real document
  text persisted as `EvidenceFile.extractedText` via the Tika `evidence_parse` flow
  and cited through `EvidencePackageBuilder`; activity + indicator-update narrative
  context now feeds the generator; statement-level sources render in the workspace)
- [x] **Previous-period comparison text (2026-08-18)** — `VerifiedFinding.comparisonValue`
  is emitted by `computeIndicator` (was computed then dropped) and the narrator
  describes period-on-period change; indicator names/types/baselines/targets,
  deterministic `performanceEvaluation` gating, project/period/donor-template
  context blocks, per-section guidance (input type, mandatory questions, evidence
  needs, word limits), evidence metadata, participant disaggregation, and a
  worked example also shipped (release `20260818074405`). See
  `Features/20-report-gen.md` §17.
- [x] **Structured claim verification with reason codes (2026-08-19)** — gate
  decisions consume `VerificationReasonCode` enums (`gateKindForReason`), never
  prose detail; revision-bound assertions carry `revisionId`/`revisionHash`,
  span offsets, numeric atoms, and materiality. Coverage gaps project into
  `UNSUPPORTED_REPORT_CLAIM` checklist items with deterministic dedup keys.
- [x] **AI Reporter multi-step writing + semantic retrieval (2026-08-28)** —
  `AiReporterDraftGenerator` behind `IReportDraftGenerator` (feature-flagged
  `AI_REPORTER_ENABLED`) calls a Python worker (`apps/workers/app/ai_reporter.py`)
  that runs a **draft → critique → refine** loop (LangGraph, plain sequential
  fallback) under a versioned writer contract; **pgvector semantic retrieval**
  (`embedding` column on `EvidenceEmbedding`, HNSW cosine index, OpenAI/Ollama
  embedding generators, `SemanticEvidenceRetriever` behind `IEvidenceRetriever`,
  `embedding:backfill` CLI); **prior-period intelligence**
  (`DeterministicPriorPeriodService` feeds approved prior narrative into the
  writer brief). Golden corpus grown to 8 cases with a `repetition` qualitative
  metric (`reporting:eval` 8/8). See `imp/AI-REPORTER-IMPLEMENTATION-PLAN.md` §11
  and `Features/11-AI-Report-Draft-Generator.md`.
- [x] **AI Reporter v2 (2026-08-29):** typed artifacts
  (`TABLE | CHART | LIST | KEY_VALUE | QA | DELTA`) persisted in
  `ReportArtifact` + `ReportArtifactRow` (migration
  `20260828200000_ai_reporter_artifacts`, RLS forced); per-inputType outline
  templates; deterministic chart suggestion heuristic; 9 deterministic
  artifact validators mirrored Python + TS (numeric exactness, table citation,
  chart data grounding, mandatory-Q&A coverage, delta from prior, word count,
  repetition, banned phrases, artifact ordering); per-section timeout
  (`AI_REPORTER_DRAFT_TIMEOUT_MS=45000`) with **per-section fallback** (a single
  slow section no longer demotes the whole draft); eval corpus grown to 25
  cases with new metrics (`banned-phrase`, `qa-coverage`,
  `narrative-length-vs-target`, `artifact-coverage`, `citation-density`).
  Worker code split into a 12-module SRP package
  (`apps/workers/app/ai_reporter/`). Full deploy timeline, gate results, and
  lessons learned in `imp/AI-REPORTER-2-RESULTS.md`. All 25/25 eval cases pass.
  See `imp/AI-REPORTER-2-IMPLEMENTATION-PLAN.md`, `Features/11-AI-Report-Draft-Generator.md`,
  `AGENTS.md` (AI Reporter 2 contracts).
- [ ] **AI Reporter v2 controlled rollout (deployment-dependent):**
  feature flag `AI_REPORTER_ENABLED` is **off by default** as of 2026-08-29;
  the controlled rollout (preview tenant → 2 pilot tenants → default) is the
  next step. Procedure in `imp/AI-REPORTER-2-POSTDEPLOY-RUNBOOK.md`. Sequence:
  flip flag for the internal `donordesk` tenant, run a non-trivial draft
  end-to-end, observe `report.draft.section.fallback` rate and validator
  failure events; if clean for ≥7 days, flip flag for 2 external pilot
  tenants (one ECHO, one Gavi/GF); if clean for ≥7 more days, flip for all
  tenants and remove the legacy `LlmReportDraftGenerator` factory path
  (the class is retained for emergency rollback).
- [ ] **AI Reporter frontend artifact renderers** (Phase 7 of v2):
  TABLE renders via the existing TanStack table; CHART reuses the ECharts
  renderer (`buildChartOption`); LIST / KEY_VALUE / QA / DELTA need new
  components. The persistence + read paths are already live (the api returns
  `artifacts` per section via `GetReportDraftHandler`); the web UI rendering
  is the remaining work. See `Features/11-AI-Report-Draft-Generator.md`
  "Frontend artifact renderers" entry.
- [ ] **LLM-judge evaluation (2026-08-28, optional):** the deterministic
  `repetition` signal and numeric/grounding/limitation gates are the shipped
  baseline; an LLM-judge for qualitative metrics (coherence, donor quality,
  period-comparison) can be layered on the same metric surface without touching
  the hard gates.
- [x] **Consolidated exception surface (2026-08-30, release `20260829160000`)** —
  the report workspace now has a Review view with per-statement Accept-with-note /
  Exclude actions and an idempotent unsupported-claim projector (resolved items
  are never recreated), replacing the former "wall of checklist items" flow.
  See `Features/12-Missing-Evidence-And-Compliance-Checklist.md`.
- [x] Executive summary auto-generation
  _Verified complete 2026-10-22: Built: synthesis sections (executive summary, conclusion) are drafted automatically after other sections (AGENTS.md, Report Editor / AI Reporter notes)._
- [ ] Donor-specific tone adjustment
- **Frontend:** generate/regenerate AI draft + manual blank fallback; section-level
  and statement-level source references, accurately labeled (Phase 5 + 2026-08-17).

### Feature 12 — Missing Evidence and Compliance Checklist
- [x] Automated checklist generation on period start
  _Verified complete 2026-10-22: Built: checklist auto-generation (Feature 12, status line)._
- [ ] Real-time checklist updates as evidence uploaded
- [ ] Checklist item templates by donor type
- [ ] Email notifications for critical items
- **Frontend:** checklist view grouped by severity, resolution (start/resolve/accept
  risk/N/A) with required note + confirmation, readiness explanation (Phase 5).

### Feature 13 — Review and Approval Workflow
- [x] **Claim resolution in the workspace (2026-08-30, release `20260829160000`)** —
  per-statement Accept-with-note / Exclude inline in the section editor and in
  the aggregated Review view; approval blockers now render as actionable,
  human-language messages. See
  `Features/13-Review-And-Approval-Workflow.md`.
- [ ] Email notifications for mentions
- [ ] Review deadline tracking
- [ ] Automated reminders for pending reviews
- [ ] External reviewer access (donor portal)
- **Frontend:** comments thread, submit/approve lifecycle, pre-approval summary
  (Phase 6). No reject endpoint exists; email/reminders remain backend.

### Feature 14 — Export Module
- [x] Report charts embedded in DOCX/PDF exports (2026-08-17 — ECharts SSR→sharp PNG, `chart-png-renderer.ts`)
- [x] **Export intent + submission snapshot binding (2026-08-19)** — `POST /v1/exports`
  accepts `exportIntent` (`INTERNAL_REVIEW` watermark vs `DONOR_SUBMISSION`
  requiring a sealed `SubmissionSnapshot`); the export builder enforces the
  invariants server-side.
- [x] **Real `docxtpl` worker fidelity (2026-09-18, NOT YET DEPLOYED)** — the
  documented swap point is closed: full detect→auto-map→review→approve→lock→
  render flow built end-to-end (structural DOCX parser, pure auto-mapper,
  4 new use-case handlers, 6 new API routes, new `apps/workers/app/donor_template/`
  docxtpl worker package). Dark-launched behind `DONOR_TEMPLATE_RENDER_ENABLED`;
  falls back to the unchanged generic DOCX for every tenant that hasn't gone
  through the new flow. See `Fixes.md` "Systematic fix of the 8
  AI-report-generation audit findings". Still needs: migration applied to a
  live DB, a deploy, and one real donor template piloted end-to-end before the
  flag is enabled in production.
- [ ] Export progress tracking
- [ ] Automated export on period close
- [ ] Export to Google Drive / Dropbox destination
- **Frontend:** preflight, guided wizard, history, protected download, and a
  dedicated period export center route (Phase 6 plus the post-implementation audit).
  Export builder is stub-backed in non-production.

### Feature 15 — Dashboard
- [ ] Customizable dashboard widgets
- [ ] Comparative metrics (vs previous period)
- [x] Report section charts (2026-08-17 — per-section BAR/LINE/PIE/AREA/RADAR/GAUGE in the report workspace; dashboard trend charts remain roadmap)
- **Frontend:** authoritative Home (My Work first, deadline bands, linked counts),
  My Work queue, project portfolio (Phase 3). Widgets/charts remain roadmap.

### Feature 17 — Basic Settings
- [x] Email notification delivery (currently logs only)
  _Verified complete 2026-10-22: Same as above: smtp/postmark delivery is wired; the logs-only default applies only when `EMAIL_PROVIDER` is unset._
- [x] Two-factor authentication
  _Verified complete 2026-10-22: Built: TOTP two-step sign-in (Feature 31 addendum; `totp-mfa-service.ts`; `/v1/auth/mfa/*`). Not available to outside partners._
- [ ] Session management UI
- [ ] Data export (GDPR compliance)
- **Frontend:** org profile + AI-enabled control, capability-gated (Phase 7).
  Email/2FA/session-management/GDPR export remain backend.

## Feature 18 — Project Creation Wizard (implemented 2026-08-15)

**Deployed:** release `20260815054218`; migration `20260815000000_project_bootstrap`;
RLS on 24 tables. See `Features/18-Project-Creation-Wizard.md`.Implemented:
- Derived readiness (`ProjectReadinessService`) with machine-readable blockers;
  authoritative reporting-period gate (ownership, readiness, date bounds, overlap,
  immutable template/profile snapshots); Local + Google Drive project workspace
  provisioning (idempotent, retryable, repairable, stable appProperties identities);
  per-project reporting profile (tone, language, formatting rules, word-count
  overrides, deadline offset, auto-period flag); setup checklist + profile form UI;
  wizard redirect to `/projects/[id]/setup`; editable dates/budget; lifecycle
  (DRAFT→ACTIVE, archive/restore, completion); `project.setup`/`project.archive`
  capabilities.

Remaining follow-ups (tracked here, not claimed):
- [x] **Account-wide reporting defaults** — implemented 2026-08-15: new projects
  are seeded with a `ReportingProfile` from `Organization.reportingDefaults`
  (default tone, language, formatting rules, deadline offset, auto-period
  creation). Configured at `/onboarding/reporting-defaults`.
- [ ] **Account-wide notification preferences** (deadline reminder recipients /
  lead time), **timezone**, and **default currency** onboarding steps —
  anticipated, deferred.
- [x] **Indicator-update submit / request-correction / reject routes** — **DONE
  2026-09-27 (Phase 20)**. `POST /v1/indicator-updates/:id/request-correction`
  and `/reject` (`IndicatorUpdateReviewReasonSchema`, permission
  `indicator.verify`); domain transition guards added to `IndicatorUpdate`
  (`requestCorrection`/`reject` previously had none and no callers).
- [x] **Indicator-update history read model** — **DONE 2026-09-27 (Phase 20)**.
  `GET /v1/indicators/:id/updates` (`ListIndicatorUpdatesHandler`, oldest period
  first); the indicator page's "not exposed" note is replaced by
  `IndicatorHistoryPanel` + `IndicatorVerificationPipeline` +
  `IndicatorProgressCard`. The per-period grid
  (`GET /v1/reporting-periods/:id/indicators`) remains the primary data-entry
  read path.
- [x] **Automatic recurring reporting periods** — `autoPeriodCreation` flag stored
  _Verified complete 2026-10-22: Runtime use: `packages/application/src/use-cases/reporting/ensure-auto-period.ts`._
  on the profile; scheduling job not yet implemented (Feature 18 §5.5).
- [ ] **Deadline-reminder wiring to the reporting profile** — `deadlineOffsetDays`
  stored; `generate-deadline-reminders` not yet profile-aware (Feature 18 §5.5).
- [x] **Per-project membership ABAC enforcement** — `ProjectMember` is fully
  _Verified complete 2026-10-22: Built: project boundary and membership rule (Feature 31; `project-boundary.ts`)._
  implemented (role + status, repo, API, Team UI, audit; 2026-08-16) but
  `list-projects` is still tenant-wide, not filtered by membership (Feature 18
  §5.4, FE-B03).
- [ ] **Google Drive project folders need real OAuth client credentials** — code is
  live but tenant provisioning requires the Google Cloud project + service account
  (pending.md "Wire the Drive token store"); Local/R2 tenants are NOT_REQUIRED.
- [ ] **Project copy/duplicate, donor/partner entities, deletion/retention** —
  deferred per Feature 18 §5.6/§5.7/§5.9.
- [x] **Wizard draft persistence (2026-09-27, Phase 20)** — the creation wizard
  now saves in-progress answers to browser `localStorage` for 24 h with a
  "Resume draft / Start fresh" prompt; previously work was lost on refresh
  despite the wizard's own copy claiming it was "kept in your browser".
- [x] **Readiness score breakdown UX (2026-09-27, Phase 20)** — the project
  overview's readiness panel now shows each dimension's weight, points
  contributed, a fix-it link, and the data-quality cap explanation; the
  reporting-period `<select>` on that page previously did nothing when
  changed and now actually switches the displayed period.
- [ ] **Project template / "create from sector template" (Phase 20 item A1) —
  BLOCKED, needs a decision.** `SectorTemplatePack` has a domain entity and a
  Prisma table but no repository implementation, no seeded packs, no
  authoring UI, and its shape (levels `goal/purpose/output/activity`, flat
  nodes with no parent links, no indicator↔node link) does not map onto the
  logframe. See `imp/Phase20_setup_logframe.md` §"A1 — why it is blocked" for
  the two proposed alternatives (curated pack library, or "copy logframe from
  an existing project").
- [x] **`PUT /v1/indicators/:id/semantics` has no permission rule** — found
  _Verified complete 2026-10-22: Rule exists: `apps/api/src/middleware/authorization.ts:77` (`logframe.manage`)._
  during the Phase 20 audit; any authenticated user can currently change an
  indicator's calculation semantics. Left unchanged pending a decision on
  whether to restrict it to `logframe.manage` (would need to confirm today's
  callers all hold that permission first).

## Feature 19 — Tiers and Payments (Creem live in test mode 2026-08-18)

**Deployed:** releases `20260818053116` (Phase 4 reconciliation + thanks page) and
`20260818061120` (Continue checkout flow + trial removal). See
`Features/19-Tiers-And-Payments.md`.

Implemented:
- Entitlements, AI-credit quotas, usage counters, SuperAdmin credit + tier
  management (2026-08-17).
- Creem billing adapter live in **test mode** (`BILLING_PROVIDER=creem`,
  `CREEM_TEST_MODE=true`) with four test product IDs, API key, webhook secret,
  and `POST /v1/webhooks/creem` raw-body HMAC verification.
- Phase 4 reconciliation: `ReconcileBillingSubscriptionsHandler`,
  `ReconcileManagedStorageUsageHandler`, `ReleaseStaleUsageReservationsHandler`,
  `RetryBillingInboxHandler` (+ dormant `ExpireLocalTrialsHandler`), all exposed
  as `/internal/billing/*` Kestra routes; shared `BillingSubscriptionSynchronizer`.
- Webhook tenant resolution from checkout `metadata.tenant_id` with local-mapping
  fallback (both Creem and stub adapters parse metadata).
- Checkout return page `/thanks` with redirect-signature verification and quick
  setup links; `/checkout` route creates the Creem session server-side.
- Pricing **Continue** buttons (Team/Growth) → signup → `/checkout` → Creem;
  Google paid signups route the same way.
- **14-day trials removed** — every workspace starts on free STARTER; no trial
  grants, no trial copy, `trialDays` nulled, `isPlanForTrial` false.

Remaining (tracked here, not claimed):
- [ ] **Fix live product prices on creem.io** — live products are priced
  _Host check 2026-10-22: `CREEM_TEST_MODE=false` on production (live). Product IDs are set; prices still need checking in the Creem dashboard._
  $59.99/$590.99/$149.99 (Growth Yearly is correct at $1,490) but the catalog
  (`PLAN_CATALOG` in `packages/domain/src/contexts/billing/plan.ts`) and the
  pricing UI advertise $59/$590/$149/$1,490. Align creem.io prices to 5900 /
  59000 / 14900 / 149000 cents so charged amounts match what customers see.
- [ ] **Verify Creem webhook URL + secret on the dashboard** — the webhook
  registered on creem.io now uses the live secret `whsec_<redacted>`
  and Endpoint URL `https://donordesk.online/v1/webhooks/creem` (verified
  end-to-end 2026-08-18: signed webhook → 200 handled, wrong secret → 401;
  `api.donordesk.online` subdomain has no DNS record; the `/v1` OLS context was
  added 2026-08-18 so the main-domain path is live). Merch approval,
  payout/countries, portal UX verification, and Terms/DPA wording are Phase 0
  follow-ups.
- [ ] **Wire Kestra schedules for reconciliation** — the `/internal/billing/*`
  handlers are deployed but the Kestra flows that trigger them hourly/daily are
  not yet created.
- [ ] **Enterprise custom contract provisioning** — not yet implemented.
- [ ] **Reconciliation metrics/alerts + failed-event runbook** — Phase 4
  remaining item.
- [ ] **Seven-day past-due grace runbook verification** — Phase 4 remaining item.
- [ ] **Controlled enforcement (Phase 6)** — report-mode comparison, cohort
  enablement, conversion/margin monitoring — not started.

## Notes
- Signup/login 500 errors are fixed; see `memorybank/Fixes.md`.
- **LLM JSON parsing — recurring MiniMax trap:** MiniMax emits **literal
  unescaped control characters inside JSON string values** (real `\n`/`\t`/`\r`
  in `content`) AND **truncates long outputs at the token budget** (table-heavy
  sections). This has broken AI report generation **four times** (2026-08-17
  stub/billing, 2026-08-20 raw-JSON-as-content, 2026-08-20
  all-sections-fallback-to-stub, 2026-08-20 short-sections-only due to 1500
  maxTokens truncation). The mandatory rules: any LLM JSON parser MUST attempt
  a control-character repair pass (`repairUnescapedControlChars`) AND a
  truncation-completion pass (`completeTruncatedJson`) before treating a
  response as malformed; must NEVER store an unparseable JSON-looking response
  as narrative prose; and section `maxTokens` must never be set below the
  largest realistic section output (4096). The fix applies to the whole report
  (shared `parseSections`). See `memorybank/Fixes.md` (2026-08-20) and
  `Features/11-AI-Report-Draft-Generator.md`.
- The `LlmModel` / `LlmPrompt` tables are global (no `tenantId`) and are
  intentionally not RLS-tenant-isolated.
- All 17 MVP features documented in `memorybank/Features/`
- Demo USAID project **Emergency Education Response Programme (EERP-2026)** was
  seeded into production for tenant `mnpiracha@gmail.com` (GEC) on 2026-08-20
  (`packages/infrastructure/src/db/seed-eerp.ts` +
  `seed-eerp-evidence-activities.ts`). Directly-seeded projects must include a
  ready `ProjectSetup`, a `ReportingProfile`, and `REVIEWED` template sections to
  pass the reporting-period readiness gate — see `Features/18-Project-Creation-Wizard.md`
  §4.5 and `memorybank/Fixes.md` (2026-08-20).

## Done (2026-09-01)

> **Done:** Report-Quality root cause fix + UX reorganisation (Increments 1–5) +
> deploy hardening + SaaS → Contabo runtime provisioning + MiniMax fix. Releases
> `20260831154253` and `20260901140002` to donordesk.online; browser-verified;
> zero regressions in domain (108) / application (86) / infrastructure
> (165+) / api-web typecheck.
>
> Full record: `memorybank/Fixes.md` (section "Report-Quality root cause +
> … AI runtime provisioning (2026-08-31 / 2026-09-01)") and
> `memorybank/imp/RUNTIME-PROVISIONING.md`. The frozen reporting
> architecture and UI are unchanged.
>
> Open sharp edge (deploy-tooling, not product): when an operator saves a
> provider on sa.donordesk while the api is already running, the api's
> `upsertConfiguration` writes the env files and *should* restart workers,
> but in one observed case the workers restart did not take effect and the
> worker held a stale key (→ 401 against the new provider). Operational
> mitigation: a one-time `systemctl restart donordesk-workers`. A more
> robust detection (verify worker pid loaded the new env, with a stronger
> retry) is tracked as a deploy-tooling item — see
> `memorybank/contabo-ops.md` (Runtime provisioning section, sharp-edge
> note) and `memorybank/imp/RUNTIME-PROVISIONING.md` §8.

## Done (2026-09-18)

- [x] **AI Reporter latency rework (2026-09-18)** — closes out the
  section-generation performance rework previously noted as deferred
  (`memorybank/Fixes.md`, "Systematic fix of the 8 AI-report-generation audit
  findings"). The v1 **draft → critique → refine** loop noted above
  (2026-08-28) is collapsed to a single LLM call per section (draft only,
  with a self-review rule added to the writer contract); the deterministic
  `artifact_validators.run_all` gate is unchanged. Sections that were
  previously drafted strictly one after another now draft with bounded
  concurrency (`AI_REPORTER_SECTION_CONCURRENCY`, default 3). The per-section
  timeout (`AI_REPORTER_DRAFT_TIMEOUT_MS=45000`, noted above at 2026-08-29)
  now actually cancels/abandons a slow in-flight call instead of only
  checking elapsed time after the blocking call returns. See
  `memorybank/Fixes.md` ("AI Reporter latency rework — single-call pipeline +
  parallel sections", 2026-09-18) for the full file-by-file record.

## Phase 33 — open items (2026-10-28, updated with the deploys)

Status by batch: `imp/phase33-competitive-parity-plan.md`. Operator facts: `docs/runbooks/phase33-operations.md`.

**Needs a person (cannot be done from the server):**
- Browser pass done 2026-10-28 (`demo/verification-2026-10-28-site-and-phase33.md`): smoke of 50 pages, Ask on the real model, dashboards, forms, API/MCP, Studio, map all passed. **Still owed:** real-phone airplane-mode test, dashboard drag, Kobo/SurveyCTO, two-step requirement, native translation review, Ask timeout on broad questions, `/field` offline status message.
- [ ] Sign in on donordesk.online with your own account and check: the Ask tab (with Ask switched on in a test organisation only); a dashboard (drag, resize, share, open the link in a private window); a collection form with a photo question; the field app in airplane mode; the language switcher in French and Arabic; the Security page's requirement card.
- [ ] **Ask DonorDesk against the real model**: run a set of golden questions and record how often it answers, drops sentences or says "not found", before any public claim (plan §5).
- [ ] **KoboToolbox and SurveyCTO**: create a connector against a real form and check "Check the connection" first. The request shapes were written from the documented APIs and never run.
- [ ] **Translations**: a native speaker reviews French, Spanish and Arabic (`features/i18n/messages/`). Arabic layout checked on the older screens, which still use left/right classes.
- [ ] **Back up `CONNECTOR_SECRET_KEY`** from `/opt/donordesk/shared/api.env` (a copy is in `~/donordesk-secrets/`, outside the project).

**Decisions for the owner:**
- [ ] Local trials: keep `TRIALS_ENABLED` off, or switch on (only with the trial-abuse decision below).
- [ ] Trial abuse by company domain: allow, or cap trials per non-free-mail domain (free-mail domains are never blocked by domain).
- [ ] Dedicated hosted instances for Enterprise: yes or no, and price. Customer self-hosting: not before about three requests (memo §4).
- [ ] Whether to require two-step sign-in for the organisation, and from when (feature 52).

**Built but unverified, or deliberately incomplete:**
- [ ] 33.11 Finance and standards (cost per result, IATI export): not started.
- [ ] Ask: follow-up questions, cross-project questions, saved answers: not built.
- [ ] Dashboards: password-protected links and filtering by place, group or status: not built. (Number tiles, KPI tiles, map tiles, project lists, the viewer's period filter and pinning to Home were built in Phase 35; table, text and report widgets, tabs, full screen, print and a project filter in Phase 34.3; the look, View data, low-data mode and richer share links in Phase 39.)
- [ ] Connectors: scheduled syncs, select-multiple and repeat groups, photos from the other tool: not built.
- [ ] Places: place targets, map of the roll-up, "Where we work" assignment: not built.
- [ ] Public API and MCP: per-key limits survive restarts? No (in memory). Pagination: not built.
- [ ] Offline field app: indicator entry offline and background sync: not built.
- [ ] Trial-ending notice does not yet list what the free plan's limits will do to work in progress (memo T5).
- [ ] ISO/IEC 27001: not certified; the gaps are in memo §3.

**Known inconsistencies:**
- [ ] Product version is 4.000 in headers and the legal pages; the npm `package.json` versions remain `2.0.1` (npm versions are separate; `4.000` is not valid semver).
- [ ] Historical sentences "introduced in Version 1.93" are kept as they were written.

## Phase 34 (deployed 2026-10-28, `releaseId=20261028133938`; plan `imp/phase34-devresults-parity-plan.md`)

**Owner checks, not yet done by a person in the signed-in production app:**
- [ ] Chart Studio (several kinds, save, versions, add to dashboard), the Entry Sheet (paste, fill, autosave, offline, Excel round trip), the template gallery and editor, dashboard tabs / full screen / print, the Maps screen and the KML / GeoJSON downloads, bookmarks, the report builder (breakdown by group, add to dashboard), the indicator "By group" pie.
- [ ] The fr / es / ar text of the new screens read by a native speaker; right-to-left layout of the new screens.
- [ ] Boundary licence decision for "all possible boundaries" (34.4).

**Left to build:**
- [x] Viewer-side period filter, pin a dashboard as a Home tile and the number-tile widget were built in Phase 35. [ ] Cross-filtering by place, group or status (needs an API change); sections in a tab.
- [ ] Maps Studio proper: layers, time slider, uploads (KML / GeoJSON / shapefile), photo layer, place panel, print, all-country boundaries, online-tile opt-in, choropleth below country level.
- [ ] Linked forms; subtotal rows; place breakdown in reports.
- [ ] 34.6 finance register (multi-currency with manual rates, advances, cost per result, IATI); 34.7 notes wall, library, gallery, calendar feed, merged timeline; 34.8 document templates and sign-off; 34.9 partner home and publishing; 34.10 accessibility audit and performance budgets.
- [ ] Population pyramid; server-side PNG for the donor-template Word export; the English sentences written by the chart validator, the report notes and the admin template screens are not translated.
- [ ] Entry Sheet: places × periods layout, editing earlier periods in the sheet, per-column history and comments.
- [ ] Host disk was 83% full at the deploy: remove old `/opt/donordesk/app.failed-*` trees and old releases when convenient.

## Phase 36: easier data entry (2026-10-30, DEPLOYED `releaseId=20261030110007`, commit `4726a4ac`)

Plan, rules and deploy steps: `imp/phase36-easy-data-entry.md`.

- [x] Deploy: done 2026-10-30 (migration first after a fresh dump, then `deploy-fast.sh`; `/ready` 200).
- [ ] Signed-in browser check with the user's own account: Enter data (online and offline), the "Save and hand in" button with simple review on, typing an overdue value on the Overview, "Collect this with a form", Bring in data.
- [ ] Run the usability test in the plan (a field officer and an M&E officer, with and without simple review) and record the times.
- [ ] Four-language copy for the new screens (English only today).
- [ ] Breakdown entry inside Enter data (today it links to the period's sheet).
- [ ] Decide whether the old form view of the grid can go once narrow screens are covered by the sheet or Enter data.
- [x] Local API tests: fixed 2026-10-30 by creating a local `donordesk` database (migrations + `rls.sql`); the API suite is 67/67 when run with `DATABASE_URL=postgresql://najeeb@localhost/donordesk`. The API tests default to a `test` role that does not exist here.

## Phase 37 (AI setup wizard v2) (2026-11-01, DEPLOYED, final release `20261101195215`; plan `imp/phase37-setup-wizard-v2.md`)

- [x] Built, tested and deployed: document kinds, document map + section router, exact readers (Gantt, budget summary and detail with reconciliation, logframe matrix, indicator table, labelled fact cells), voted results structure, link resolver, review tools, apply waits for Drive folders. Run on the real model (table in plan §9). Commits `80417cef` … `48a78d70` on `0015-compitition`, **not pushed**.
- [x] Real-model run (Haiku, AMAN pack, runs 2–10): 79–88 s; goal 1 / outcomes 2 stable after the document map; budget reconciles. This closes the Phase 36 "real-model run" item for one pack.
- [ ] More donor packs through the wizard (EU, UNICEF, GCF), then widen the `sectionTitles` lists where a part found no section; record the same table.
- [ ] Only 4–13 of 123 Gantt activities are placed under a result automatically (see plan §10 for the options; check the work-plan import accepts a non-activity logframe code before linking to outcomes).
- [ ] Assign headings that match no list with one cheap model call (build when a pack shows a gap).
- [ ] Drag-and-drop for the results tree (today: level and parent dropdowns).
- [ ] Native review of the French, Spanish and Arabic wording of the new screens.
- [ ] Add the Phase 37 invariants (plan §11) to AGENTS.md.
- [ ] Remove the test data on the demo tenant when the owner says so: projects "AMAN.01", "AMAN.01-VERIFY", "AMAN.01-VERIFY2", about 20 setup proposals (incl. all evaluation runs) and their Drive files.
- [ ] Push the branch (all Phase 37 commits are local).
- [ ] `packages/application/test/infographic-studio.test.mjs` "share links…" fails with or without Phase 37 (date dependent).

## Phase 36 (AI project setup wizard) (2026-10-31, DEPLOYED; plan `imp/phase36-ai-project-setup-wizard.md` §0a)

Not the same phase as "Phase 36: easier data entry" above; both were numbered 36.

- [x] **Deployed 2026-10-31, final release `20261031162744`** (commits `86d812e1` the wizard, `05879cb5` small site and doc corrections; branch `0015-compitition`; no migration after `20261102100000_project_setup_proposals`). Checked on production afterwards: French welcome, two documents accepted and referenced from Drive (none on the server's disk), sheet results read, AI-read parts report "Could not read" with a "Read again" button because the Anthropic account has no credit. The file transfer step took 586 s that day: if deploys keep stalling, give `scp` keepalive options in `scripts/deploy-fast.sh`.
- [x] Built: extraction (8 areas, parallel by dependency layer), review as slides (welcome, 11 steps, finish), apply through the existing handlers, project documents in the organisation's own Drive (staged, then moved into the project's `00-Project-Documents`), up to five documents per setup, token usage and priced cost, four languages, per-part "Read again", browser harness `test:setup-wizard`.
- [ ] **Real-model quality run** on 8 to 10 real anonymised proposals (bars in plan §10). Credit exists now and one pack (AMAN) was measured in Phase 37; the other packs are still owed. Do not advertise the feature until the numbers are recorded.
- [ ] Haiku 5.5 performance test once credit exists (speed, items found, items dropped as ungrounded). Superadmin config: provider `anthropic`, model `claude-haiku-5-5` typed exactly (a blank model defaults to `claude-opus-5`), key created inside a workspace (a workspace-less key is refused with HTTP 400).
- [ ] Native review of the French, Spanish and Arabic wording (`apps/web/src/features/project-setup/copy/`); the Settings card and the server's own error sentences are still English.
- [ ] **Decision for the owner: picking an existing Drive file** needs a wider Drive permission than `drive.file` (a new consent for every organisation). Not built.
- [ ] A cost estimate before reading (today only the actual usage afterwards).
- [ ] Add prices for Claude models to `LLM_PRICES_JSON` so cost shows as a number, not "not priced".
- [ ] Remove the `ZZ TEST` data on production when the owner says so: two draft projects ("ZZ TEST Blue Water (setup wizard test)", "ZZ TEST Drive check (setup wizard)"), about seven setup proposals, and six old test documents still on the server's disk under `/opt/donordesk/shared/storage/project-setup/` (made before documents moved to Drive), and the files of the unfinished test setups that sit in the Drive staging folder `DonorDesk / Project setup (documents in progress)` (discarding a setup removes its staged files).
- [ ] Add a check to `deploy-fast.sh` that starts `donordesk-superadmin` when it is enabled but not running (it was left stopped from 2026-10-27 to 2026-10-31).
- [ ] Signed-in browser check of the multi-document upload on production (single-document upload, move into the project folder and the finish slide were checked on 2026-10-31).

## Phase 39 (dashboard visual quality, instant tiles, share links) (2026-11-03, DEPLOYED `releaseId=20261103044136` and `20261103054323`; plan `imp/phase39-enh-dashboards.md` §12)

Verified in the signed-in test tenant on 2026-11-03 (`demo/verification-2026-11-03-dashboards.md`). Open:
- [ ] Delete the test dashboard **"Phase 39 check - Nutrition"** and revoke its share link "share-check" in the test tenant when the owner says so.
- [ ] Decide whether a share link needs a per-link switch to hide the plan and maps: today anyone with a link sees planned-activity titles, places and delivery state, and results by place (money, budgets and project lists stay out).
- [ ] Template charts that cannot draw for the mapped indicators (a scatter and a waterfall were created from the Nutrition template): make a template apply leave out a chart whose kind cannot show the chosen indicators, or say so before creating.
- [ ] The dashboard page's pin button should change to "Unpin" once pinned (the pin itself works).
- [ ] A single-slice pie is a solid disc; a one-period line chart shows a lone dot on an empty grid; the dark page's side glow stops at 900 px.
- [ ] The ⋯ menu for Edit/Remove (today visible buttons; the harnesses click them by name); filtering by place, group or status; hatched marks for unverified points; container-aware simplification of small charts.
- [ ] Measure the dashboard route's added JavaScript against the 15 KB budget; a throttled-network check that headline tiles paint before charts; low-data mode does not cover maps.
- [ ] Three of four maps added earlier to the test dashboard vanished before the second deploy; not reproduced (adding and saving a map works). Investigate if anyone reports lost tiles after a save.
- [ ] Re-run `pnpm --filter @donordesk/web test:visuals -- --update` after any look change and review the pictures; the committed baselines were taken before the toolbar and axis-label fixes.
- [ ] Native review of the new FR/ES/AR labels (KPI change and narrative sentences, Low-data mode, View data).
- [ ] The first deploy (`20261103044136`) was built from an uncommitted tree; the commits (`d63e1c2a`, `2f3b254e`) were made afterwards. `Temp/` (third-party donor files) is intentionally uncommitted.


## Phase 63 / 63b and the KP assessment (2026-11-23, DEPLOYED; `imp/phase63-field-officer-access.md`, `imp/kp-hf-assessment-2026.md`)
- [ ] The **invitation email carries no link** (the reset email was fixed the same day). Give `InviteUserHandler` the same `emailLink`, and show on the Team page that the link is shown there too.
- [ ] A **per-project switch** for "register people reached" and "enter indicator values" for the field role (needs a stored setting); today both are off for field officers.
- [ ] **One address, one organisation**: sign-in with the same address in two organisations opens the first match. Either refuse an invitation to an address that exists in another organisation, or let sign-in ask which organisation.
- [ ] KP assessment: assign the other 34 facilities; remove the old AGRC entry mnpiracha@gmail.com; replace the 25 rough pins and add the 8 missing ones from real GPS; create the reporting period before applying the OC1-1 total; decide whether the Foundation wants a score.
- [ ] Native review of `assess.facility.allDone` and the other assessor wording (fr, es, ar, ur, ps).
- [ ] Support article screenshots for the field officer's Home, Given to you and the form's single tab (text only so far).
- [ ] Older tests that fail without this phase: two API tests need a local Postgres, the external-access sample list lacks `entry-places`, the PCW "plain language" copy test, and a dashboard-template handler test (`a built-in template applies too…`).
- [x] The code of Phase 63, 63b and the support updates is committed.

## Phase 63c follow-ups (2026-11-23)
- [ ] A real phone and real loss of signal: download, fill, send with no connection, as a field officer (the checks ran in a phone-width desktop browser).
- [ ] Delete the four archived `ZZ-FO-…` scratch projects in the AGRC tenant (test data from the end-to-end runs).
- [ ] A draft project shows its "activate" banner to a field officer; hide it for roles that cannot edit the project.
- [ ] Other restricted roles (a compliance or grants role) could take their own rows in `ROLE_REACHABLE_PAGES`, `ROLE_REACHABLE_APP_PAGES` and `ROLE_ROUTE_ALLOWLISTS` if the owner wants them narrowed.
- [ ] Reading a file by id is still allowed to a field officer for the file's confidentiality level; no other project's files are reachable (project boundary).

## Phase 64 — the field app (2026-11-23, DEPLOYED `20261123182235`, `20261123184952`)
- [ ] A real-phone, real-signal-loss test of the field app (owner).
- [ ] Native review of the French, Spanish and Arabic `fa.*` copy.
- [ ] Archive the "ZZ Phone test" project (it still shows under Other forms for Pasha).
- [ ] The invitation email still carries no link.
- [ ] Pre-existing failing web unit test: "the words on this slide are plain language".

## Phase 68 — Articles section (2026-11-30, DEPLOYED `20261130172525`)
- [ ] **Review and test what `9764b88e` ("wip") shipped.** At the owner's request the whole uncommitted tree was committed and deployed with the articles: canvas data-table block (`DATA_TABLE`, `data-table-snapshot.ts`, `blocks-data-table.ts`), assessment scoring/document changes (`scoring.ts`, `assessment-document*.ts`, health-facility v2 kit), dataset form source, results map, boundary-tile script, canvas translations. Only the type check and the deploy's own health check ran on it; no tests, no browser check. Run the domain, application and infrastructure tests for those areas and look at a canvas and an assessment document in the signed-in app.
- [ ] Look at `/articles` and the first article in a browser (desktop and phone); only the HTTP status and the page title were checked on the live site.
- [ ] Publish the LinkedIn post (image `Temp/meal-data-quality.png`, caption and first comment in `docs/marketing/08-articles-and-linkedin.md`), link in the first comment.
- [ ] Next articles (ideas in the playbook); optional: author byline, RSS feed, "last updated" date.
- [ ] `Temp/` holds contact lists (`ngo_contacts.csv`, prospects, `outbox_preview.csv`, `send/`): deliberately not committed; decide whether to git-ignore the folder.


## Phase 70–73 — what is left (2026-12-12)
- [ ] **Lists as independent data sources** (`list:<id>` joins in the visual-data catalogue). A form's dataset already shows a chosen list's answers as columns, and an uploaded table can name a list's entries; the query engine itself still cannot join a list to another source.
- [ ] **Phase 73.7 research gate** (private table across forms): five sessions with M&E officers, decision rule in the plan; no code until it is run. (Still open after Phase 74; the report builder and Data Center cover much of it, and form records now reach Power BI/Excel through OData.)
- [ ] **Live check of the form access rules as a field officer**: unit-tested (`recordsSeenBy`) but never driven in a browser as a restricted role (needs a throwaway field officer, see `apps/web/tests/live/lists-field-officer-check.mjs` for the pattern).
- [ ] **Copied-answer preview shows the stored value** (`mardan`) while a form is being filled; the saved record and every table show the label. Needs the list's choice labels in the pack and the picker.
- [ ] Native-reviewed translations for the new screens (Phases 70, 72, 73 are English only); the support articles `keep-your-own-lists`, `follow-up-on-feedback-and-evaluate` and `make-a-form-smarter` are written but ship with the next web release (not deployed yet).
- [x] `docs/api/openapi-3.1.json` brought to 4.01 (places, lists, OData, MCP); it still lists no signed-in route (it documents the public key API only).
- [ ] Test data on the Turkana project (Hope Bridge Relief): `ZZ TEST Facilities/Visit/Schools` lists, published `ZZ TEST Visit` forms (a published form can only be closed) and one uploaded dataset check; close or ignore them.
