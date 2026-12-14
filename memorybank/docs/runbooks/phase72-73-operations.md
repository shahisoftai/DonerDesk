# Phases 72 and 73 — operations

**DonorDesk Version 4.01** · records platform (72) and form gaps (73). Rules: AGENTS.md (Phase 72, 73).

## Migrations and row-level security
- Phase 72: `20261212090000_records_platform`, `20261212100000_records_platform_2`; RLS for `RecordList`, `ListEntry`, `ListUniqueKey`, `ListLink`, `ListEntryHistory`, `ListSetting`, `ListAutomation`, `ListAutomationRun`, `RecordFormLink`.
- Phase 73: `20261220090000_form_unique_keys`; RLS for `FormUniqueKey`. Apply additive migrations before the code, after a fresh backup (`systemctl start donordesk-backup.service`), as `DATABASE_ADMIN_URL`; apply RLS per table and check `relrowsecurity`/`relforcerowsecurity` (the single block in `rls.sql` stops at a table the migrator does not own). `/ready` requires the pairs in `apps/api/src/routes/health.ts` (including `FormUniqueKey.keyHash`).

## Scheduled routes (install `scripts/run-reminders.sh` by hand; `deploy-fast.sh` does not ship it)
The hourly script must call, per organisation: the reminders, `POST /internal/list-automations/run` (date rules on lists, once per entry per day), `POST /internal/feedback-reminders/run`, and the other jobs listed in `docs/runbooks/reminders.md`. After installing, run it once by hand and read one line per organisation.

## nginx
Public pages added in Phase 70/72 (`/public/feedback…`, list add links `/add/`, `/api/entries/`) need rate limits like `/collect/` (`dd_public_feedback`, `dd_public_collect`). Copies live in `infra/nginx/`; install by hand, `nginx -t` (check the exit status), reload. Not verified on the host as part of Phase 73.

## Things to check after a release
- A "no repeats" refusal reads as the sentence and a rejected record frees its answers (the `forms-gaps-check` live script does this on a test project).
- `GET /v1/collection-forms/:id/repeats` lists records that already share answers; it never changes anything.
- The offline pack carries `listEntries` only for lists the downloader may use; a pack made before Phase 73 has none (the field app says to download again).
- Failure to know: a list entry id belongs to one organisation for ever; an import of the same sheet twice stores each row once.

## Live check
`DD_PROJECT=<project id> node apps/web/tests/live/forms-gaps-check.mjs` against an open Chromium (port 9334) already signed in. It makes `ZZ TEST` lists and forms; a published form cannot be deleted, only closed. The XLSForm test file comes from `packages/infrastructure/scripts/make-test-xlsform.mjs`.

## Phase 74 (2026-12-12/13) — what to run and watch
- **Install by hand after a release:** `install -m 0755 scripts/run-reminders.sh /opt/donordesk/shared/bin/run-reminders.sh` (keep the old copy as `.prev`). The script reads only `INTERNAL_TOKEN`, `INTERNAL_HMAC_SECRET` and `PORT` from `api.env` (it used to `source` the whole file, and a bad line stopped every job). It now also calls `/internal/form-automations/run` (date rules on form records, once per record per rule per day).
- **Check the hourly job:** `systemctl show donordesk-reminders.service -p Result` should say `success`; `journalctl -u donordesk-reminders.service -n 20` shows one line per job per organisation. A `FAILED` line names the organisation.
- **Migrations before the code:** `20261221090000_member_parameters`, `20261221100000_form_serials`, `20261221110000_api_key_idle_days`, `20261221120000_form_views`; then RLS for `MemberParameter`, `FormSerial`, `FormView` (loop from `infra/postgres/rls.sql`, one `tenant_isolation` policy each; check `relrowsecurity` and `relforcerowsecurity`). Run prisma from `node_modules/.pnpm/prisma@5.22.0/node_modules/prisma/build/index.js` with `DATABASE_ADMIN_URL`.
- **If a form's records stop being accepted:** a closed period (form page, "Closed periods") refuses new records with the reason; turn it off to accept again. A "no repeats" rule gives the other sentence.
- **If a key stops working:** "Stop it if it is not used for N days" (Settings, API keys and webhooks) switches a key off when it sits idle; the key list shows "Stopped (not used for too long)". Make a new key; the old one cannot be revived.
- **Serial numbers** come from `FormSerial` (one counter per form and question); a number is never reused, and a record refused after it was given leaves a gap.
