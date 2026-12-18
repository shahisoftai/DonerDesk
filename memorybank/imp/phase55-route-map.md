# Phase 55 route map (Version 4.000)

**DonorDesk Version 4.01** · generated 2026-11-14 from `apps/web/src/app/**/page.tsx` · read by `apps/web/tests/unit/route-map.test.mts`

Every page has one row. `KEPT` pages stay at their address (possibly under a new tab or menu); `REDIRECT` pages answer with a
redirect to the target and must never be linked from the app. (Removed 2026-11-15, after a release with no hits: `/my-work`, `/notifications`, `/projects/new/classic`.) A new page needs a row, or the test fails.

| Route | Owner in 4.000 | Status | Target |
|---|---|---|---|
| `/` | Marketing site | KEPT |  |
| `/acceptable-use` | Marketing site | KEPT |  |
| `/checkout` | Marketing site | KEPT |  |
| `/collect/[token]` | Public link / field | KEPT |  |
| `/compare` | Marketing site | KEPT |  |
| `/articles` | Marketing site | KEPT |  |
| `/articles/[slug]` | Marketing site | KEPT |  |
| `/compare/[vendor]` | Marketing site | KEPT |  |
| `/use-cases` | Marketing site | KEPT |  |
| `/use-cases/[slug]` | Marketing site | KEPT |  |
| `/contact-sales` | Marketing site | KEPT |  |
| `/cookies` | Marketing site | KEPT |  |
| `/dpa` | Marketing site | KEPT |  |
| `/embed/canvas/[token]` | Public link / field | KEPT |  |
| `/embed/dashboard/[token]` | Public link / field | KEPT |  |
| `/features` | Marketing site | KEPT |  |
| `/field` | Public link / field | KEPT |  |
| `/forgot-password` | Auth (AuthFrame) | KEPT |  |
| `/invite/accept` | Auth (AuthFrame) | KEPT |  |
| `/login` | Auth (AuthFrame) | KEPT |  |
| `/logout` | Auth (AuthFrame) | KEPT |  |
| `/maps/sources` | Marketing site | KEPT |  |
| `/platform` | Marketing site | KEPT |  |
| `/audit` | Portal | KEPT |  |
| `/compliance` | Portal | KEPT |  |
| `/dashboard` | Portal | KEPT |  |
| `/downloads` | Portal | KEPT |  |
| `/evidence` | Portal | KEPT |  |
| `/help/how-it-works` | Portal | KEPT |  |
| `/inbox` | Portal | KEPT |  |
| `/more` | Portal | KEPT |  |
| `/onboarding` | Get started | KEPT |  |
| `/onboarding/profile` | Get started | KEPT |  |
| `/onboarding/reporting-defaults` | Get started | KEPT |  |
| `/onboarding/storage` | Get started | KEPT |  |
| `/onboarding/team` | Get started | KEPT |  |
| `/portfolio` | Portal | KEPT |  |
| `/portfolio/indicators` | Portal | KEPT |  |
| `/programmes` | Portal | KEPT |  |
| `/projects` | Portal | KEPT |  |
| `/projects/[id]` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/activities` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/activities/[activityId]` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/activities/import` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/activities/new` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/activities/@panel/(.)plan/[itemId]` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/activities/plan/import` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/activities/plan/[itemId]` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/activities/plan` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/activities/plan/new` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/activities/plan/start` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/adaptations` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/ask` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/beneficiaries` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/collect` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/compliance` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/data` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/datasets` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/enter` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/evidence` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/evidence/[evidenceId]` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/evidence/import` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/evidence/new` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/finance` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/forms` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/forms/[formId]` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/forms/[formId]/edit` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/forms/new` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/import` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/indicators/[indicatorId]` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/logframe` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/logframe/history` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/logframe/import` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/logframe/indicators/import` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/logframe/new` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/logframe/new-indicator` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/management-report` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/periods` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/places` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/review` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/report-builder` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/reports` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/reports/closing` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/reports/new` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/reports/[periodId]` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/reports/[periodId]/export` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/reports/[periodId]/indicators` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/reports/[periodId]/inputs` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/settings` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/setup` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/setup/profile` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/team` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/templates` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/templates/new` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/templates/[templateId]` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/templates/[templateId]/mapping` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/new` | Portal | REDIRECT | /projects/new/wizard |
| `/projects/new/document` | Portal | REDIRECT | `/projects/new/wizard` |
| `/projects/new/document/[id]` | Portal | REDIRECT | `/projects/new/wizard` |
| `/projects/new/wizard` | Portal | KEPT |  |
| `/reports` | Portal | KEPT |  |
| `/settings` | Settings side list | KEPT |  |
| `/settings/ai` | Settings side list | KEPT |  |
| `/settings/ai-style` | Settings side list | KEPT |  |
| `/settings/ai-usage` | Settings side list | KEPT |  |
| `/settings/audit` | Settings side list | KEPT |  |
| `/settings/billing` | Settings side list | KEPT |  |
| `/settings/finance` | Settings side list | KEPT |  |
| `/settings/integrations` | Settings side list | KEPT |  |
| `/settings/places` | Settings side list | REDIRECT | /where-we-work/manage |
| `/where-we-work` | Home hub tab (Phase 56) | KEPT |  |
| `/where-we-work/manage` | Where we work (Phase 56) | KEPT |  |
| `/where-we-work/facilities` | Where we work (Phase 67) | KEPT |  |
| `/lists` | Lists (Phase 72) | KEPT |  |
| `/lists/new` | Lists (Phase 72) | KEPT |  |
| `/lists/[listId]` | Lists (Phase 72) | KEPT |  |
| `/lists/[listId]/design` | Lists (Phase 72) | KEPT |  |
| `/list-entries/[entryId]` | Lists (Phase 72) | KEPT |  |
| `/lists/new/from-file` | Lists (Phase 72) | KEPT |  |
| `/lists/[listId]/settings` | Lists (Phase 72) | KEPT |  |
| `/add/[token]` | Public list link (Phase 72) | KEPT |  |
| `/places/[placeId]` | Where we work (Phase 56) | KEPT |  |
| `/settings/requirement-packs` | Settings side list | KEPT |  |
| `/settings/sector-library` | Settings side list | KEPT |  |
| `/settings/profile` | Settings side list (Account) and the account menu | KEPT | Picture, name, job title, phone, language, email mode |
| `/settings/security` | Settings side list | KEPT |  |
| `/settings/setup` | Settings side list | KEPT |  |
| `/settings/setup-packs` | Settings side list | KEPT |  |
| `/team` | Portal | KEPT |  |
| `/visuals` | Visuals (Designs/Templates/Datasets + Tools) | KEPT |  |
| `/visuals/alerts` | Visuals (Designs/Templates/Datasets + Tools) | KEPT |  |
| `/visuals/assets` | Visuals (Designs/Templates/Datasets + Tools) | KEPT |  |
| `/visuals/charts` | Visuals (Designs/Templates/Datasets + Tools) | KEPT |  |
| `/visuals/charts/[projectId]` | Visuals (Designs/Templates/Datasets + Tools) | KEPT |  |
| `/visuals/datasets` | Visuals (Designs/Templates/Datasets + Tools) | KEPT |  |
| `/visuals/datasets/[datasetId]` | Visuals (Designs/Templates/Datasets + Tools) | KEPT |  |
| `/visuals/datasets/new` | Visuals (Designs/Templates/Datasets + Tools) | KEPT |  |
| `/visuals/[id]` | Visuals (Designs/Templates/Datasets + Tools) | KEPT |  |
| `/visuals/maps` | Visuals (Designs/Templates/Datasets + Tools) | KEPT |  |
| `/visuals/maps/[projectId]` | Visuals (Designs/Templates/Datasets + Tools) | KEPT |  |
| `/visuals/new` | Visuals (Designs/Templates/Datasets + Tools) | KEPT |  |
| `/visuals/templates` | Visuals (Designs/Templates/Datasets + Tools) | KEPT |  |
| `/visuals/templates/sector/[id]` | Visuals (Designs/Templates/Datasets + Tools) | KEPT |  |
| `/visuals/tv` | Visuals (Designs/Templates/Datasets + Tools) | KEPT |  |
| `/waiting` | Portal | KEPT |  |
| `/pricing` | Marketing site | KEPT |  |
| `/privacy` | Marketing site | KEPT |  |
| `/refunds` | Marketing site | KEPT |  |
| `/reset-password/[token]` | Auth (AuthFrame) | KEPT |  |
| `/security` | Marketing site | KEPT |  |
| `/trust` | Marketing site | KEPT |  |
| `/security/disclosure` | Marketing site | KEPT |  |
| `/shared/canvas/[token]` | Public link / field | KEPT |  |
| `/shared/dashboard/[token]` | Public link / field | KEPT |  |
| `/shared/infographic/[token]` | Public link / field | KEPT |  |
| `/signup` | Auth (AuthFrame) | KEPT |  |
| `/solutions` | Marketing site | KEPT |  |
| `/solutions/[sector]` | Marketing site | KEPT |  |
| `/subprocessors` | Marketing site | KEPT |  |
| `/support` | Marketing site | KEPT |  |
| `/support/videos` | Marketing site | KEPT |  |
| `/support/account-billing` | Marketing site | KEPT |  |
| `/support/account-billing/[article]` | Marketing site | KEPT |  |
| `/support/advanced-features` | Marketing site | KEPT |  |
| `/support/advanced-features/[article]` | Marketing site | KEPT |  |
| `/support/[article]` | Marketing site | KEPT |  |
| `/support/getting-started` | Marketing site | KEPT |  |
| `/support/getting-started/[article]` | Marketing site | KEPT |  |
| `/support/how-to` | Marketing site | KEPT |  |
| `/support/how-to/[article]` | Marketing site | KEPT |  |
| `/support/report-writing-skills` | Marketing site | KEPT |  |
| `/support/report-writing-skills/[article]` | Marketing site | KEPT |  |
| `/support/security-privacy` | Marketing site | KEPT |  |
| `/support/security-privacy/[article]` | Marketing site | KEPT |  |
| `/support/troubleshooting` | Marketing site | KEPT |  |
| `/support/troubleshooting/[article]` | Marketing site | KEPT |  |
| `/terms` | Marketing site | KEPT |  |
| `/thanks` | Marketing site | KEPT |  |
| `/welcome` | Marketing site | KEPT | Sign-up relay: sends the sign-up event if analytics was accepted, then forwards to onboarding or checkout |
| `/tour` | Marketing site | KEPT |  |
| `/` | Marketing site | KEPT |  |
| `/projects/[id]/feedback` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/cohorts` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/quality` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/evaluations` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/qualitative` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/statistics` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/projects/[id]/standards` | Project stages (`PROJECT_STAGES`) | KEPT |  |
| `/feedback/[token]` | Public feedback page (Phase 70.1) | KEPT |  |
| `/feedback/check` | Public feedback follow-up (Phase 70.1) | KEPT |  |
