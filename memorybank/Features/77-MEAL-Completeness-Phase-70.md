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

## Not built (say so before anyone claims it)
- No model-written suggestions for coding (only whole-word keyword suggestions, which can be dismissed with "Not this one"); `groundQuote` is ready to check a model's quote against the source when that is added.
- No notifications or reminders when a case is assigned or past its time limit; no SMS or hotline integration; the sender's contact details are not stored at all (a reply reaches only anonymous senders through the code and others through the team's own channel).
- Cost per result is the whole project's approved spending over the result (stated on the screen); an activity-level split exists in the domain (`allocateExpense`) but no handler uses it.
- No OData / Power BI connector; error bars on charts (the intervals now exist), per-widget filters and partner-built dashboards are still open.
- The new screens are English only (labels in the typed catalogue are not extended). They were used end to end in a signed-in browser on 2026-12-07 (see the plan, section 5), but there is no kept Chromium harness for them yet, and the kept script `apps/web/tests/live/meal-modules.mjs` covers them (see AGENTS.md).
- Library entries, kits, assumptions and every translation still need people to review them; `scripts/i18n-review-sheet.mjs` produces the sheet. The golden-question run for Ask needs a real model: `scripts/evals/ask-golden.mjs`.
- No SOC 2 / ISO 27001, no penetration test, point-in-time recovery prepared but not enabled (`memorybank/docs/security-evidence.md`, `runbooks/pitr.md`).

## Deploy (DONE 2026-12-07, `releaseId=20261207055202`)
See the plan ledger for the order used and what was checked live. Original steps:
Migration `20261207090000_meal_records` (additive, before the code); RLS for `MealRecord` (check `relrowsecurity`); `/ready` requires `MealRecord.docJson`; nginx: updated `donordesk-api-limit.conf` and `…conf_apiv1` (feedback limits), reload; `SCOPE=both`; no env.
