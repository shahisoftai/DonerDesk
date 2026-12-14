# Phase 74 — closing the remaining ActivityInfo gaps (ranked plan)

> **Status 2026-12-13: built and deployed except the items in §9.** See `Features/80-ActivityInfo-Gaps-Phase-74.md` for what a person can do now, and `pending.md` "ActivityInfo gaps (Phase 74)" for what is left.

**DonorDesk Version 4.01** · plan written 2026-12-12 · branch `0026-simpler-project` · nothing built yet · follows Phase 72 (records platform) and Phase 73 (form gaps)

## 0. How this plan was made, and how far to trust it

- **Sources.** ActivityInfo's own documentation, blog and release notes, read 2026-12-12 (about 60 pages: forms reference and 20 per-field pages, formulas (10 pages), permissions (10), reports and API (13), automations/MCP/interactive table/record detail/importer (16), pricing, releases, new-features). Third-party material was not used for any claim below. Vendor pages are marketing in part; where a page gave no number or detail this plan says "not documented" and does not guess.
- **Our side.** Checked against the code on 2026-12-12 (grep of `packages/domain`, `packages/application`, `apps/api`, `apps/web`) and AGENTS.md. A row marked **verified absent** was searched; a row marked **verify in 74.0** was not (the first batch closes every such row).
- **Not read** (so this plan cannot rank them): the ~70 formula function pages other than MAP/LOOKUP/CALCULATE/UNLIST, the matrix-view, map-design and chart pages, the lock pages (`understanding-locks`, date-range and rule-based), the record-history page, the case-management/EMR/multi-partner templates (the templates index URL did not load), the security/ISO 27001 page, the collection-app pages, and "overriding a role for an individual user". Each is a task in 74.0.
- **Corrections to my earlier summary.** (a) "Add without view" appears in their blog but not in the operations reference; treat as announced, details unverified. (b) "Basic" users can only view, edit and delete records (a licence type, not a permission set). (c) The record locks and the history view are real but undocumented in what I read.

## 1. What ActivityInfo does that we verifiably do not (the gap list)

| # | Capability (ActivityInfo, source page) | Ours today | Evidence |
|---|---|---|---|
| G1 | **Field-level permissions**: per role and form, fields redacted (view) or read-only (edit); redaction applies to table, exports; a required field a user cannot view needs a default | Record-level rules only (`ACCESS_RULE_DEFS`, ops SEE/EXPORT); reviewer-only, hidden and set-once fields exist but are not per role | verified (rule ops table) |
| G2 | **Role parameters** (`@user.partner`, `@user.field_office`) so one role serves every partner; condition `partner == @user.partner`; add-record prefills and locks the partner | Rules name roles or answers; no per-user value inside a rule | verified absent in access rules |
| G3 | **Custom roles** (grants per resource, optional grants, "assignable roles" delegation, per-user overrides, Manage roles) | Fixed `Role` enum + permissions | verified absent |
| G4 | **Record locks** on forms (date-range on a key date field, rule-based) with a "Manage record locks" permission | Lists have `locks.ts`; forms only freeze through approval and periods | verified: no lock code in `contexts/collection` |
| G5 | **Merge duplicates** on form records (scan exact + fuzzy, choose a value per field, subforms/attachments/references move to the primary) | Lists have `duplicates.ts`; forms have a database "no repeats" rule but no scan or merge | verified |
| G6 | **Per-record history view** and an audit log filtered per form, deleted-record history, restore deleted fields | Per-record audit events exist (`collection.record.*`); no per-record history screen for forms (lists have `history-replay`) | partly; verify screen in 74.0 |
| G7 | **Automations on form records**: email to users or a role, webhook, add/update record, date triggers; builder UI | Lists have `automation.ts`; webhooks exist for a few events; forms have none | verified: no automation code in collection |
| G8 | **Serial number** field (read-only incrementing, prefix formula, only key) | none | verified absent |
| G9 | **Metadata field** ("Added by", "Last edited by"; usable in permissions, tables, exports) | audit only; no field | verified absent |
| G10 | **Record audio** attachment (and 10 MB × 20 per field limits; signature, camera, file already) | photo/file/signature; no audio | verified absent; our cap is 5 MB |
| G11 | **Period types**: week (epi), fortnight, month answers; `user` answer type | `DATE` only | verified absent |
| G12 | **Quantity units** hint on a number question | none | verified absent |
| G13 | **Formula language**: text, logic, date, list functions (`MAP`, `UNLIST`, `TEXTJOIN`, `COUNTDISTINCT`), dotted paths through references (`DISTRICT.PROVINCE.NAME`), formulas in relevance, validation, required, locks, serial prefix, permissions, and in pivot measures (`CALCULATE`, `LOOKUP`, `SUMMARIZE`) | `calc-expression.ts`: `+ - * /`, brackets, `sum avg min max count` over a path; conditions are structured rules, not formulas | verified |
| G14 | **Interactive table** for a form's records: cell edit, paste from Excel with reference matching, fill down, drafts on the device, bulk submit with live validation | Entry Sheet exists for indicator values and place cells only; form records are not edited in a grid | verified |
| G15 | **Saved views and record detail view**: personal/shared column+filter+sort views, a designed single-record page, reader view | none for form records (lists have entry pages) | verified |
| G16 | **Import from an external API** (saved configuration, GET, https, bearer/basic, JSON array, filter) and "combine data from other systems" | Kobo, SurveyCTO, DHIS2 connectors only | verified |
| G17 | **Form records through the API, OData and MCP** (their API covers every form; ours exposes projects, indicators, places, lists) | `API_SCOPES` = projects, indicators, places, lists; no form records | verified; OData form sets: verify |
| G18 | **Integration recipes**: Power BI, Tableau, QGIS, ArcGIS, Power Automate/Zapier pages | OData and webhooks exist; no how-to pages | verified absent (docs gap, not product gap) |
| G19 | **OAuth 2.1 (PKCE) for apps and AI assistants**; "Authorized applications" page; personal token last-used and 30-day inactivity expiry | API keys (`dd_live_…`, optional expiry, revoke); no OAuth, no inactivity expiry | verified |
| G20 | **Malware scan** of uploads | file type checked from bytes; no scan | verified absent |
| G21 | **Per-organisation SSO** (their Okta; IdP-driven deprovisioning, SCIM) | deployment-wide OIDC + SCIM; per-organisation unbuilt | known (phase72-pending) |
| G22 | **Billing-account roles**, **security contact**, "manage translations", "bulk delete", "export records" as separate permissions | one `org.manage`; export under `report.export` | verified |
| G23 | **Database templates** (case management, EMR, multi-partner reporting, rapid response, damage report, 3W, elections, conservation) | kits (nutrition, WASH, health assessment) and eight generic list sets | verified |
| G24 | **MCP that designs forms and writes records** (read-only or read+change chosen at authorisation, per database switch) | MCP is read-only (`list_projects`, `get_indicator_values`, `get_results_by_place`, list tools) | verified |
| G25 | **App collection links**: offline-ready link for enumerators with no account | public link works online; offline needs the signed-in field app | verify in 74.0 |
| G26 | **Translation of text answers** and translated key labels; auto-translate | labels per language only | verified |
| G27 | **Non-engineering**: basic/full user licences, onboarding packages (€3,125–€12,500), UN framework agreement, self-managed + perpetual fallback licence, ISO 27001 certificate, 99.5% SLA | none held | owner decisions (§5) |

### Where they are weaker (do not copy; keep our rule)
| Behaviour in ActivityInfo | Our rule, which stays |
|---|---|
| Blank + number = the number ("Excel-like"); division by zero undefined | A missing term is missing, never 0 (`calc-expression`, grounding, charts). New formula functions follow it. |
| "Unique" is **not** enforced for collection links, the API or the importer | "No repeats" is enforced by the database for every path (`FormUniqueKey`). |
| Validation rules **not** checked when an automation adds/updates a record | Every automation write goes through the one write path and is validated. |
| Duplicate check "needs online access; offline duplicates can sync in" | Offline entries that collide are parked with the sentence. |
| A published report cannot be unpublished by its sharer once published; revoking the permission does not unpublish | Share links are revocable by the owner at any time. |
| Role parameters usable **only** in role conditions | Keep the same limit at first: a parameter never reaches a writer, a report or a formula. |
| Offline conflict handling undocumented | Ours is documented: a clash returns `theirs`/`theirVersion`, nothing is overwritten. |

## 2. Ranking method
Score = **who it blocks** (deal-stopper for enterprise/donor-funded buyers 3, daily friction 2, nice 1) × **how many of our users hit it** (3/2/1) ÷ **cost** (S=1, M=2, L=3, XL=4) with one adjustment: anything that is a **safety or honesty issue** (G1, G20) is lifted a tier. Reuse counts as cheaper: forms getting what lists already have (G4, G5, G6, G7) is S–M because the engine exists and is subject-parameterised.

## 3. Ranked plan

| Rank | Batch | Closes | Size | Why this rank |
|---|---|---|---|---|
| 1 | **74.1 Field-level permissions** | G1 (+G22 part) | L | The biggest governance gap they shipped in 2026; personal-data and clinical-notes use cases; we already hold personal-data forms (cohorts, feedback, assessments). |
| 2 | **74.2 Parameters in rules** (`@user.partner`) | G2 | M | Makes the multi-partner pattern one rule instead of one rule per partner; cheap on the existing engine; far smaller than custom roles. |
| 3 | **74.3 Forms get what lists have**: locks, merge duplicates, history, automations | G4 G5 G6 G7 | M | Four gaps, one pattern ("one engine, two callers"), engines exist. |
| 4 | **74.4 Form records in API, OData, MCP + integration recipes** | G17 G18 | M | Analysts on Power BI/Excel/Tableau are the usual first question in a bid; mostly wiring and docs. |
| 5 | **74.5 Field types**: serial number, metadata, audio, week/fortnight/month, user, units | G8 G9 G10 G11 G12 | M | Each is a row in `FIELD_TYPE_DEFS`; cheap by design, commonly asked for in registers and case work. |
| 6 | **74.6 Formula language v2** | G13 | L | Unlocks conditional logic everywhere; risk is the honesty difference (see §1). |
| 7 | **74.7 Grid editing, saved views, record page for forms** | G14 G15 | L | Daily friction for data clerks; reuses the Entry Sheet engine. |
| 8 | **74.8 Security hygiene**: malware scan, token inactivity expiry, OAuth for apps/MCP, permission split | G19 G20 G22 | M | Safety items; OAuth is needed before MCP write. |
| 9 | **74.9 Per-organisation SSO** | G21 | L | Deal-stopper for large buyers but **blocked** until a real identity provider is available to build against. Start the moment one exists. |
| 10 | **74.10 Import from an external API** | G16 | M | Replaces many one-off connectors; the safe HTTP client exists. |
| 11 | **74.11 Templates gallery** (data files, no code per sector) | G23 | M | Sales and onboarding value; follows the "sector = a data file" rule. |
| 12 | **74.12 Translations of answers and screens** | G26 + owed native review | M | Already owed since Phase 72; needs people. |
| 13 | **74.13 MCP proposes, never writes alone** | G24 | M | After OAuth (74.8). A proposal the person saves, as for forms and lists. |
| 14 | **74.14 Offline link collection** | G25 | M | Depends on the 74.0 verification result. |
| — | **Custom roles** (G3) | G3 | XL | **Not planned.** 74.1 + 74.2 deliver most of what customers use custom roles for. Decide with the owner (§5). |

## 4. Batches

### 74.0 Ground work (no behaviour change)
1. **Verify the unverified rows**: OData form sets, offline public link, attachment preview, our MCP auth model, our export/permission split, quantity unit handling, history screen for forms.
2. **Read the unread ActivityInfo pages** listed in §0 (locks, record history, function signatures, matrix view, templates by their real URLs, data-security page, collection app) and amend §1 where they change a row.
3. **Architecture test** `test/activityinfo-parity-architecture.test.mjs`: no `=== "SERIAL_NUMBER"`/`"AUDIO"`/`"METADATA"` outside `field-types/`, `FIELD_VIEWS`, `TYPE_DETAILS`, `FLATTEN`; no field-level check outside `FieldGate`; no handler imports a repository it does not declare; files ≤ 300 lines, one class per domain file.
4. **Extract engines for two callers** (the Phase 73 pattern): `records/locks.ts`, `records/duplicates.ts`, `records/automation.ts`, `records/history-replay.ts` take a *subject* (`{ ownerOf, answerOf, idOf }`) and move to `core/records-engine/`; lists keep thin adapters; existing list tests pass unchanged.
5. **Spike for 74.1**: list every reader of a form record's answers (list, review, score, compare, export, dataset, record sheet, API/OData/MCP, Ask, offline pack, canvas blocks, assessments document, webhooks payloads). Write the list in §6; it is the checklist for 74.1.

### 74.1 Field-level permissions (rank 1)
**Reference:** *Field-level permissions* blog (2026-05-27) and *Setting up field-level permissions*: per role and form, a condition "Allow View/Edit when all/any of these fields"; view-removed fields are redacted (also in tables); edit-removed fields are visible and greyed; a user without view on a required field cannot add a record unless the field has a default; validation/calculated rules that use an unviewable field cannot be evaluated; saved reports still show a redacted field to people with report access (their stated gap).
**Design:**
- **Model:** `FormDefinition.fieldAccess?: FieldAccessRule[]` beside `access` (same rule shape and wording as record rules; op `VIEW_FIELD` / `EDIT_FIELD` rows added to `ACCESS_RULE_DEFS`). Lists get the same (`ListSetting`). Stored apart from the questions, set by `SetFormAccessHandler` (extended), audited. No rule = today's behaviour.
- **One gate:** `FieldGate` (application, pure) turns the rules and the actor into `{ visible(fieldKey), editable(fieldKey) }`. Every reader in the 74.0 spike list goes through `redactAnswers(record, gate)`; a redacted answer is **absent**, never "", never 0, and the screen says "Not available to your role".
- **The honest differences from ActivityInfo (closing their stated holes):** saved canvases, datasets, exports, OData, API, MCP, Ask and the offline pack **all** redact (a field a person cannot view never enters a pack or a prompt); a calculated field built from an unviewable field is itself redacted for that person (computed on the server, shown only if every input is viewable); totals applied to indicators still count the real value (access limits viewing, not what the project reports; the screen says so, as for record rules).
- **Add without viewing:** a role may add a record but not read it back; the save answers "Saved" and the record is not listed to them (exactly the rule for sensitive feedback).
- **Required + unviewable:** refused at save time of the **rule** (a rule that would make the form unfillable for that role is rejected with the sentence "Give this question a starting answer, or let this role see it").
- **Designer:** "Who can see which questions" tab beside "Who can see which records"; one component with the record-rules panel.
- **Tests:** rule table; one test per reader proving redaction (a list of 20 readers = 20 rows, fails on a new reader without a row); field-officer and external-access tests extended; live check with a throwaway field officer.
**Deploy:** no migration (stored in the form document); `SCOPE=both`.

### 74.2 Parameters in rules (rank 2)
**Reference:** role parameters `@user.<id>` compared with a reference or answer; multi-parameter AND/OR (up to three in their example); forms missing the field deny access; add-record prefills and locks the value.
**Design:**
- A **parameter** is a named per-person value held on `ProjectMember` (and, for the organisation, on the user): `partner` (a list entry id or organisation), `fieldOffice`, `region`. Declared per project in a small table `ProjectParameter { key, label, choosesFrom: listId | "PLACE" }`; set when adding a member (reuses the invite/assign flow).
- `ACCESS_RULE_DEFS` gains the operand `@member.<key>` (comparison with an answer or the record's place). The existing `readClauses` turn it into the store's `restrict` clause; no new query engine.
- **Add:** the matching question is prefilled and **cannot be changed** by a person whose rule requires it (the same "guards" as set-once fields).
- **Never reaches** a formula, report, writer or the public API as a person's identity (parameters stay in rules).
- **Honesty:** a person without a value for a parameter a rule needs sees nothing for that rule ("not found"), never everything.
**Tests:** rule table with missing/extra parameters; 6-partner journey test (each sees only theirs; manager sees all); a rule naming a parameter the form lacks is refused at design time (their silent-deny trap).
**Deploy:** migration (additive) for `ProjectParameter` and a JSON column on `ProjectMember`; RLS for the new table; `SCOPE=both`.

### 74.3 Forms get what lists have (rank 3)
Four sub-batches on the 74.0 extraction.
- **74.3a Locks:** `FormDefinition.locks` — date-range (on a key date/period field) and rule-based (`answerOf` condition). Checked by the one write path (`ClaimingCollectionRecords` and review moves) for add, change, accept/reject/reopen; holders of a new `collection.lock.manage` (Admin, Project manager) are not held and can unlock; lock rows audited. A locked record shows why ("Closed for March").
- **74.3b Merge duplicates:** scan (exact and folded/fuzzy over the form's key questions; reuse `duplicates.ts`), groups shown, "choose the value to keep per answer"; the primary takes the secondaries' repeats, files, references and looked-up links; secondaries are **set aside** (state `MERGED`, id kept, link to primary), never deleted (our rule: records are retired, not deleted). Needs `collection.merge` (Admin, PM, M&E officer); audited with counts only; **never auto-run**. Totals read the primary only.
- **74.3c History:** a per-record history screen from `collection.record.*` events plus answers replayed (`history-replay.ts` with the subject adapter); restore an older version as a **new** version only for DRAFT/RETURNED records (a submitted record is never edited in place, Phase 73 §0).
- **74.3d Automations:** reuse `automation.ts`: triggers record submitted / accepted / rejected / date field (before/on/after N days); actions tell a person or a role (email + in-app, never carrying answers beyond what the recipient may see — field gate applies), call a webhook (ids and statuses only, `checkWebhookData`), add a record to a list or form, fill an answer on a record. Every action through the write path; a failing action is logged on the rule and never fails the change; chain cap 3. Builder reuses the list builder component (rules as sentences).
**Tests:** shared engine suites get a "forms" column; journey test per sub-batch; field-officer access test (no new route on their list).
**Deploy:** migration for `FormAutomation`/`FormAutomationRun` (or reuse `ListAutomation` with a `subjectKind`: decide in 74.0); `/ready` pairs; `scripts/run-reminders.sh` must call the form-automation date run (install by hand).

### 74.4 Form records through the API, OData, MCP; integration recipes (rank 4)
- New scope `forms:read` in `API_SCOPES`; `GET /api/v1/forms`, `GET /api/v1/forms/:id/records` (accepted records only by default; pagination; the **same** access rules and field gate for a guest-shaped principal; restricted or personal-data forms never; a key limited to named projects reads only those projects' forms).
- OData sets `Forms`, `FormRecords`, long-format `FormAnswers` (as `ListAnswers`: one row per answer, a gap is no row). Unsupported options are refused by name (existing rule).
- MCP tools `list_forms`, `search_records`, each re-authenticated against scope and project.
- **Docs, not code:** five support articles ("Connect Power BI", "Excel", "Tableau", "QGIS/ArcGIS via GeoJSON export", "Power Automate / Zapier with webhooks") — written from what the product does, no UI label invented.
**Tests:** source-contract run; key-scope table; guest cannot read a form with record rules unless a rule names outside partners; OData refusals.
**Deploy:** no migration; new `RULES` rows + tests; nginx limit already covers `/api/v1`.

### 74.5 Field types (rank 5) — each is one row per table
| Type | Reference behaviour | Our rule |
|---|---|---|
| `SERIAL_NUMBER` | read-only incrementing, prefix formula, only key field, filled when connectivity returns | Counter claimed in the same transaction as the record (`FormSerial` row per form + prefix); offline entries get the number at sync, shown as "Number given when sent"; never reused after retire; a form has at most one |
| `METADATA` | "Added by" / "Last edited by", read-only, never importable, filled from history, blank for link records | `.name/.email/.role` read only through the field gate; a public link gives "Outside link" (never blank-looking-like-0) |
| `AUDIO` (attachment mode) | recorded clip, named, 10 MB × 20 | Stored through the existing file path with the byte-sniffed type (add `audio/webm|ogg|mp4`); size cap 10 MB, 20 per field (raise the shared cap through `COLLECTION_FILE_LIMITS`); personal-data form note |
| `WEEK` / `FORTNIGHT` / `MONTH` | epi weeks starting Sunday, `2023W1`, fortnight `2023W1-W2`, month `2025-05`, ranges 1000–9999 | pure `period-values.ts` (parse, format, compare, to date range); key and unique capable; flatten to a text key + start date; feeds `periodForDate` unchanged (no new period rule) |
| `USER` | references a database user | answer = user id; shows the name; same visibility rule as people lists; defaults to the submitter |
| `NUMBER.unit` | "units" hint | optional unit label, shown beside the box and in tables and exports; never converted |
Each: `FIELD_TYPE_DEFS` row, `FIELD_VIEWS`, `TYPE_DETAILS`, `FLATTEN`, contract enum, XLSForm mapping, a golden table test. Calculated/validation exclusions follow their documented list (no validation on serial, note, section).
**Deploy:** migration for `FormSerial` only.

### 74.6 Formula language v2 (rank 6)
- **Principle:** a *pure, sandboxed* expression language in the domain (`formula/`): tokens → AST → typed evaluator; no `eval`, no host access, step and size limits (1,024 characters like theirs; depth and operation budgets for the server).
- **Functions (row per function, `FUNCTION_DEFS`):** the documented catalogue — math (ROUND, CEIL, FLOOR, POWER), text (CONCAT, LEFT, RIGHT, MID, LEN, LOWER, TRIM, TEXTJOIN, REGEXMATCH, VALUE, TEXT), date (TODAY, YEAR, MONTH, DAYS, ADDDATE, DATE, YEARFRAC), logic (IF, AND, OR, NOT, ISBLANK, COALESCE), aggregates over lists (SUM, AVERAGE, COUNT, COUNTDISTINCT, MIN, MAX, FIRST, LAST) and list helpers (MAP, UNLIST, `list.field`).
- **Honesty (deliberately different):** a missing input makes the result **missing**, never 0; `COUNT` counts answered items only; `IF` on a missing condition takes neither branch (result missing) unless `COALESCE` is written; division by zero is missing; the screen says "Not worked out (a number is missing)". A switch is **not** offered to restore blank-as-zero.
- **Where it can run:** calculated fields, relevance, validation, required, serial prefix, locks, rule-based automations, access rules (**read-only fields of the record, never `@member` outside rules**), dataset calculated columns. Existing structured conditions are migrated by a lossless converter (`conditionToFormula`) and kept; old forms keep working untouched.
- **Dotted paths:** `reference.field` follows the chosen entry **as the actor** (field gate and list access apply; unviewable = missing). Depth cap 3.
- **Measure context** (`CALCULATE`, `LOOKUP`, `SUMMARIZE`) is **not** copied: our visual-data engine already has calculated columns and join lookups; add a function row only when a real report cannot be built (decision in the 73.7 research).
- **Tests:** table tests per function incl. missing/blank/empty-list behaviour; fuzz (random trees never throw, always terminate); a golden file of every form already stored, evaluated before/after (must be identical).

### 74.7 Grid editing, saved views, record page (rank 7)
- **Interactive form table:** the Entry Sheet engine (`entry-sheet.ts`: cell states, paste, fill, undo, `toWritePlan`) gets a form-records adapter; edits are local drafts (the existing `DraftStore`), invalid rows stay local, "Submit drafts" sends valid ones through the ordinary record path (`createOnce` per row with the row's own id, idempotent); references are matched on paste by the entry's name (unique match only); calculated, read-only, hidden, irrelevant and locked cells are never changed by paste/fill. Permission `collection.submit`.
- **Saved views:** `FormView { columns, filters, sort, scope PERSONAL|SHARED, default }` stored per form; shared and default need `project.edit`; a view only ever narrows what the person may already see; `FormRecordGate` still applies.
- **Record page:** designed single-record page with a heading formula, answer groups, tables for repeats, buttons to the repeat, the facility and its history; one default layout generated from the form (no designer in v1); the existing assessment record panel is the base.
- Reader (vertical) view for long text: the record page covers it.
**Tests:** `test:record`-style Chromium harness for paste/fill/undo; phone card layout under 640 px.

### 74.8 Security hygiene (rank 8)
- **Malware scan (G20).** Decision needed (§5). Options: (a) `clamd` on the host (needs about 1 GB resident; the host is 3 GB-capped and disk 89% full: **not recommended without a plan**); (b) scan on a separate small machine through a queue; (c) refuse executables and macro-enabled Office files by sniffed type and rely on type allow-lists. Plan assumes (c) first (cheap, ships now), (a)/(b) after the owner decides. Files are quarantined (`PENDING_SCAN`) until the scan answers; never published to a share link before.
- **API keys:** `lastUsedAt` recorded (throttled to once an hour), **inactivity expiry 30 days by default** per organisation setting (their default; ours is configurable), expiring-soon notice to the creator, and a read-only/read-write scope choice per key.
- **OAuth 2.1 + PKCE** for third-party apps and AI assistants: authorization-code flow, scopes `read` / `write` mapped to the key scopes, one-hour access tokens, refresh tokens, an "Authorized applications" page per person to revoke, dynamic client registration only for MCP clients. A token acts **as the person** and can never exceed their permissions. Needs a design note on token storage (hash only).
- **Permission split:** `collection.export`, `records.bulk-delete`, `translations.manage`, `security.contact`, `billing.manage` (billing-account roles) as separate permissions assigned to existing roles with **no behaviour change on day one** (defaults reproduce today); only then can an organisation narrow them (needs role-permission overrides, which G3 deliberately avoids: ship as fixed grants per role plus an administrator-only organisation switch per permission).
**Deploy:** migration for key `lastUsedAt` and OAuth tables (RLS), scan status column on files.

### 74.9 Per-organisation SSO (rank 9, blocked)
Unblocks when an identity provider is available (an Okta/Entra/Google test tenant or a customer's). Scope: organisation → IdP settings (OIDC first, SAML after), verified domain claim, just-in-time user with **role mapping from a group claim**, forced SSO per organisation (breaks glass for the owner), automatic deprovisioning on SCIM delete / token refresh failure (a user removed at the IdP loses access at their next request). Reuses `AUTH_PROVIDER=oidc` code paths; adds an `OrganizationIdentityProvider` table (secrets sealed like `CONNECTOR_SECRET_KEY`). Tests against a local OIDC stub in CI plus one real tenant by hand.

### 74.10 Import from an external API (rank 10)
`ImportConfiguration` (saved, permission `collection.import.manage`): GET, https only, auth none/basic/bearer (secret sealed), JSON array or a path to it, filter, field mapping with a preview of the first rows; run through the same record-sheet pipeline (`validateSubmission`, no repeats, ids derived from the source's own id so a repeat stores once); any bad row blocks the run and returns the person's mapped sheet with a `Problems` column; dotted columns for nested objects; goes through `SafeConnectorHttp` (public addresses only, 25 s, 8 MB). A saved configuration is **never run on a timer** in v1 (their rule too); the person presses Run. Credentials are never returned.

### 74.11 Templates gallery (rank 11)
Data files in `kits/` and `templates/` only (no sector code): case management, 3W/"who does what where", rapid response, damage/needs report, multi-partner reporting (forms + lists + roles-as-rules from 74.1/74.2), clinic register, elections/observation checklist, conservation monitoring. Each is UNREVIEWED until a sector reviewer signs off (existing `scripts/review-sheets.mjs`). A gallery page "Start from a template" with a preview of questions and what it creates; creation goes through the ordinary save handlers.

### 74.12 Translations (rank 12)
Text-answer translation for flagged TEXT questions (the answer stores the original plus per-language values; the viewer's language shows the matching value, else the original); translated list/choice labels in references; a "Manage translations" permission; machine translation only through the same opt-in gate as Ask (redacted going out; shown as drafted). Native review of Arabic/French/Spanish/Urdu/Pashto sheets with sign-offs per entry (existing script). Decision: owner starts this when ready (phase72-pending).

### 74.13 MCP proposes, never writes alone (rank 13)
After OAuth (74.8): MCP tools `propose_form`, `propose_list` (return a proposal with a quote or reason per item; nothing saved), `add_record` only into a **DRAFT** state that a person submits, with read-only versus read+change chosen when the person authorises; the per-database switch (`mcpEnabled`, off by default, audited) as they do; the assistant acts as the person and the field gate and rules apply. A written warning that the assistant's provider receives the data (their blog's wording is a good model) shown at enabling time.

### 74.14 Offline link collection (rank 14)
Verify in 74.0 whether `/collect/<token>` works offline. If not: a **collection app link** (service-worker shell for that form only, form definition cached, answers and photos in IndexedDB, sent under the entry id as the record id so a repeat stores once, wiped when sent; no account, no list entries beyond what the form's public questions need). Personal-data forms never (rule from 33.5).

## 5. Owner decisions needed
1. **Custom roles (G3).** Recommended: **no** for now; 74.1 and 74.2 deliver the real use cases. If an enterprise bid requires them, plan as a separate phase after 74.1–74.3.
2. **Malware scanning host** (74.8): accept type allow-lists first, or provision a scanner (cost, memory, disk).
3. **Identity provider for 74.9**: which tenant to build against.
4. **Basic/full user pricing and onboarding packages (G27).** Business decision; the product change would be a "viewer seat" (view, edit, delete only) that is free or cheaper. Today a Viewer role exists.
5. **Self-managed/perpetual licence and ISO 27001**: not engineering; ISO 27001 is a project of its own (`phase33-12-trust-and-commercial.md` §3). No certification may be claimed.
6. **Their blank-is-zero convenience**: confirm we never add a switch for it.

## 6. Definition of done for every batch
Domain tests against rebuilt `dist/`; architecture tests green; every new route has a `RULES` row and a test row, and is **off** the field-officer list and `EXTERNAL_ALLOWED` unless deliberately added; a signed-in browser check with a throwaway second account where permissions are involved (kept script, ZZ TEST data, cleaned up); the AGENTS.md invariant written; no storage words on screens (`BANNED_INTERFACE_WORDS`); English copy isolated in a copy file so the native-review batch is one move; behaviour for existing forms and lists unchanged until a person turns the setting on.

## 7. Invariants this phase will add to AGENTS.md
- A person's visible and editable questions come from one `FieldGate`; every reader of a record's answers is on its list, and a new reader without a row fails a test. A hidden answer is absent, never 0 or "".
- A rule may name `@member.<parameter>`; a parameter never leaves rules.
- A form and a list share one locks, duplicates, history and automation engine; merging sets records aside, never deletes.
- A serial number is claimed inside the record's transaction and never reused.
- A formula never turns a missing input into 0.
- An assistant or app acts as the person it was authorised by and never exceeds their permissions; an MCP write is a proposal or a draft.

## 8. Spike checklist for 74.1 (fill in during 74.0)
Readers of a form record's answers to put behind `FieldGate`: member list, review, score, compare, export (CSV/XLSX/PDF/DOCX), record sheet, assessment document, datasets (`dataset:form-<id>` and lookup columns), canvas `DATA_*` blocks, Ask, offline pack, webhook payloads, public API / OData / MCP (74.4), connector pull-back, convergence to lists, organisation export, record history (74.3c), automations' emails (74.3d), field app screens, notifications, search/command palette.

## 9. What happened (2026-12-12/13)

**Owner decisions taken:** no custom roles; malware scanning skipped; business items (seat pricing, onboarding packages, ISO 27001, self-managed licence) decided at the end; for SSO the owner gave an email address, which is not an identity provider, so 74.9 stayed unbuilt.

**Built, deployed and checked in a browser** (release `20261212195739`; live check `apps/web/tests/live/forms-phase74-check.mjs`, 11 of 11):

| Batch | Result | Notes (differences from the plan above) |
|---|---|---|
| 74.0 | done as tests, not as a refactor | `phase74-architecture.test.mjs` pins the design rules; the lists' lock, duplicate, automation and history engines already took plain answers, so no extraction into `core/` was needed |
| 74.1 | built | `fieldGate`; hidden answers absent everywhere; also closed three leaks (carried-forward answers, the form view, scores/exports) |
| 74.2 | built | per-person values on a project (`MemberParameter`); kind `FIELD_IS_MY_PARAMETER`; lists are not covered (values are per project) |
| 74.3 | built | locks as a store decorator **with no reviewer bypass** (a manager turns the period off); merge sets records aside as REJECTED with a note (no schema change); automations only **tell** (no add/update-record actions) |
| 74.4 | built | via `DatasetSources.blockData(..., { guest: true })`; five recipes written as one article (Power BI, Excel, Tableau, QGIS/ArcGIS, webhooks) |
| 74.5 | built | serial number, who added / last reviewed (a link has no person), audio (10 MB), week / fortnight / month, person, unit; no quantity conversion |
| 74.6 | built | one new language (`parseAnswerFormula`); `TODAY()` and regular expressions are **not** offered (no clock in the validator; no safe pattern engine) |
| 74.7 | built | saved views, record page, `RecordGrid` (client-side checks through `parseRecordSheet`, sends through the ordinary import); no matrix view |
| 74.8 | partly | key idle expiry only. OAuth 2.1 and the permission split were **not** built |
| 74.9 | not built | no identity provider |
| 74.10 | built | stateless (no saved configurations, nothing run on a timer) |
| 74.11 | built | five starter forms as kit data; no database-template gallery for lists |
| 74.12 | not built | translations of answers (owner-deferred; needs native readers) |
| 74.13 | partly | `check_form_design` only; no proposals saved and no MCP writes (needs OAuth) |
| 74.14 | built | service worker keeps the page; answers wait in the phone's storage; **photos need a signal**; not tried on a phone with no signal |

**Found only by using the site** (not by the 5,500 unit tests): the number and week boxes lost their labels behind a wrapper `div`; the spreadsheet grid showed "Check this row" instead of the reason; the merge message disappeared at once. All fixed and re-checked.

**Also found:** the hourly reminders job had been failing since the morning of 2026-12-12 (see `Fixes.md`, `contabo-ops.md`).

**The 38 unread pages (§0) have still not been read**; the gap list in §1 is as complete as the pages that were read allow.
