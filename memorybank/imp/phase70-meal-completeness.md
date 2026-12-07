# Phase 70 — MEAL completeness (2026-12-06, branch `0026-simpler-project`)

Source: the 2026-12-06 audit of DonorDesk against ActivityInfo, DevResults, TolaData, LogAlto, Sopact Sense, DHIS2 Tracker,
CommCare and KoboToolbox. Gaps A (missing MEAL concepts), B (trust and proof), C (own backlog), D (ecosystem).
Confirmed by grep on 2026-12-06: no feedback/complaint, evaluation, statistics or sampling code exists in domain/application/api.

## 0. Rules for every batch (SOLID, enforced by tests, not by hope)
- **S**: one handler per use case; one pure function per rule; a file ≤ 300 lines, ≤ 1 class (the existing architecture test).
- **O**: variation is a row in a table (`CASE_STATES`, `SLA_RULES`, `STAT_METHODS`, `DQA_CHECKS`, `REGISTRY_MAPPINGS`), never a branch on a name. Each table has an exhaustiveness test.
- **L**: every repository/port has a shared contract test that fake and Prisma implementations both pass.
- **I**: narrow ports (`ICaseReader` and `ICaseWriter`, not one fat repository); a handler receives only what it uses.
- **D**: domain imports nothing outside itself; application imports ports only; the container is the only place that names an adapter.
- Honesty rules carry over: a missing value is never 0; an estimate says it is an estimate; a small sample says "illustrative"; a figure is never shown without its method.
- Sector-neutral: sectors differ only by data kits ([features-sector-neutral]).
- Every new route is in `RULES`, the field-officer allow-list decision is explicit, every new table has RLS + a `/ready` pair, every user sentence is in the typed four-language catalogue (drafts).

## 1. UX research basis (what the sources teach, and the rule taken from each)
| Source | Lesson | Rule for our screens |
|---|---|---|
| Sopact Sense | Themes are only trusted when each links to the words that produced it. | Every theme/finding shows its verbatim excerpts; nothing is a label without a quote. AI proposes, a person accepts. |
| DHIS2 Tracker / CommCare | Follow one person or case through a short, ordered set of steps. | A case has a visible timeline and exactly one "next step" button. |
| ActivityInfo (disaggregation guidance) | Averages hide gaps; double counting must be prevented. | Statistics screens always show the group beside the total, and say when unique people cannot be added. |
| DHIS2 Data Quality Toolkit | Quality work is a repeatable cycle with a score, not a one-off. | DQA is a cycle: sample → check → score → action → re-check. |
| Our own invariants | Fewest steps, defaults, remembered choices, one primary action, plain words, no cards in cards. | Each new page: ≤ 1 primary action, a "Do this next" line, plain-language states, keyboard and phone ready, an empty state with one button. |

Anonymous feedback adds a rule from humanitarian practice (CHS commitment 5): a person must be able to complain without an account,
without being identified, and be told the outcome through a code they keep.

## 2. Batches
### 70.0 Statistics core (gap A4) — pure domain `contexts/statistics/`
`proportion-ci` (Wilson), `mean-ci` (Student t), `sample-size` (proportion and mean, with finite-population and design-effect),
`compare-proportions` (two-sided z), `weights` (weighted mean/proportion, effective sample), `baseline-endline` (`compareRounds`:
verdict `CHANGED | NOT_DISTINGUISHABLE | NOT_COMPARABLE`, never "significant" without a stated test and level),
`STAT_METHODS` table (name, formula note, minimum n). Small n → `illustrative: true`. A rate is a proportion with its denominator.
### 70.1 Accountability and feedback (A1) — contexts/accountability/
Feedback case: channel (table), category (table, with sensitivity: PSEA/fraud is always CONFIDENTIAL), anonymous allowed,
state machine `CASE_MOVES` (RECEIVED → ACKNOWLEDGED → INVESTIGATING → RESOLVED → CLOSED, plus REFERRED, REOPENED; a close needs an outcome),
SLA by category (`SLA_RULES`, due dates in plain days, breach computed never stored), referral, who may read (`canReadCase`: sensitive cases only the
named handlers, never a field officer by default), complainant code for anonymous follow-up (hash only, shown once), trends read model
(`caseTrends`: counts by category/place/state, time to first response; never names). Public intake link like collection links.
### 70.2 Evaluation and learning (A2)
Evaluation record (type, questions, criteria from a table: OECD-DAC relevance… sustainability), ToR checklist, recommendations with owner and due day,
management response (`ACCEPTED | PARTLY | REJECTED` with a required reason), follow-up state, learning log entries linked to adaptations and reports.
### 70.3 Qualitative analysis (A3)
Codebook (table-driven, nestable one level), excerpt = verbatim span of a source with its location, coding by a person; deterministic
suggestion (keyword) first, AI suggestion opt-in through the existing redaction and grounding (a suggested code is dropped unless its quote is
in the source). Theme summary shows counts and quotes only; no sentiment score without a stated method.
### 70.4 Data quality assessment (A5)
DQA cycle: pick a sample (`sampleForDqa`, deterministic seed), compare reported value with source value, `DQA_CHECKS` table
(accuracy, completeness, timeliness, consistency, validity), score per site and indicator, action list, re-check.
### 70.5 Longitudinal cases (A6)
Tracked person/household with enrolments and ordered visits, pre/mid/post linking, cohort retention and loss to follow-up (a person not seen is
"not seen", never "dropped out" until a rule says so). Consent and PII follow the datasets' restricted rules.
### 70.6 Standards and exports (A7, D)
Registry mappings (SDG, IATI, CHS, DAC) as rows; indicator reference sheet (PIRS-style) built from the indicator's own fields; IATI activity XML
export; OData v4 read endpoint for Power BI/Tableau under the public API's key scopes.
### 70.7 Cost per result (A8)
Rule first: an expense on an activity serving several indicators is shared by stated weights (default equal); unweighted → refused with the reason.
`costPerResult` only for additive indicators with a positive result; per currency, never mixed.
### 70.8 Trust and proof tooling (B) — what code can do
Golden-question and wizard eval harnesses with recorded results; a reviewer sheet (export → review → import) for library entries, kits and
translations with sign-off recorded per entry; WAL/PITR runbook and script; security evidence checklist. **Cannot be done by code**: native
review, sector review, penetration test, SOC 2/ISO 27001, reference customers, a person clicking through the signed-in app.
### 70.9 Backlog C
Per-widget filters, error bars (needs a recorded interval — now available from 70.0), population pyramid (needs 2-dimension breakdown; stays out), partner dashboards.

## 3. Verification and release
Per batch: domain tests → application tests with fakes → repository contract test on the scratch Postgres → API route tests incl. authorization coverage →
web unit tests → Chromium harness for the new screens. Release: fresh backup, additive migrations before code, per-table RLS check, `SCOPE=both`, `/ready` pairs,
live check in a signed-out and a signed-in browser, rollback by the deploy script's snapshot.

## 4. Status ledger (2026-12-07). DEPLOYED `releaseId=20261207055202` (`SCOPE=both`, 566 s, `/ready` green first time)
Order used: fresh backup (`20261207T055006Z`, pushed off-host) → migration `20261207090000_meal_records` by hand with the admin URL → RLS for `MealRecord` applied per table (relrowsecurity and relforcerowsecurity true) → nginx files installed (`nginx -t` gate, backups in `/root/nginx-backups/`) → `deploy-fast.sh`.
**Verified live, signed out**: private pages redirect to login; the meal export answers 401; the public check page renders; a bad link or code answers 404; `/feedback/` is in robots.txt; 60 parallel requests to the status route gave 13 answers and 47 × 429 while `/login` stayed 200. **Verified live end to end** with a `ZZ TEST` link on the Hope Bridge Relief demo tenant (removed afterwards, 0 rows left): link → public page with its label → anonymous submit → follow-up code → status `RECEIVED`; only the hash stored, in the right tenant and project; as the real app role the owning tenant sees the row, another tenant sees none, no tenant set sees none. **Not verified**: any signed-in screen (nobody was available to sign in; no Chromium harness exists for the new pages), so the seven project pages have been type-checked, route-guarded and exercised through their handlers but never seen rendered with data.
| Batch | Domain | Application | Infra/DB | API | Web | Tested | Deployed |
|---|---|---|---|---|---|---|---|
| 70.0 statistics | done | calculator handler | – | `POST /v1/stats` | Sample sizes page | domain, handler, web helpers | **yes** 20261207055202 |
| 70.1 accountability | done | 10 handlers | `MealRecord`, RLS | 13 routes + 3 public | Feedback page, public form, code check | domain, handler, real-DB journey | **yes** 20261207055202 |
| 70.2 evaluation + learning | done | 8 handlers | same | 11 routes | Evaluations page | domain, handler, journey | **yes** 20261207055202 |
| 70.3 qualitative | done (keyword suggestions only) | 8 handlers | same | 8 routes | Interviews page | domain, handler, journey, web helpers | **yes** 20261207055202 |
| 70.4 data quality | done | 7 handlers | same | 7 routes | Data quality page | domain, handler, journey | **yes** 20261207055202 |
| 70.5 cohorts | done | 6 handlers | same | 6 routes | Groups followed page | domain, handler, journey | **yes** 20261207055202 |
| 70.6 standards, IATI | done (DAC list is a starter set; OData added in §7) | 5 handlers | same | 4 routes + CSV/XML download | Standards page | domain, handler | **yes** 20261207055202 |
| 70.7 cost per result | uses the finance rule, per currency | 1 handler (project level) | – | 1 route | on Standards page | handler | **yes** 20261207055202 |
| 70.8 proof tooling | golden-run summariser | – | – | – | – | domain | scripts and runbooks only (not deployed code): `ask-golden.mjs`, `i18n-review-sheet.mjs`, `pitr.md`, `security-evidence.md` |
| 70.9 backlog | error bars, OData and per-block filters built later (see §7 and AGENTS.md); **partner-built dashboards not built, by owner decision** | | | | | | |

Things that cannot be done by code stay open: native translation review, sector review of library content, a real-model run of the golden questions, an outside penetration test, SOC 2 / ISO 27001, reference customers, a person clicking through the signed-in app.

## 5. Signed-in verification on production (2026-12-07, test tenant "Hope Bridge Relief", project "Clean Water for Turkana Villages")
Driven through a visible Chromium attached over CDP, signed in as the tenant's admin (credentials given for the session, not stored). Every screen was used through its real form; no console errors on any page; no sideways scroll at 390 px wide.
**Verified working**: Feedback (log, the whole case loop, sensitive flag, anonymous code, public link + public form + code check, "Web form" channel), Evaluations (plan, ToR complete, recommendations, answer with required reason, status moves, learning log and its "learned, no change" note), Interviews (codebook, consent gate, suggestions, hand-selected coding, themes with quotes, removal), Data quality (sample, fieldwork checks, score, actions with owners, comparison with an earlier check), Groups followed (enrolment refuses a name, visits, retention with intervals, before/after change), Standards (mappings, CSV reference sheet, IATI file, bad identifier refused, cost per result), Sample sizes (385 for ±5 points, Wilson interval, two-round comparison with the right wording), menus reach every page.
**Found and fixed (release `20261207063032`)**: a case acknowledged late stayed red forever (now the running clock decides; "Acknowledged late" is a note; "Past their time limit" counts only what is still overdue); a new quality check and a new cohort did not open themselves; "compare with an earlier check" could not be chosen from the screen; misaligned quality table cells; cost per result said "no result recorded" when only a cumulative total was missing.
**Seen and left**: keyword suggestions are crude (a keyword such as "repair" proposes unrelated sentences) and there is no "not this one" button; a person only ever sees what they accept. Worth a dismiss action later.
**Test data left on the project for later checks**: 8 feedback cases in every state (one sensitive, two anonymous: the follow-up codes were shown once and are not kept, except the first, which is recorded in the session scratchpad only), 1 live feedback link, 1 evaluation (4 questions, 3 recommendations, one done), 3 learning-log notes, a 6-code codebook with 3 interview texts and their codings, 2 quality checks (the second compares with the first, with actions), 2 cohorts (12 and 6 people), indicator mappings for IND1–IND5.

## 6. Follow-up (2026-12-07): the open items from section 5
- **Keyword suggestions**: whole-word matching (a first version let "d" end a word, so "fee" matched "feed": caught by checking it, then removed), a persisted "Not this one", and "Bring back".
- **Test or duplicate cases**: "Set aside" with a required reason; kept, out of every open count, reopenable. Used on the one test case the public page made.
- **Lower-privilege view of a sensitive case**: not done in a browser. Doing it needs a second real account in the test tenant; creating accounts with passwords I chose was refused by the session's safety check and I did not work around it. The two invitations I had already created (three rows, one duplicated) were cancelled; the team is back to its original 7. The rule is now proven on real tables instead: the journey `meal-modules.test.mjs` has a field officer, a project manager and a compliance officer open the same board (the person who heard a sensitive case cannot read it back; a manager does not see it and gets "not found"; a compliance officer and an administrator do; the manager's counts hide the number).
  To do it in a browser later, sign in as one of the existing test users (Peter Lokiru is the field officer, Hassan Warsame the project manager) with a password you give.
- **Kept browser check**: `apps/web/tests/live/meal-modules.mjs`.
- **Deployed**: release `20261207065906` (`SCOPE=both`, no migration). **Verified live** with the kept script (`DD_WRITE=1`, 40 of 40 checks) and by hand in the visible window: a case set aside (open cases 7 → 6, reason shown, Reopen offered); "Not this one" removes a suggestion and leaves a "Bring it back" note; "Bring it back" restores it, then it was dismissed again to leave the data tidy.
- **Test data**: the public-page test case and one script case (`ZZ CHECK …`) are now "Set aside" with their reasons, kept as worked examples; two wrong keyword suggestions are dismissed. Full suites: domain 1941/1941, application 1143/1144 (the unrelated dashboard-template test), journey passes.
- **Lower-privilege view of a sensitive case, now in a browser (2026-12-07)**: with the owner's permission the passwords of three existing test users were reset (bcrypt, same format as the app; Peter Lokiru field officer, Hassan Warsame project manager, Samuel Otieno compliance officer; no two-step sign-in on them; the password is not recorded anywhere). Each signed in in a separate Chromium window and opened the same board (12 cases, 2 sensitive): the **field officer** sees no trends or link panel and no case at all until he logs one; after logging a sensitive and an ordinary case he reads back only the ordinary one, and /quality, /evaluations, /qualitative, /standards and /finance answer "not found" while /cohorts opens; the **project manager** sees 9 ordinary cases, no sensitive one, with the work buttons, trends and the link panel; the **compliance officer** sees 11 including both sensitive cases, with work buttons but no link panel (that needs meal.manage). The two `ZZ ROLE CHECK` cases were set aside afterwards (open cases 6).
- Superseded: the earlier note that this was proven only on real tables; both now hold.

## 7. The "still open" list (2026-12-07, later)
- **The unrelated failing tests were stale, not product bugs** (all four fixed): the WASH dashboard template no longer holds a chart that needs no indicator (the sector-library rebuild bound every chart to roles), so applying it with nothing chosen is correctly refused; the infographic tests treated `DATA_TABLE` as hand-added although it is made from a canvas; the setup wizard's copy test called functions that now take an area's name with numbers.
- **Case notifications** (built, tested on real tables): assignment, sensitive recorded, and the hourly reminder (`/internal/feedback-reminders/run`).
- **OData** (built, tested): `/api/v1/odata`.
- **Model-written coding suggestions** (built, tested with a fake model; never run against a real one).
- **70.9**: error bars built (cohort screens); **per-block filters and partner-built dashboards NOT built**, with the reasons in AGENTS.md.
- **Deployed** release `20261207080333` (no migration); `scripts/run-reminders.sh` installed by hand on the host (old copy in `/root/script-backups/`).
- **Verified live on 2026-12-07**: error bars on the cohort screen; the real model's suggestions (above); notifications for three roles (the project manager told of an assignment and an ordinary case due, the compliance officer told of a sensitive case with no topic named, the field officer nothing, no case words in any notice); the hourly run (12 cases checked, 2 reminders to 6 people, a second run says nothing); OData with a real key through Basic and Bearer (17 checks), the key revoked afterwards and shown to stop working. All suites green for the first time: web 1181, domain 1954, application 1152.
- **Test data added**: an interview "Key informant, village elder, Lorugum" (one passage coded, the rest AI-suggested or dismissed), an assignment of the trench case to the project manager, and a `ZZ NOTICE CHECK` sensitive case set aside.

## 8. Audit follow-up (2026-12-07, later): the gaps found by reading this plan against the code
An audit of the plan against the code found eight gaps. Status of each:
1. **Nothing was committed.** Committed with explicit paths (no directory adds), because the tree also held other people's work.
2. **The new screens were English only.** All seven boards, the public form and code check, the page headers and the menu labels now read from the typed catalogue (`meal-en.ts`, with `meal-fr/es/ar.ts` typed against it: a missing key does not compile). Numbers are written beside their label ("Open: 3"), so no sentence needs plural forms. Server-written sentences (a rule's refusal, the terms-of-reference list) stay English, as the wizard's do; names that the server sends by key (category, channel, move, state) are translated by key and fall back to the server's wording. Drafts without a native reviewer: use `scripts/review-sheets.mjs` (below).
3. **No repository contract test.** `packages/application/test/support/meal-record-contract.mjs` is run against the in-memory store (`in-memory-meal.mjs`, also used by the handler tests) and against the Prisma repository (`packages/infrastructure/test/meal-record-contract.test.mjs`, opt-in with `UOW_VERIFY_DATABASE_URL`). Seven properties: exact round trip, kind and tenant scope, list scope and order, key lookup, version-checked saves, no cross-tenant saves, removal.
4. **No Chromium harness.** `pnpm --filter @donordesk/web test:meal` bundles the real boards (only the server actions and `fetch` are stubbed) and checks the case loop, recording with the one-time code, the public form and the code check, the calculator, an evaluation's answer and learning link, interview coding, a quality score, cohort protection (set, due, erase, create), standards, French, Spanish, Arabic (right to left) and a phone-sized screen for every board.
5. **Cohorts did not follow the restricted-data rules.** A cohort now carries `protection` (lawful basis from the datasets' own list, purpose, a retention day, optional named viewers) checked by `restrictionProblems`. `whyCannotRecord`: no one is enrolled or visited until it is set, or after its day; `canSeeCohort`: named viewers and managers only (anyone else gets "not found"); `SetCohortProtectionHandler` (`PUT …/cohorts/:id/protection`, `meal.manage`) and `ErasePeopleHandler` (`POST …/cohorts/:id/erase`, only once the day has passed, removes the people and visits and keeps the group). Cohorts made before this have no protection and read as "not set": they keep their records but take no new people until a manager sets it. Audit rows name the event, never the purpose or the viewers.
6. **Smaller deviations.** The time limits are now the `SLA_RULES` table (`accountability/sla-rules.ts`) the plan named, instead of two fields on the category. A learning-log entry can name the report it relates to (`reportId`, chosen from the project's periods). `scripts/review-sheets.mjs` exports and imports reviewer sheets for translations, dataset kits and form kits and records a sign-off per entry (who, when, the exact text read, a correction when the answer is "no"; a text that changes afterwards reads as stale); library indicators are reviewed in the product (Settings, Sector library). The wizard eval harness is `setup:eval` (Phase 36); recording its results needs a real model.
7. **This plan's ledger was out of date.** Corrected in §4 above.
8. **Still not done, because code cannot do it:** native review of the translations (the sheets now make it possible), sector review of the library and kits, a recorded real-model run of the golden and wizard evaluations, a penetration test, SOC 2 / ISO 27001, reference customers.
