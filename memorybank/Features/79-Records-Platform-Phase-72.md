# Records platform — Phase 72 (lists, one write path, forms that choose from lists)

**DonorDesk Version 4.01** · built 2026-12-11/12 on branch `0026-simpler-project` · plan `imp/phase72-records-platform.md`, what is left `imp/phase72-pending.md` · rules: AGENTS.md (Phase 72 invariants).

## What a person can do
- Keep their own **lists** ("Schools", "Facilities", "Wells") once, with the questions they choose, and let any form **choose from a list** (one entry or several, narrowed by an earlier answer such as the district). The answer stores the entry; screens always show its name.
- Rules as sentences, "no repeats" (database-enforced), set-once and reviewer-only questions, formats, defaults, closed periods, review before an entry counts, field-level history with restore, "when … then …" automations (tell someone, fill in an answer, add an entry to another list), who sees what, public add links, offline sync with clash handling.
- Start from words, a spreadsheet, an XLSForm or a ready-made set; change a question's kind with a guided, planned migration; copy facilities and a form's accepted records into lists.
- Reach lists from the API, OData (Power BI, Excel) and MCP under the key's scopes and the list's access rules.

## Where it lives
Domain `contexts/records/` (list schema, entry check, no-repeats, access rules, locks, workflow, history replay, migration, templates, sheet proposal, work-out, convergence); application `use-cases/records/` (`RecordWritePath` is the only writer of entries, builder, import, settings, automation, review, feed handlers); infrastructure `repositories/records*.ts` (Prisma stores held to the same contract file as the in-memory ones) and `container/records-module.ts`; web `features/records/`. Tables: `RecordList`, `ListEntry`, `ListUniqueKey`, `ListLink`, `ListEntryHistory`, `ListSetting`, `ListAutomation`, `ListAutomationRun`, `RecordFormLink` (migrations `20261212090000`, `20261212100000`).

## Verified
Domain, application and database contract tests (including a six-writer race for one key); live checks on the Hope Bridge Relief test tenant (Lists tools, builder, form-to-list copy, field officer sees a list only when a rule names them) kept in `apps/web/tests/live/lists-*.mjs`.

## Not done
Moving cohorts, feedback, people reached and datasets onto lists; per-organisation SAML/OIDC SSO; native-reviewed translations. See `imp/phase72-pending.md`.
