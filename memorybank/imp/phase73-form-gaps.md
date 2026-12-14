# Phase 73 — closing the form and reference gaps (plan)

**DonorDesk Version 4.01** · built and deployed 2026-12-12 (see §6 for what was built and what is left) · worked on branch `0026-simpler-project` · follows Phase 72 (`phase72-records-platform.md`, `phase72-pending.md`)

Source: the gap re-audit of the ActivityInfo comparison, checked against the code on 2026-12-12. Phase 72 already closed the headline gap (a form can choose from a list: `REFERENCE`, `MULTI_REFERENCE`, `narrowBy`). What is left is below. Nothing in this plan changes what a form, list, dataset or access rule does today unless a person turns the new setting on.

## 0. What is and is not in scope

| # | Gap (verified 2026-12-12) | Batch | Size |
|---|---|---|---|
| 1 | A dataset joins nothing but `PROJECT`; no list or register can be joined to assessments in one view | 73.6 | M |
| 2 | Picking an entry cannot copy its district or other answers into the record | 73.2 | M |
| 3 | A form has no "no repeats" rule; only `dedupFields` at totals time | 73.1 | M |
| 4 | GPS has no accuracy limit; there is no barcode / QR question | 73.3 | S |
| 5 | XLSForm is read into lists only (`parseXlsForm`), not into forms | 73.4 | S |
| 6 | A form has no "who sees which records" rule (lists do) | 73.5 | M |
| 7 | One private table across forms with calculated columns | 73.7 | research only |

Not here (kept in `phase72-pending.md`): native review of translations, SAML/OIDC SSO, certifications, moving cohorts / feedback / people reached / datasets onto lists, Places cutover.

Not a gap, do not rebuild: subforms (REPEAT, GRID), conditions, calculations, cross-answer rules, hidden / set-once / reviewer-only / mask / default fields, per-record audit (`collection.record.submitted|accepted|rejected|reopened`), OData / API / MCP, offline drafts. **A submitted form record is never edited in place** (it is accepted, rejected or reopened), so a field-by-field record diff has nothing to show and is not planned.

## 1. Design rules for the whole phase (SOLID, made checkable)

**S — one reason to change per unit.**
- A field type is one row in `FIELD_TYPE_DEFS` (`field-types/*.ts`, one file per family, ≤ 300 lines): validation, definition check, nothing about storage or screens.
- Uniqueness, copying, accuracy, access and joining are each their own pure module in the domain (`form-no-repeats.ts`, `lookup-fields.ts`, `gps-accuracy.ts`, `form-access.ts`, `list-source.ts`); the handler orchestrates, it decides nothing.
- The web mirrors each in exactly one place: `FIELD_VIEWS` (filler), `TYPE_DETAILS` (designer), `FLATTEN` (datasets).

**O — open for extension, closed for modification.**
- Every variation is a **row in an existing table**, never a branch: new field types (`BARCODE`, `LOOKED_UP`) go into `FIELD_TYPE_DEFS`; new list-source fields go into a source registry; access operations reuse `ACCESS_RULE_DEFS`.
- `storeSubmission` stays the single choke point; new checks are `SubmissionCheck` rows run in order, not new `if`s inside it (73.1 introduces the small table `SUBMISSION_CHECKS`).

**L — substitutability.**
- A list source behaves exactly like a built-in `DataSourceDef` for `validateVisualQuery`, `shapeTable`, the canvas blocks and the public API: the existing source contract test (`source-contract`) is run against it.
- The in-memory and Prisma stores for `FormUniqueKey` pass the same contract file (as `record-store-contract.mjs` does for lists).

**I — narrow ports.**
- New ports are one-method read or write interfaces: `IFormUniqueKeys { claim, release }`, `IEntryValueReader { valuesOf(listId, entryId, actor) }`, `IFormAccessReader { rulesOf(formId) }`. No handler depends on a repository it does not use.
- The filler receives a `LookupPort` (online adapter / offline-pack adapter), as it receives `DraftStore` today.

**D — depend on abstractions.**
- Domain stays pure (no `node:*`, no Prisma, no React); application depends only on ports; adapters are wired in `container/records-module.ts` / the collection module only.
- `apps/web` screens import no adapter and no server action directly from presentation (the Record architecture test already enforces this; the new screens join it).

**Architecture tests added in 73.0 (before any feature):** `test/form-gaps-architecture.test.mjs` — fails on: a file over 300 lines or two classes in a domain file; a `case "BARCODE"` / `=== "GPS"` outside `field-types/`, `FIELD_VIEWS`, `TYPE_DETAILS`, `FLATTEN`; any direct call to a `FormUniqueKey` store outside `SubmissionClaims`; a handler importing a repository it does not declare in its constructor type; `ACCESS_RULE_DEFS` operations used by a form handler that are not in the table.

## 2. Batches

Order: **73.0 → (73.1, 73.3, 73.4 in any order) → 73.2 → 73.5 → 73.6 → 73.7 (research, parallel from day one) → 73.8.**

### 73.0 Ground work (no behaviour change)
1. Write `form-gaps-architecture.test.mjs` (above) and make it pass on the current tree.
2. **Spike, written up in this file §6**: read `visual-data/query.ts` and `shape.ts` and record exactly how a join is executed today (a join may only be a *grouping dimension*, not a row-level lookup). 73.6's size depends on the answer.
3. **Verify offline reference choices**: does the offline pack carry the entries a `REFERENCE` question offers? If not, record it as a prerequisite of 73.2 (offline pack v4: entries of the lists the form references, only those the person may see).
4. Extract the generic rule engine out of `records/access-rules.ts` (`ACCESS_RULE_DEFS`, `canAct`, `readClauses`) into `core/access/` parameterised by a *subject* (`{ ownerOf(row), answerOf(row, key) }`), with `records/access-rules.ts` becoming a thin adapter. Existing list tests must pass unchanged (this is the L/D proof for 73.5).
Exit: all suites green, no screen changes.

### 73.1 No repeats on a form
- **Model:** `FormDefinition.noRepeats?: NoRepeatRule[]` — the same rule shape and folding as lists (`records/no-repeats.ts`; move the pure part to `core/no-repeats.ts` so lists and forms share it; the list module re-exports).
- **Enforcement in the database**, like lists: table `FormUniqueKey` (primary key tenant + form + rule + hash of folded answers; RLS forced; additive migration `20261220090000_form_unique_keys`). A rejected record gives up its keys, a reopened one claims them again (refused with the sentence if a live record took them meanwhile).
- **One place:** `SubmissionClaims` (application) claims keys inside `storeSubmission`'s transaction; member route, public link, record-sheet import, connectors, offline sync and the API all go through it. Refusal sentence from the shared `repeatSentence` ("Another visit already has the same Facility in the same month").
- **Designer:** "No repeats" card on the form's Settings (sentence builder, the one list builders use); publishing freezes it with the questions (an old record set may already contain repeats: the designer offers "Check existing records" which lists, never deletes).
- **Edge rules:** blanks never collide; a rule naming a `NOT_APPLICABLE` answer ignores that record; connectors report a refused row and stop the cursor (existing behaviour); offline entries that collide after sync are parked `needs-attention` with the sentence.
- **Tests:** domain table tests (folding, blanks, repeat inside a repeat refused at definition time); store contract run by memory + Prisma stores incl. a six-writer race (exactly one stored); journey test through the public link and the record sheet.

### 73.2 Copy from the picked entry ("looked up" answers)
- **Model:** new field type `LOOKED_UP` — a read-only question that names `from` (the earlier `REFERENCE` question) and `field` (a question of that list). Like `CALCULATED`: anything sent is ignored, the server writes it.
- **Resolution:** `LookupResolver` (application, uses `IEntryValueReader`) runs as a `SUBMISSION_CHECKS` row *before* validation: reads the chosen entry **as the actor** (the list's access rules apply; a value the person may not see is simply missing, never guessed), and stores a **snapshot** with the entry id and version, so a later change to the facility does not rewrite an old visit. A missing value is missing, never 0 or "".
- **Filler:** shows the value as soon as the entry is picked (`LookupPort`: online read, offline pack). `narrowBy` keeps working and is unchanged.
- **Datasets/exports:** `FLATTEN.LOOKED_UP` = a plain column typed from the source question; `FLATTEN.REFERENCE` now flattens to the entry's **label** column plus its id (today it is a bare id; `MULTI_REFERENCE` flattens to nothing — fix to a joined label list).
- **Definition checks:** `from` must be an earlier REFERENCE question; `field` must exist in that list and not be itself `LOOKED_UP` chained more than once (no chains).
- **Tests:** field-type table; resolver with a reader that hides one value; snapshot is stable after the entry changes; offline filler harness (`test:assess` style) for pick → value shows.

### 73.3 GPS accuracy and barcode / QR
- **GPS:** answer shape gains `accuracyM?`; field settings `maxAccuracyM?` and `allowTyped?`. Validator: with a limit set, an answer with `accuracyM` above it is refused ("The location is accurate to 38 m; this question needs 15 m or better"); a typed pair (no accuracy) is accepted only when `allowTyped` is true and is stored as `source: "TYPED"`. No limit set = behaves as today.
- **Filler (`gps-capture.ts`, pure state machine + thin hook):** watches the position until accuracy ≤ limit or a time budget ends, shows metres live, offers "Use best fix so far" only when the field allows it (stored with its real accuracy and flagged), works offline (browser GPS needs no signal).
- **Barcode / QR:** new field type `BARCODE` — a text answer with optional `pattern` (a mask like TEXT) and `formats`. Capture uses the browser `BarcodeDetector` when present, otherwise a typed box (same validation); photos are not stored. Added to `FIELD_TYPE_DEFS`, `FIELD_VIEWS`, `TYPE_DETAILS`, `FLATTEN`, the contract enum, XLSForm mapping (73.4).
- **Honesty:** accuracy is stored as read, never rounded up; a record with a flagged fix is listed in the facility-visit quality flags (existing `AssessmentRecorder` flags table gets a row, no new branch).
- **Tests:** validator table (limit, typed, missing accuracy); capture state machine with a fake position stream; harness check on a phone-size viewport.

### 73.4 XLSForm into forms
- Extract the pure reader from `records/sheet-proposal.ts`: `readXlsForm(survey, choices) → { fields: FormField[], skipped: string[] }` into `collection/xlsform.ts` (list proposal and form proposal both call it; `parseXlsForm` keeps its signature). Extend what is read: `begin_group` labels → `SECTION`, `note` → `NOTE`, `geopoint` → `GPS`, `barcode` → `BARCODE`, `image` → `FILE`, `integer/decimal` → `NUMBER`, `calculate`, simple `constraint` and `relevant` (already), `select_one` with more than N choices → *suggested* "choose from a list" (shown, never applied).
- **Application:** `ProposeFormFromXlsFormHandler` (project.edit) returns a *proposal* (fields, skipped lines each with the original row) — saves nothing; the person edits and presses Save, which goes through `SaveCollectionFormHandler` (no second write path).
- **Web:** "Start from an XLSForm" on the form designer next to "Start from a Word or Excel tool" (reuses the `.xlsx` parse route and the existing proposal review panel).
- **Honesty:** what cannot be read (`select_one_from_file`, `pulldata`, complex `relevant`, `jr:` functions) is listed with its line; nothing is dropped silently; limits from `FORM_LIMITS` apply.
- **Tests:** golden XLSForm files in `packages/domain/test/fixtures/xlsform/` (a Kobo export, an ODK sample, one with every unsupported construct); round trip proposal → form definition passes `validateFormDefinition`.

### 73.5 Who sees which records on a form
- **Model:** `FormDefinition.access?: AccessRule[]` (same rule shape, same operations table as lists; subject = the record: owner = submitter, answers by key). Stored apart from the questions so it can change after publish through its own handler (`SetFormAccessHandler`, `project.edit`, audited `collection.form.access_set`).
- **Meaning:** no rule = today's policy unchanged (`seesAllRecords` / `visibleRecords`). With rules, a person may see / review / export only what a rule names; administrators are never held to rules; a project manager is not covered by a rule written for field officers unless it says so (same wording as lists).
- **Applied in one place per operation:** list, review, score, compare, export, record sheet, dataset (`dataset:form-<id>`) reads go through `FormRecordGate` (application) which turns the rule into the store's `restrict` clause (as `EntryQuery.restrict`). **Totals applied to indicators still count every accepted record** — access rules limit *viewing*, not what the project reports; the screen says so.
- **Public/guest:** a form with rules is never served on a share link with row-level data (same rule as restricted datasets).
- **Designer:** "Who can see what" tab reusing the list's `AccessRulesPanel` (the component takes the subject's question list as a prop; one component, two callers).
- **Tests:** the shared engine suite (73.0 step 4) now has a forms column; field-officer access test extended (`field-officer-access.test.mjs`): a form record created by someone else answers "not found" when a rule limits to own.

### 73.6 Datasets and views that join lists and registers
Depends on the 73.0 spike; two options, choose in the spike write-up:
- **A. Dimension join (cheap):** a `REFERENCE` question in a form source and a column matched to a list in a dataset expose a dimension with `joinKey: "LIST:<listId>"`; a list is registered as a source `list:<id>` (fields = its questions, grain = an entry, `permission: project.view` + the list's access rules, `guest: false`, reader `ListSourceReader`); a query may group/filter across a join both sides declare — **no engine change**, only `JoinKey` becomes `(typeof JOIN_KEYS)[number] | \`LIST:${string}\`` and `validateVisualQuery` accepts the pattern.
- **B. Row lookup (if the spike shows A cannot show "the district of the picked facility" as a column):** `LOOKUP_COLUMNS` — a source may declare columns fetched from another source through a join key, resolved after shaping.
- **Datasets from files:** a pipeline step `MATCH_LIST` (like place matching): a column can be matched to a list's entries by label (unique match only; ambiguous / unmatched rows counted and left null, never guessed).
- **Honesty:** an unmatched reference is null and counted ("12 rows had no matching facility"); a retired entry still joins; entries the viewer may not see read "Not available" and are counted, never dropped silently; unlike units never share an axis (existing rule).
- **Canvas:** no new block — the Data tab's field picker lists list-source fields under a "Lists" group; `DATA_VISUAL` already draws any source.
- **Tests:** source contract suite run against a list source; query validation table for `LIST:` keys; a golden canvas "assessments by facility district" added to `canvas-golden.test.mjs`; live check on the Hope Bridge tenant with the facility list.

### 73.7 Private table across forms (research gate, not a build)
- Protocol: 5 sessions with M&E officers/analysts (task: "show visits by district with the share of facilities with a lab"). Record: which existing screen they reach for (Data Center, report builder, dataset, work-out/combine), time to answer, where they stop.
- **Decision rule:** build only if ≥ 3 of 5 cannot finish without help *after* 73.6 ships. Candidate if built: a "Table" view that is a saved query over list/form/dataset sources with calculated columns (reuses `shapeTable`, `calculated.ts`; zero new engines). Output: a one-page decision in `memorybank/imp/phase73-table-research.md`.

### 73.8 Verification, docs, release
- **Suites** (only what changed, per the fast-verification rule): domain collection + records + datasets + visual-data; application collection handlers; infrastructure store contracts + `form-unique-key` journey (`UOW_VERIFY_DATABASE_URL`); api authorization-coverage, field-officer-access, external-access (no new partner routes: forms access settings and XLSForm proposal are **not** on `EXTERNAL_ALLOWED` or the field-officer list); web unit (`copy`, `records-copy`, i18n for new keys English-only noted), `test:assess`, harness for GPS capture.
- **Live checks (signed-in browser, kept scripts, ZZ TEST data, clean up):** `forms-no-repeats-check.mjs`, `forms-lookup-check.mjs`, `forms-gps-barcode-check.mjs`, `forms-xlsform-check.mjs`, `forms-access-check.mjs` (second launched Chromium + throwaway field officer as in `lists-field-officer-check.mjs`), `datasets-list-join-check.mjs`.
- **Deploy:** migration `20261220090000_form_unique_keys` (additive, before the code), RLS for `FormUniqueKey` (check `relrowsecurity`); `/ready` requires `FormUniqueKey.keyHash`; no env; `SCOPE=both`; run the backup first; stash the owner's WIP around the deploy.
- **Docs:** AGENTS.md section "Phase 73 invariants"; support articles (form designer: no repeats, copy from a list, GPS accuracy, XLSForm); `memorybank/Features/78-Form-Gaps-Phase-73.md`; update `phase72-pending.md`.
- **Copy:** English only, new keys isolated in `forms-gaps-copy.ts` so the later native-review batch is one file move (same handling as Phase 72).

## 3. Invariants this phase will add to AGENTS.md
- A form's "no repeats" is enforced by the database through `SubmissionClaims`; no other path claims a key.
- A looked-up answer is a **snapshot** written by the server from what the actor may see; anything sent is ignored; missing is missing.
- A GPS fix over its limit is refused, never rounded; a typed or best-so-far fix is stored as such.
- An XLSForm is read into a **proposal**; the form is saved only by the person, through the one save handler.
- A form's access rules limit viewing, never what totals report; no rule = today's behaviour.
- A list is a data source like any other; a join is declared on both sides; an unmatched or unreadable reference is null and counted, never 0, never guessed.

## 4. Risks and how the plan contains them
| Risk | Containment |
|---|---|
| Unique keys on a form that already holds repeats | Not applied to published forms; designer lists existing repeats; only new records are held |
| Snapshot copy surprises people ("the facility changed but my visit did not") | Value shown "as of the visit" with the entry's version; one click shows the current value |
| Access rules hide records that totals still count | Screen says so beside the rule; test pins totals independent of rules |
| Join engine larger than expected (73.6 option B) | 73.0 spike decides before commitment; 73.6 is last and independently shippable |
| Barcode API missing on some phones | Typed fallback with the same validation; harness covers both |
| Offline entries collide on unique keys after sync | Parked `needs-attention` with the sentence; never retried alone |

## 5. Definition of done (every batch)
Domain tests pass against rebuilt `dist/`; architecture tests green; no new `RULES` row without a test row; a live browser check run and cleaned; AGENTS.md invariant written; nothing user-visible mentions storage words (`BANNED_INTERFACE_WORDS`); the batch ships behind "off until a person sets it" (no behaviour change for existing forms).

## 6. Findings of the 73.0 spike (2026-12-12) and what was built

- **How `visual-data` executes a join today.** A join is a row lookup done after reading: the service reads the main source and each other source, reduces the other to one row per join key (`reduceByKey`), and `shapeTable` copies its fields onto each main row as `source.field`. `JoinKey` is only the gate (`sharedJoins`). But a **dataset** query refuses a second source (`datasetQuery`: "a dataset is drawn on its own") and canvas dataset blocks read one dataset's rows, so a dimension join (option A) could not show "the district of the picked facility" as a column. **Option B was therefore chosen**, in its simplest form: a form's dataset gets **lookup columns** — for each "choose from a list" question, one column per answer of the list (Facility - District), read live as the viewer and resolved before shaping. Every reader (canvas blocks, the query service, exports) sees the same columns, and no engine change was needed. Lists are *not* registered as independent catalogue sources (`list:<id>`), and the pipeline step `MATCH_LIST` for uploaded files was **not built**: both stay open (below).
- **Are `REFERENCE` choices available offline?** No. The offline pack carries forms, places, indicators and the person's plan, not list entries; `ReferenceFieldView` says choosing from a list needs a connection. A looked-up answer therefore also needs the entry to be picked online. An offline pack v4 (entries of the lists a form references, only those the person may see) is the prerequisite for offline pick, and was **not built**.
- **Access engine.** `ACCESS_RULE_DEFS`/`canAct` already take a subject (`{ createdById, values }`), so a record is an entry for the engine without extracting anything; step 4 of 73.0 was not needed. Forms call the same functions through `recordsSeenBy`.

### Built (2026-12-12)
73.1 no repeats (domain `form-no-repeats.ts`, `ClaimingCollectionRecords`, `FormUniqueKey` + migration `20261220090000_form_unique_keys`, designer card); 73.2 `LOOKED_UP` (`LookupResolver`, snapshot `{ value, entryId, version }`, filler shows the value at once); 73.3 GPS accuracy (`gps-accuracy.ts`, `GpsCaptureView`, `WEAK_FIX` quality flag) and `BARCODE`; 73.4 `readXlsForm` + `ProposeFormFromXlsFormHandler` + "Start from an XLSForm"; 73.5 `FormDefinition.access` + `SetFormAccessHandler` + `recordsSeenBy` (list, review, score, compare, export, dataset) + `FormAccessPanel`; 73.6 lookup columns (above). Added later the same day: `MATCH_LIST` (as the `LIST_ENTRY` column meaning), offline list entries in the pack (`PackListEntries`), "Check existing records", `MULTI_REFERENCE` and reference-id columns, record tables that show entry names, the support article and `Features/78`. Not built, on purpose: lists as independent `list:<id>` catalogue sources (the lookup columns show the plan's example, "assessments by facility district"), the research gate 73.7 (needs people), native-reviewed translations (English only), and extracting the access engine into `core/access/` (it already takes a subject).

### After Phase 74
The ActivityInfo comparison was repeated on 2026-12-12 against about 60 pages of their documentation; what it found and what was built is in `imp/phase74-activityinfo-parity.md` (§9) and `Features/80-ActivityInfo-Gaps-Phase-74.md`. The 73.7 research gate is still open.
