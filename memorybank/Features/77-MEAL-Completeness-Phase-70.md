# Phase 70 — MEAL completeness

**DonorDesk Version 4.01** · built 2026-12-06/07 on branch `0026-simpler-project` · plan `memorybank/imp/phase70-meal-completeness.md`

The audit of 2026-12-06 found the monitoring and reporting engine strong and the **A** of MEAL (accountability), evaluation and learning, statistics, qualitative analysis, data-quality assessment and follow-up of people missing. This phase adds them as bounded contexts with one shared, narrow storage.

## What a person can do now
| Screen (project) | Where | Who | What |
|---|---|---|---|
| Feedback | Collect › Feedback | everyone who logs; handlers work cases | Record feedback and complaints; one "next step" per case; time limits by topic; trends with small sensitive numbers hidden; a public page per link with no account; an anonymous follow-up code; sensitive topics readable only by named people |
| Evaluations and learning | Review › Evaluations | read: results.view; change: meal.manage | Plan an evaluation, terms-of-reference checklist, recommendations with the organisation's answer (a reason is needed unless accepted in full), learning log |
| Data quality | Review › Data quality | read: results.view; change: meal.manage | Repeatable sample, recount and source-document checks, score per site (only what was checked), actions, change since last time |
| Interviews | Review › More › Interviews | meal.manage | Codebook, text with consent, select-and-code, suggested passages with their reason, themes with exact quotes |
| Sample sizes | Review › More › Sample sizes | project.view | Calculator: sample size, interval, did-it-change, each with its method |
| Groups followed | Collect › More › Groups followed | cohort.record | Cohorts by code, rounds with windows, "not seen" (never "lost"), fair retention, before/after change |
| Standards and exports | Report › More › Standards and exports | read: results.view | Map indicators to SDG / Core Humanitarian Standard / a starter DAC sector list; reference sheet CSV; IATI results file; cost per result |

## Rules that hold everywhere (tested)
- A missing value is never 0: a share with nobody asked, a score with nothing checked, a median with nobody acknowledged, a baseline year not recorded.
- Every figure names its method; a small sample says it is a rough guide (`illustrative`).
- A case that is sensitive (abuse, fraud, conduct) does not exist for anyone not named for it, is never placed on a place, and its counts are hidden below 3.
- An anonymous sender is known only by a code whose hash is kept; the public status shows a headline and, for ordinary cases only, the recorded outcome.
- Qualitative quotes are cut from the stored source text by the server, never typed by the browser; text needs stated consent.
- A person followed over time is a code, never a name; consent is required to enrol.

## Added after the first release (2026-12-07, deployed)
- **Model suggestions for interview coding** (opt-in, the same gate as Ask): every suggestion must quote the stored text word for word or it is dropped; a person accepts or dismisses each; one small real-model run only, not an evaluation.
- **Reminders and notices**: an hourly run reminds the person a case was given to (or everyone who may handle it) once per step; a case given to someone tells them; a sensitive case never names its topic in a notice.
- **OData v4** (`/api/v1/odata`: Projects, Indicators, IndicatorValues; Lists, ListEntries, ListAnswers from Phase 72) for Power BI and Excel, with the API key as a Basic password; unsupported query options are refused by name.
- **Error bars** on cohort retention and the average change; **cohorts are personal data** (lawful basis, purpose, retention day, named viewers) with erasure when due; a case can be set aside with a reason; a keyword is a whole word.

## Not built (say so before anyone claims it)
- No SMS or hotline integration; the sender's contact details are not stored at all (a reply reaches only anonymous senders through the code and others through the team's own channel).
- Cost per result is the whole project's approved spending over the result (stated on the screen); an activity-level split exists in the domain (`allocateExpense`) but no handler uses it.
- Per-widget filters were added in the Visual Studio (a block's own filter); partner-built dashboards stay closed to outside partners by decision.
- The new screens are in the typed catalogue in English only for most labels; native review of every translation, library entries, kits and assumptions is still owed (`scripts/i18n-review-sheet.mjs`, `scripts/review-sheets.mjs`). The golden-question run for Ask needs a real model: `scripts/evals/ask-golden.mjs`.
- Kept checks: `apps/web/tests/live/meal-modules.mjs` and `pnpm --filter @donordesk/web test:meal`.
- No SOC 2 / ISO 27001, no penetration test, point-in-time recovery prepared but not enabled (`memorybank/docs/security-evidence.md`, `runbooks/pitr.md`).

## Deploy (DONE 2026-12-07, `releaseId=20261207055202`)
See the plan ledger for the order used and what was checked live. Original steps:
Migration `20261207090000_meal_records` (additive, before the code); RLS for `MealRecord` (check `relrowsecurity`); `/ready` requires `MealRecord.docJson`; nginx: updated `donordesk-api-limit.conf` and `…conf_apiv1` (feedback limits), reload; `SCOPE=both`; no env.
