# Phase 72 — Records platform: one simple engine for every list (built 2026-12-11/12; see `phase72-pending.md` and `Features/79-Records-Platform-Phase-72.md`)

**DonorDesk Version 4.01** · branch to create: `0027-records-platform`

Source: the 2026-12-10/11 review of ActivityInfo's official documentation (about 50 pages: data model, field types and
properties, formulas, reports, slicers, permissions, locks, automations, audit log, offline, limits, API) and the
owner's decisions of 2026-12-11:
1. **Convergence**: one record engine; the special-purpose stores move onto it.
2. **Generic product**: DonorDesk is built for every kind of organisation now; industry editions are decided later.
3. Brand: decided later (no code depends on it).
4. **Certifications**: pursue all (ISO 27001, SOC 2 Type II, and what customers ask for next).

Goal in one sentence: *anyone can describe, build, fill, check, link, automate and analyse their own lists of records,
in plain words, with integrity on every path, and every existing module becomes one of those lists.*

---

## 0. Rules for every batch (SOLID, enforced by tests, not by hope)

- **S — one reason to change.** One handler per use case; one pure function per rule; one adapter per port; a file ≤ 300
  lines and ≤ 1 class (extend `test/architecture-boundaries.test.mjs` to `contexts/records/**`, `contexts/automation/**`,
  `contexts/access-rules/**`). Presentation files draw; domain files decide; nothing does both.
- **O — open by rows, closed to branches.** Every variation is a row in a typed table with an exhaustiveness test
  (`assertExhaustive`): `RECORD_FIELD_TYPES`, `FIELD_PROPERTIES`, `RULE_KINDS`, `RULE_SENTENCE_PARTS`, `CONSTRAINT_KINDS`,
  `TRIGGER_DEFS`, `ACTION_DEFS`, `ACCESS_RULE_DEFS`, `LIST_ADAPTERS` (the converged modules), `MIGRATION_STEPS`,
  `TEMPLATE_DEFS`, `CONTROL_DEFS` (certification). A grep test fails any `kind ===` / `case "..."` on these names outside
  their registry.
- **L — substitutable implementations.** Every port has a shared contract test that the in-memory and Prisma adapters both
  pass (`test/support/record-store-contract.mjs`, `…/automation-runner-contract.mjs`, `…/access-rule-contract.mjs`). Each
  converged module's adapter passes the same `list-adapter-contract.mjs`.
- **I — narrow ports.** `IRecordReader`, `IRecordWriter`, `IListSchemaReader`, `IListSchemaWriter`, `IRecordHistory`,
  `IUniquenessIndex`, `ILinkIndex`, `IAutomationQueue`, `IAccessRuleReader`. A handler receives only what it uses; no
  "god repository".
- **D — depend on abstractions.** Domain imports nothing outside itself; application imports ports only; the container
  (`container/records-module.ts`, `automation-module.ts`) is the only place that names an adapter
  (pinned by `test:architecture`).
- **Honesty rules carry over unchanged.** A missing value is never 0 (ActivityInfo's Excel-style blank-as-zero is
  rejected); a rate is never summed; a ratio across records is Σ part ÷ Σ whole; a suggestion is never applied silently.
- **Plain words.** No screen shows *key, reference, schema, subform, join, foreign key, null, cascade, record id*. A new
  `BANNED_INTERFACE_WORDS` list is added to the copy lint (`findRawTokens` / `copy-lint.test.mts`) and fails the build.
- **Platform obligations per batch.** Every new route is in `RULES` with an explicit field-officer and partner decision;
  every new tenant table has RLS + an `rls-coverage` entry + a `/ready` pair + an organisation-export decision; every
  user sentence is in the typed catalogue (en/fr/es/ar drafts; ur/ps partial); every change writes `audit_events`;
  every list operation is idempotent by key.
- **Certification-ready by construction (§12).** Each batch lists the controls it evidences.

---

## 1. What we learnt from ActivityInfo (and the rule we take)

| ActivityInfo does | Their weakness (from their own docs) | Our rule |
|---|---|---|
| Relational model: forms, reference, multiple reference, reverse reference, subforms (≤ 30 per form, depth 5 or 10 — docs disagree) | Reference target can never change; field type can never change (export/re-import) | References are first-class **and** retargetable through a guided migration (§7). |
| Key and Unique fields, cascading lookups | Uniqueness **not** checked on collection links, importer, API, or offline | One `IUniquenessIndex` checked by the single write path used by every entry path; offline duplicates surface as a conflict on sync. |
| Referential integrity (record id stored) | Not enforced offline or via API; owners may delete referenced records | Integrity checked in the write path for every caller; delete of a referenced record is refused with the list of what points at it, or offered as "retire". |
| Relevance, required-if, validation, read-only, hide-from-entry, reviewer-only, default, input mask | Records become invalid silently after a form change | Every form change is previewed with the count of records it affects and a choice (§7). |
| DAX-like formulas: record / measure / filter context, `SUMX`, `CALCULATE`, `UNION`, `PIVOTLONGER` | Expert-only; blank = 0 | Sentence rules for everyone; formulas only at the Power level; our blank rule. |
| Locks (date-range, rule-based), audit log with revert, field recovery | Retention/export unclear | Close-the-period locks, restore anything, exportable history. |
| Automations: 4 triggers × 5 actions, skip validation | Automations bypass validation | Automations write through the same validated write path; a failing action is reported, never silent. |
| Roles = grants + parameters + record conditions | Published reports ignore record-level limits | Access rules apply on every read, including shared views (share links stay guest-limited as today). |
| Offline: drafts, 5-minute sync, permission conflicts | No record merge policy | Conflicts show both versions; a person picks; nothing is overwritten silently. |
| ~20 templates, cross-database shared lists, MCP, Power Query, R | Tutorials assume database thinking | Start from words, a file or a template; AI proposes the structure with quotes. |
| ISO 27001, SSO (Azure AD, Google, Okta) | — | Certification track (§12); SAML/OIDC SSO per organisation. |

---

## 2. Vocabulary (the only words users see)

| Concept (code) | Interface word |
|---|---|
| `RecordList` | **List** ("Facilities", "Schools", "Vehicles") |
| `Record` | **Entry** in a list (the list's own noun when it has one: "a facility") |
| `REFERENCE` field | **Choose from a list** |
| `MULTI_REFERENCE` field | **Choose several from a list** |
| reverse reference | **Linked entries** ("12 visits") |
| `REPEAT` (exists) | **Repeating group** |
| key / unique | **No repeats** ("only one per facility per month") |
| cascading lookup | (invisible: choices narrow by themselves) |
| reviewer-only | **Filled by the reviewer** |
| read-only + default | **Set once** |
| hide-from-entry | **Kept out of the form** |
| input mask | **Format** ("1-00000000") |
| lock | **Close a period / Close entries** |
| automation | **When … then …** |
| access rule | **Who can see what** |
| calculated table / union | **Combine lists** |
| measure | **Work out** |
| schema version | **Version** |

`BANNED_INTERFACE_WORDS` = key, reference, schema, subform, join, foreign, null, cascade, record id, CUID, payload, JSON.

---

## 3. Architecture

### 3.1 Domain (pure, `packages/domain/src/contexts/records/`)
- `list-schema.ts` — `ListSchema { id, name, nounSingular, nounPlural, fields[], constraints[], displayFields[], version }`.
  `checkListSchema` is the one check (limits from `LIST_LIMITS`: 600 fields, 30 repeating groups, depth 3, 100 options,
  10 no-repeat rules — chosen below ActivityInfo's on purpose to stay understandable; raised only on evidence).
- `field-types/` — reuses Phase 62 `FIELD_TYPE_DEFS` and adds rows: `REFERENCE`, `MULTI_REFERENCE`, `BARCODE`,
  `SERIAL`, `USER`, `MONTH`, `WEEK`, `QUARTER`, `EMAIL`, `PHONE`, `URL`, `CURRENCY_AMOUNT`, `AUDIO`. Forms and lists share
  one field-type table (a form *is* a list whose entries are submissions).
- `field-properties.ts` — `FIELD_PROPERTIES` table: required, requiredWhen, showWhen, validWhen, setOnce, default,
  filledByReviewer, keptOutOfForm, format (mask), noRepeats, displayAs. Each row: applies-to types, check, evaluate.
- `constraints.ts` — `CONSTRAINT_KINDS`: `NO_REPEATS` (one or more fields, scoped "per period" optional),
  `MUST_EXIST` (reference target live), `RANGE`, `CROSS_FIELD` (Phase 62 `CONSTRAINT_DEFS` merged here).
- `record.ts` — `Record { id, listId, values, state, version, createdBy, updatedAt }`; values are typed by the schema;
  `checkRecord(schema, values, ctx)` is the one validator used by every path.
- `links.ts` — `linksOf(schema, record)`, `reverseLinks`, `narrowChoices` (cascading), `whatPointsAt`.
- `rule-sentence.ts` — `RULE_SENTENCE_PARTS` table: subject, verb (show/require/allow/tell/remind/set), condition
  operators, values. `sentenceToRule` / `ruleToSentence` (round-trip tested); `formulaToSentence` when expressible.
- `formula/` — the existing calc expression grows to the Power-level language: record context (row), list context
  (aggregate over linked or repeating entries), filter (`where`). Functions are rows (`FORMULA_FUNCTIONS`, each with
  signature, blank rule and example). Blank propagates (never 0); a divide by zero is blank with a reason.
- `migration.ts` — `MIGRATION_STEPS` (change field type, retarget a choose-from-list, split/merge fields, move a repeating
  group to its own list): each step is `plan(schema, sample) → { changes, unmatched, affectedCount }` and `apply`.
- `change-impact.ts` — `impactOf(oldSchema, newSchema, records)`: counts entries that become invalid and why.
- `duplicates.ts` — `findDuplicates(records, rule)` deterministic (exact + normalised + optional fuzzy with a stated
  threshold), `mergePlan(a, b)` field by field.
- `period-lock.ts` — date-range and rule-based locks (`LOCK_KINDS`), `isLocked(record, locks, actor)`.

### 3.2 Domain — other new contexts
- `contexts/automation/` — `TRIGGER_DEFS` (entry added, changed, removed, a date approaches, a period closes, a report is
  approved, a value is late), `ACTION_DEFS` (tell a person/role, email, add an entry, change an entry, webhook, create a
  request, start a review), `checkAutomation`, `planRun(trigger, record) → actions[]` (pure), loop guard
  (`MAX_CHAIN = 3`, no action may trigger its own automation).
- `contexts/access-rules/` — `ACCESS_RULE_DEFS`: *own entries*, *entries in my places*, *entries assigned to me*,
  *entries where field = my attribute*, *all*; per operation (see/add/change/remove/export). `canAct(actor, op, record)`
  pure; `readFilter(actor, list)` produces the query filter used by every reader. Replaces ad-hoc policies such as
  `visibleRecords`, `canReadCase`, `canSeeCohort` (they become rows).
- `contexts/workspace-builder/` — `proposeWorkspace(text | sheet | document) → Proposal` (lists, fields, links, rules,
  forms, each item with its quote); grounding uses the existing `groundProposed` rules.

### 3.3 Application (`packages/application/src/use-cases/records/`, `automation/`, `access/`)
One handler per use case (list below in each batch). All writes go through **`RecordWritePath`** — the single service that
runs, in order: access check → lock check → `checkRecord` → uniqueness (`IUniquenessIndex`) → link integrity
(`ILinkIndex`) → store (`IRecordWriter`) → history (`IRecordHistory`) → audit → automation enqueue (`IAutomationQueue`).
Callers: the form filler, the table editor, import, public link, API, MCP, offline sync, automations, migrations.
**There is no second write path** (pinned by an architecture grep: only `RecordWritePath` may call `IRecordWriter.save`).

### 3.4 Infrastructure
- Tables (one migration per batch, all additive, RLS forced): `RecordList` (schema JSON + version), `ListSchemaVersion`
  (immutable), `ListRecord` (values JSONB, state, version, `searchText`), `ListRecordHistory` (field-level diff, who, when,
  via), `ListUniqueKey` (`tenantId, listId, ruleId, valueHash` UNIQUE — the database enforces "no repeats"),
  `ListLink` (`fromRecord, field, toRecord`, indexed both ways), `ListLock`, `Automation`, `AutomationRun`,
  `AccessRule`, `WorkspaceProposal`.
- GIN index on `values`; generated `searchText` for pickers; partitioning by tenant is evaluated at 10 M rows.
- `PrismaRecordStore` implements reader/writer/history; `PgUniquenessIndex` relies on the UNIQUE constraint and maps
  `P2002` to a plain sentence; `PgLinkIndex` keeps `ListLink` in the same transaction as the record.

### 3.5 Web (`apps/web/src/features/records/`)
`domain/` (pure view models, sentence builder state), `ports/`, `adapters/` (server actions), `presentation/`
(List home, Entry page, Table, Form designer v2, Rule sentence editor, Automation builder, Access rules, Combine,
Migration wizard, Conflicts, History). Presentation never imports adapters (architecture test).

---

## 4. Convergence map (which existing store becomes a list, and in what order)

Each existing module keeps its screens and API; underneath, a `LIST_ADAPTERS` row maps it onto the engine. A module moves
only when its adapter passes `list-adapter-contract.mjs` and a dry-run backfill on a production copy shows zero loss.

| Order | Existing store | Becomes | Notes |
|---|---|---|---|
| 1 | Facility registry (`Place.attributesJson`, `facilityFieldsJson`) | List "Facilities" linked to the place tree | Proof of the engine; no visible change. |
| 2 | Collection forms + `CollectionRecord` | A form = a list of submissions; `placeId` becomes a choose-from-list to Places/Facilities | Phase 62 field types are already the base. |
| 3 | Beneficiaries / people reached | List "People" | Record-ownership policy becomes an access rule row. |
| 4 | Cohorts + visits (`MealRecord` kinds) | Lists "Cohort members", "Visits" | Protection rules (`restrictionProblems`) apply per list. |
| 5 | Feedback cases (`MealRecord`) | List "Feedback" with its state machine as a list workflow | Sensitive visibility becomes an access rule. |
| 6 | Datasets (`Dataset`/`DatasetRow`) | Lists with "imported" origin | Dataset joins become links; the visual catalogue reads lists. |
| 7 | Evaluations, learning log, DQA, qualitative sources | Lists | Their pure rules stay in their contexts. |
| Never | Indicators, periods, logframe, reports, finance register, plan | Stay as first-class aggregates | They are the product's own model; lists may **link to** them (choose an indicator, a period, a planned activity). |

The places tree stays its own aggregate; lists link to places by id.

---

## 5. Batches

Each batch: scope · handlers · routes · screens · tests · deploy · simplicity gate · controls evidenced.

### 72.0 Foundations and decisions (2–3 weeks, no user-visible change)
- Domain map of every entity (§4) with owners, counts and risks; vocabulary and `BANNED_INTERFACE_WORDS` lint.
- `RecordWritePath` skeleton, ports, contract-test harnesses, architecture tests for the new contexts.
- Usability script and recruiting of 5 testers (novice, M&E, field, analyst, non-NGO operations).
- Certification gap assessment against ISO 27001 Annex A and SOC 2 TSC (§12); pick an auditor.
- **Gate:** contract harnesses green on in-memory adapters; lint active; gap list owned.

### 72.1 Record engine core
- Lists, typed fields, choose-from-list (single, several), linked entries, narrowing choices, no-repeats (incl. "per
  period"), must-exist integrity, retire instead of delete, field-level history.
- Handlers: `CreateList`, `UpdateListSchema` (with impact preview), `AddEntry`, `ChangeEntry`, `RetireEntry`,
  `RestoreEntry`, `ListEntries` (filter/sort/search/page), `GetEntry` (with linked entries), `GetEntryHistory`,
  `SearchChoices` (picker).
- Routes `/v1/lists*`, `/v1/lists/:id/entries*`; public API/OData/MCP read with scope `lists:read`.
- Screens: Lists home, List table, Entry page (linked entries panel), simple designer (field cards).
- **Convergence proof:** Facilities move onto the engine (dry run → apply), screens unchanged.
- Tests: domain tables, write-path order, uniqueness under concurrency (two writers), integrity, contract tests, journey on
  scratch Postgres (`UOW_VERIFY_DATABASE_URL`).
- **Gate:** novice creates "Schools" and a form that picks a school in < 10 minutes.

### 72.2 Form designer v2 and rules in sentences
- Field properties from `FIELD_PROPERTIES`: required-when, show-when, valid-when, set once, default, filled by the
  reviewer, kept out of the form, format masks, scan a code (camera on phones), signature/audio, GPS accuracy threshold.
- Rule sentence editor with **Test it** on a real entry; formula switch for Power users.
- Change impact preview on save ("37 entries would need this answer: ask on next edit / leave as they are / fill now").
- Templates gallery made generic (inspections, site visits, case tracking, training attendance, asset register,
  stock count, complaints, surveys).
- **Gate:** every Phase 62 form opens unchanged; no screen shows a banned word.

### 72.3 Integrity everywhere: import, links, API, offline
- Import through `RecordWritePath` with a preview: matches by display fields (case-insensitive, then exact), duplicates
  flagged (**Merge / Keep both / Skip**), error file of the person's own sheet (existing pattern).
- Public links honour no-repeats and must-exist (ActivityInfo does not).
- Offline: lists carried in the pack by access rule; client-generated ids; on sync, conflicts (same entry changed, or a
  no-repeats clash) open **Conflicts**: both versions side by side, choose or combine; nothing overwritten silently.
- Duplicate scanner and merge for existing data (`findDuplicates`, `mergePlan`, links re-pointed in one transaction).
- **Gate:** the same duplicate cannot be created by any of six paths (form, table, import, link, API, offline) — one test
  per path.

### 72.4 Close periods, review and restore
- Locks: close a period (date-range) and close by rule; reopen with a reason; managers only; applied by the write path.
- Review: "filled by the reviewer" + list workflow states (`LIST_WORKFLOWS` rows: simple review, two-step approval,
  case workflow) replacing per-module state machines over time.
- Restore anything: entries, fields (with their values), lists, from history; history exportable (CSV) for auditors.
- **Gate:** an auditor can answer "who changed this value, when, from what" for any entry in two clicks.

### 72.5 Who can see what (access rules)
- `ACCESS_RULE_DEFS` per list and operation, written as sentences ("Field staff see entries in their own district");
  per-person attributes (place, partner, team) chosen at invite.
- Applied on every read: lists, pickers, linked counts, exports, API, MCP, Ask, offline packs, shared views.
- Existing policies (`visibleRecords`, `canReadCase`, `canSeeCohort`, `ROLE_ROUTE_ALLOWLISTS` record parts) become rows;
  the field-officer tests stay green.
- Field-level hiding (sensitive fields seen only by named roles).
- **Gate:** access-rule contract test runs every reader against every rule kind.

### 72.6 When … then … (automations)
- Triggers × actions from the tables; filters as sentences; `previous` value available ("when status changes to Urgent").
- Runner: queued (`JobOutbox` pattern), idempotent per (automation, entry version), writes through the write path
  (validation **not** skipped), loop guard, per-tenant rate cap, run log visible to the owner, failures notified once.
- Starter automations offered by templates ("remind the assignee 2 days before the due date").
- **Gate:** five common workflows built by a non-technical tester without help.

### 72.7 Combine and work out (analysis power)
- **Combine lists** (stack lists of the same shape; link-follow joins: "visits with their facility's district");
  **Work out** (count, sum, average, distinct, ratio of totals) with honest blank and rate rules.
- Lists become sources in the existing visual catalogue (`DATA_SOURCES` gains `list:<id>`), so the canvas, Chart Studio,
  report builder, Data Center, maps and slicers work on any list with no new chart code.
- "Ask for a view": "visits per district by month" → a proposed table/chart, grounded and editable.
- Saved views per person or shared, with access rules applied for each viewer.
- **Gate:** a pivot of any list by any linked field without a formula.

### 72.8 Start from words or a file (AI workspace builder)
- "Tell us or show us": a sentence, a spreadsheet, a Word/Excel/XLSForm tool → proposed lists, fields, links, rules,
  forms, automations, each with its quote; nothing created until **Use this**.
- XLSForm import (choices, relevant, constraint, calculate, repeat, select_one_from_file → choose-from-list).
- Golden evaluation set (`scripts/evals/workspace-builder/`): accuracy per item kind measured before any claim.
- **Gate:** measured precision ≥ target set in 72.0 on the golden set; zero ungrounded items.

### 72.9 Guided changes (migrations)
- Change a question's type, retarget a choose-from-list, split/merge fields, move a repeating group to its own list,
  turn free text into a list (match, show unmatched, confirm) — each from `MIGRATION_STEPS`, previewed, applied in one
  transaction, undoable from history.
- **Gate:** every ActivityInfo "cannot do" in §1 has a guided path.

### 72.10 Convergence completion
- Move modules 2–7 of §4 in order, one release each, dry-run → read → apply (place-tree backfill discipline).
- Remove the old stores only after two releases with zero reads (feature-flag `LIST_ENGINE_<MODULE>`).
- **Gate:** each module's existing journey and browser harness passes unchanged on the engine.

### 72.11 Integrations parity+
- REST for lists (read/write with scopes), OData for lists, MCP tools (`search_entries`, `get_entry`, `add_entry` behind
  write scope), webhooks from automations, Power Query/Excel guide, R/Python snippets, SSO (SAML 2.0 / OIDC per
  organisation; SCIM exists).
- **Gate:** Power BI refreshes a list with an API key in the published guide's steps.

---

## 6. Simplicity design (applies to every batch)

1. **Three levels over one model.** Start (templates, words, files) → Build (cards, sentences) → Power (formulas, API).
   Any level opens what another made.
2. **Infer, then ask.** Defaults from the data: a column of names suggests a list; a facility + month form suggests
   "no repeats per facility per month"; a place-like question offers Places. Each suggestion says why and needs a click.
3. **Explain every refusal with the fix.** "This facility already has a March visit (sent by Amina on 4 March). Open it?"
4. **One primary action per screen, a "Do this next" line, an empty state with one button** (existing rules).
5. **Roles see only their buttons** (`ROLE_SURFACES`); designers, reviewers and field staff get different screens.
6. **Undo, history, restore** for every change; nothing destructive without a preview count.
7. **Phone, keyboard, screen reader, low data, offline** in every harness.
8. **Measured**: time-to-first-linked-form, tasks completed without help, banned-word lint, support tickets per feature.

---

## 7. Honesty and integrity invariants (new)

- **One write path** (`RecordWritePath`) for every caller; no bypass, including automations and migrations.
- **No repeats is enforced by the database** (`ListUniqueKey` UNIQUE) and explained in words.
- **A link always points at a live or retired entry, never a missing one**; deleting a linked entry is refused with what
  points at it; retire keeps history.
- **A form change never invalidates entries silently**: impact preview and the person's choice are recorded.
- **Blank is blank**: never 0 in sums, ratios, charts or exports.
- **Offline conflicts are decided by a person.**
- **Access rules apply to every reader**, including exports, API, MCP, Ask, offline packs and shared views (share links
  remain guest-limited and never carry restricted lists).

---

## 8. Data protection

- Lists can be **restricted** (personal data): purpose, lawful basis, retention day, named viewers (`restrictionProblems`,
  shared with datasets and cohorts); restricted lists never leave through share links, partners, or Ask by default.
- Field-level sensitivity (PII detectors from datasets run on new lists; a save is refused while an unrestricted list
  holds a field that looks personal).
- Retention job erases or anonymises entries past their day (audited, counts only).

---

## 9. Performance and limits

- Targets: picker search < 200 ms on 100k entries; list page < 500 ms on 1M entries; import 50k rows < 2 min; offline
  pack of 20k entries < 15 MB.
- `LIST_LIMITS` table (fields, groups, options, entries per list 1M, attachments 10 MB × 20) with plain-language messages.
- Load test script per batch (`scripts/load/records-*.mjs`), run on a scratch database before deploy.

---

## 10. Testing strategy

- Domain: one test row per table row (exhaustive); round-trip tests (sentence ↔ rule, formula ↔ sentence, import ↔
  export).
- Application: handler tests with fakes; write-path order test; contract tests (in-memory vs Prisma).
- Journeys on scratch Postgres (RLS on): uniqueness under concurrency, integrity, locks, access rules, migrations.
- Browser harnesses: `test:lists`, `test:designer`, `test:rules`, `test:automations`, `test:conflicts`, `test:combine`.
- Live checks against production with a throwaway list (unique `ZZ TEST` names, cleaned up).
- Usability session per batch (5 people), findings logged in `memorybank/imp/phase72-usability.md`.
- Test only what changed per fix; full suites before each release.

---

## 11. Deployment discipline

- One additive migration per batch, applied before the code after a fresh backup; RLS per new table, verified with
  `relrowsecurity`; `/ready` pairs; `SCOPE=both` when api and web change.
- Convergence moves: dry run on a production copy → owner reads the report → `--apply` → verify counts.
- Feature flags per module during convergence; old stores removed only after two clean releases.

---

## 12. Certification track (parallel, owner decision: all certifications)

| Control area | What we build or document | Evidence produced by the product |
|---|---|---|
| Access control (ISO A.5.15–18, SOC2 CC6) | Access rules, MFA requirement, SSO, quarterly access review screen | Access review export, audit of role changes |
| Logging and monitoring (A.8.15–16, CC7) | Field-level history, hash-chained audit (exists), alerting | Audit verify runs, history exports |
| Change management (A.8.32, CC8) | PR review, CI gates (exist), migration discipline, release log | CI history, release ids, migration records |
| Backup and recovery (A.8.13, A1) | Scheduled encrypted backups and restore tests (exist), RPO/RTO stated | `BackupRun`, `restoreTestedAt` |
| Data protection (A.5.34, P-series) | Restricted lists, retention, erasure, DPA, sub-processor list | Retention job logs, erasure audits |
| Supplier management (A.5.19–22) | Vendor register (Contabo, Google, Creem, model providers) | Register with reviews |
| Secure development (A.8.25–28) | Threat model per batch, dependency scanning, pen test yearly | Scan reports, pen-test letters |
| Incident management (A.5.24–28, CC7.4) | Runbook, status page, notification templates | Incident log |
| Policies and people (A.5.1, A.6) | ISMS policies, training, onboarding/offboarding | Training records |

Order: SOC 2 Type I readiness → ISO 27001 Stage 1/2 → SOC 2 Type II (observation window). Public pages state only what is
achieved (existing rule); `/security` updated per milestone. Host hardening and segregation (single Contabo host today)
is a likely audit finding: plan a second-zone backup restore drill and document the shared-responsibility model.

---

## 13. Risks

| Risk | Mitigation |
|---|---|
| Convergence moves live data | Adapter contract + dry run + owner read + flag + two-release overlap |
| Product grows harder to use | Banned-word lint, usability gate per batch, three levels, roles see only their buttons |
| Performance of JSONB at scale | Indexes, generated search text, load tests, partitioning threshold |
| AI builder over-promises | Golden set, grounding, nothing created without "Use this", no public claim before measurement |
| Certification cost and effort | Start with readiness; evidence produced by the product itself |
| Scope creep from "parity" | Every feature traced to §1 or §6; anything else goes to a later phase |

---

## 14. Out of scope for Phase 72 (decided later)

Industry editions and brand; cross-organisation shared lists (only within an organisation for now); a full
DAX-compatible language; self-managed server licence; Tableau/QGIS/ArcGIS connectors beyond OData and GeoJSON exports.

## 15. Definition of done for the phase

- Every ActivityInfo capability in §1 exists, simpler, with integrity on every path.
- Modules 1–7 of §4 run on the engine; old stores removed.
- Usability gates met and recorded; banned-word lint green.
- SOC 2 Type I readiness complete; ISO 27001 Stage 1 booked.
- AGENTS.md gains a "Phase 72 invariants" section; feature doc `memorybank/Features/78-Records-Platform.md`; support
  articles written from the live screens.
