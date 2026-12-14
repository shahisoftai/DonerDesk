# DonorDesk MemoryBank Index

**DonorDesk Version 4.01**

**Last updated:** 2026-11-15

Quick reference guide to all memorybank documents. Use `Ctrl+F` / `Cmd+F` to search within files.

---

## Quick Navigation

| Need | Go to |
|------|-------|
| **What is DonorDesk?** | [`base/DonorDesk — Initial Concept Document.md`](base/DonorDesk%20—%20Initial%20Concept%20Document.md) |
| **Why build it? (Executive pitch)** | [`base/DonorDesk — One-Page Concept Note for Approval.md`](base/DonorDesk%20—%20One-Page%20Concept%20Note%20for%20Approval.md) |
| **Full engineering blueprint** | [`imp/DonorDesk — Phased Implementation Plan.md`](imp/DonorDesk%20—%20Phased%20Implementation%20Plan.md) |
| **Professional donor-reporting hardening plan** | [`imp/PROFESSIONAL-REPORTING-IMPLEMENTATION-PLAN.md`](imp/PROFESSIONAL-REPORTING-IMPLEMENTATION-PLAN.md) (status IMPLEMENTED) and [`imp/REPORTING-OWNERSHIP-MAP.md`](imp/REPORTING-OWNERSHIP-MAP.md) |
| **AI Reporter (multi-step report writing, v1)** | [`imp/AI-REPORTER-IMPLEMENTATION-PLAN.md`](imp/AI-REPORTER-IMPLEMENTATION-PLAN.md) (status IMPLEMENTED 2026-08-28) — original multi-step draft/critique/refine, pgvector, prior-period intelligence. **The draft/critique/refine pipeline was collapsed to a single self-reviewing draft call on 2026-09-18** — see the latency-rework row below. |
| **AI Reporter 2 (typed artifacts + validators + per-section fallback)** | [`imp/AI-REPORTER-2-IMPLEMENTATION-PLAN.md`](imp/AI-REPORTER-2-IMPLEMENTATION-PLAN.md) (status IMPLEMENTED 2026-08-29) and [`imp/AI-REPORTER-2-RESULTS.md`](imp/AI-REPORTER-2-RESULTS.md) (post-deploy retrospective) and [`imp/AI-REPORTER-2-POSTDEPLOY-RUNBOOK.md`](imp/AI-REPORTER-2-POSTDEPLOY-RUNBOOK.md) (operator runbook for flag flip) |
| **Product recovery (writer↔verifier↔human boundary)** | [`imp/RECOVERY-PLAN-IMPLEMENTATION.md`](imp/RECOVERY-PLAN-IMPLEMENTATION.md) (status IMPLEMENTED + DEPLOYED 2026-08-30, release `20260829160000`) — parser fixes, writer prompt alignment, tolerant verifier, idempotent checklist projection, workspace claim resolution, draft lifecycle (supersede/versions/cancel), evidence-period tagging, readiness evidence fix |
| **Report-Quality root cause + UX reorganisation (Increments 1–5) + deploy hardening + SaaS→Contabo runtime provisioning** | [`Fixes.md`](Fixes.md) §"Report-Quality root cause + … AI runtime provisioning (2026-08-31 / 2026-09-01)" and [`imp/RUNTIME-PROVISIONING.md`](imp/RUNTIME-PROVISIONING.md) — eligibility/role fixes drop Smart Review noise 109→43; Reporting Period Workspace frozen; structured `Tell the Story`; flexible Excel/CSV + field-report inputs; deploy script hardened (root cause `SSH` missing host, canary preflight, scp-based transfers, API ready-poll); `RuntimeProvisioner` makes sa.donordesk → donordesk env propagation automatic; MiniMax Test-connection `/v1` double-prefix fix. Releases `20260831154253` + `20260901140002`. |
| **Report-quality v4 + Claude/Gemini providers + per-tenant provider selection + tenant-own-provider credit exemption (2026-09-26, DEPLOYED `20260926153744`)** | [`Fixes.md`](Fixes.md) §"Report-quality v4", §"SuperAdmin LLM providers", §"Tenant's own AI provider consumes no DonorDesk AI credits"; [`Features/11-AI-Report-Draft-Generator.md`](Features/11-AI-Report-Draft-Generator.md); [`SUPERADMIN-PORTAL.md`](SUPERADMIN-PORTAL.md) §6; [`CONTABO-DEPLOY.md`](CONTABO-DEPLOY.md) (last deploy). Covers: writer contract v4, number grounding, deterministic tables/charts/deltas, executive summary drafted last, section-relevant retrieval, donor-voice metric, Claude (SDK) + Gemini, one active LLM per scope, resolution per generation. |
| **EERP Q2 end-to-end report run — cumulative-aware verifier, date/count classifier, restricted evidence withheld, indicator semantics API+UI, manual evidence-link UI, DeepSeek truncation (MAX_TOKENS 16384 + JSON salvage) (2026-09-26, DEPLOYED `20260926164318`/`171958`/`174726`)** | [`Fixes.md`](Fixes.md) §"EERP-2026 Q2 end-to-end report run"; [`Features/06-Logframe-And-Indicator-Manager.md`](Features/06-Logframe-And-Indicator-Manager.md) (semantics); [`Features/07-Evidence-Library.md`](Features/07-Evidence-Library.md) (link manager); [`Features/11-AI-Report-Draft-Generator.md`](Features/11-AI-Report-Draft-Generator.md); [`Features/20-report-gen.md`](Features/20-report-gen.md) §22; [`contabo-ops.md`](contabo-ops.md); [`pending.md`](pending.md) §"EERP Q2 run — follow-ups" |
| **Project Setup & Logframe/Indicator Manager UX (2026-09-27)** | [`imp/Phase20_setup_logframe.md`](imp/Phase20_setup_logframe.md) — wizard draft persistence + resume, readiness score breakdown UX, logframe drag-and-drop reorder/re-parent (`sortOrder`, `PUT /v1/logframe-items/:id/position`), indicator baseline/target progress + per-update disaggregation, indicator update history read model (`GET /v1/indicators/:id/updates`), verification pipeline + request-correction/reject routes, and a logframe-item/parent picker for the create forms. One item (A1, project templates) is blocked — see the doc. |
| **Report Editor v2 — document-first report workspace (P0–P6 code complete 2026-09-27, behind `REPORT_EDITOR_V2`; P7 rollout next)** | [`imp/REPORT-EDITOR-V2-IMPLEMENTATION-PLAN.md`](imp/REPORT-EDITOR-V2-IMPLEMENTATION-PLAN.md) — replaces the crowded `/reports/[periodId]` workspace with one continuous document, outline, per-section inspector, single workflow-driven primary action and inline flagged statements. Includes full rich-text editing (TipTap over the export-renderable markdown subset) and single-section regenerate (not previously implemented). Audit findings F1–F16, UX additions U1–U31, phases P0–P7 (~24–32 dev-days), additive backend changes B1–B10. |
| **Phase 28 — programme management: work plan, timeline, My week, requests, My Work, reminders, delivery health, files, risks, comments, reports that read the plan (Batches 28.0–28.9 DEPLOYED 2026-10-18, release `20261018172624`; branch `0013-programme-management`)** | [`imp/phase28-new-management.md`](imp/phase28-new-management.md) (plan, decisions, §14–§15 as built), [`Features/23-Work-Plan.md`](Features/23-Work-Plan.md), [`Features/24-Programme-Management.md`](Features/24-Programme-Management.md), runbook [`docs/runbooks/reminders.md`](docs/runbooks/reminders.md) and the run on production, [`demo/verification-demo-9.md`](demo/verification-demo-9.md). Planned vs completed activities, derived delivery state, role-specific surfaces, one assignment queue, writer contract v6; website copy says "Set it up" until the support articles are published (`docs/support/_unpublished-phase28/`). AGENTS.md has the invariants. |
| **Phase 55 — the new UX, Version 4.000: Cobalt and Teal brand, one button/link/panel system, page anatomy, Inbox, project tabs, command palette, grouped Settings, report stage bar, team deactivate/delete (deployed 2026-11-14 to 2026-11-15, last release `20261115090000`; branch `0024-new-ux`)** | [`imp/phase55-new-ux.md`](imp/phase55-new-ux.md) (plan F1–F92, decisions, status), [`Features/66-New-UX-Version-4.md`](Features/66-New-UX-Version-4.md), [`imp/phase55-route-map.md`](imp/phase55-route-map.md), [`docs/support/ux-4000-map.md`](docs/support/ux-4000-map.md) (navigation map for support text), baseline screenshots [`imp/phase55-baseline/`](imp/phase55-baseline/) |
| **Phase 47 — chart style options, 40 themes and 11 new chart types in the Chart Studio (deployed 2026-11-09, last release `20261109125815`, verified signed in on production; branch `0018-optimisation`)** | [`imp/phase47-chart-editing.md`](imp/phase47-chart-editing.md) (audit, plan, as-built record, what was not built and why), [`Features/53-Chart-Studio.md`](Features/53-Chart-Studio.md) (last section), public article `apps/web/content/support/how-to/how-to-use-the-chart-studio.md`. No migration. One option table drives validator, panel and tests; a chart added from the Studio now also reaches a converted dashboard canvas. AGENTS.md has the invariants. |
| **Phase 46 — the sector library: 30 sectors, about 280 indicators, wizard and Logframe pickers, reference standards, organisation review, generated dashboards and canvases (deployed 2026-11-08, `20261108093248` plus the fixes release; branch `0018-optimisation`)** | [`imp/phase46-sector-library.md`](imp/phase46-sector-library.md) (plan, decisions, owed review), [`Features/61-Sector-Library.md`](Features/61-Sector-Library.md), `../sphere.md`, public article `apps/web/content/support/basic-information-sector-library.md`. Migration `20261111090000_sector_library`. Placement never guesses, frequencies are one table, the starting answers retry, a taken project code gets a plain sentence. AGENTS.md has the invariants. |
| **Phase 44 — Record: one data-entry flow for phone and desktop (deployed 2026-11-06, `20261106145458`; branch `0018-optimisation`)** | [`imp/phase44-data-entry.md`](imp/phase44-data-entry.md) (plan, 25 mocks, decisions, §13 status) and [`Features/60-Record-One-Data-Entry-Flow.md`](Features/60-Record-One-Data-Entry-Flow.md). No migration. AGENTS.md has the invariants. |
| **Phase 36 — easier data entry: Enter data, simple review, forms from indicators, inline entry, Bring in data (built and deployed 2026-10-30, `releaseId=20261030110007`; not yet tried in a signed-in browser)** | [`imp/phase36-easy-data-entry.md`](imp/phase36-easy-data-entry.md) (decisions, exact review rules, deploy steps, usability test protocol) and [`Features/59-Quick-Entry-And-Simple-Review.md`](Features/59-Quick-Entry-And-Simple-Review.md). Migration `20261101090000_simple_review` (additive, applied before the code). Prompted by comparing with DevResults and ActivityInfo. AGENTS.md has the invariants. |
| **Phase 37 (AI setup wizard v2) — document kinds, document map and section router, exact Gantt/budget/matrix/indicator readers, voted results structure, links under results, budget reconciliation, fact readings, review tools (built, deployed and run on the real model 2026-11-01, final release `20261101195215`)** | [`imp/phase37-setup-wizard-v2.md`](imp/phase37-setup-wizard-v2.md) (status §8, evaluation §9, open items §10, invariants §11), feature spec [`Features/25-AI-Project-Setup.md`](Features/25-AI-Project-Setup.md). |
| **Phase 36 (AI project setup wizard) — upload up to five project documents, review a proposal slide by slide, create the project (built and deployed 2026-10-31; plan §0a in the file; a native review of FR/ES/AR is owed; the real-model run is in Phase 37)** | [`imp/phase36-ai-project-setup-wizard.md`](imp/phase36-ai-project-setup-wizard.md), feature spec [`Features/25-AI-Project-Setup.md`](Features/25-AI-Project-Setup.md), runbook [`docs/runbooks/project-setup-assist.md`](docs/runbooks/project-setup-assist.md). Note: two different phases are numbered 36 (this one and "easier data entry"); each file names its own. |
| **Phase 29 — AI enhancement programme (proposed, not started)** | [`imp/phase29-ai-enhancement.md`](imp/phase29-ai-enhancement.md) — five batches from the 2026-10-23 codebase + competitor audit: 29.1 evidence & suggestion intelligence (real LLM tagging, AI link suggestions, pgvector semantic search for humans, activity polisher, indicator-direction suggestion, lessons-learned miner), 29.2 Ask DonorDesk (cited permission-aware Q&A assistant + read-only MCP server), 29.3 field & M&E intelligence (register OCR → indicator grid, anomaly explainer, offline voice loop, duplicate/stale detection), 29.4 reporting lifecycle AI (donor Q&A auto-answer, compliance drafting, template review copilot, period diff, translation + RTL export fix), 29.5 trust surface. 70–92 dev-days; every batch independently shippable, flagged off until its eval + live check pass; SOLID enforced by structure and tests (§2). |
| **LLM provider wiring + runtime provisioning (post-deploy)** | [`imp/LLM-PROVIDER-WIRING.md`](imp/LLM-PROVIDER-WIRING.md) §18–19 (runtime provisioning + MiniMax fix) |
| **Frontend portal blueprint** | [`imp/frontend-imp-plan.md`](imp/frontend-imp-plan.md) |
| **Frontend portal status** | [`imp/FRONTEND-UX-INTEGRATION-AUDIT.md`](imp/FRONTEND-UX-INTEGRATION-AUDIT.md) (latest audit) and [`imp/PHASE7-FRONTEND-REPORT.md`](imp/PHASE7-FRONTEND-REPORT.md) |
| **AI report-generation audit + fixes (provider auth, docxtpl donor-template rendering, entailment/backoff)** | [`Fixes.md`](Fixes.md) §"AI Reporter completely non-functional on production" and §"Systematic fix of the 8 AI-report-generation audit findings" (2026-09-17/18) — live outage root-caused and fixed (corrupted token, duplicate env keys, missing timeout, missing trailing newline in env files); full donor-template docxtpl rendering feature built end-to-end (previously data-model-only); shared lexical scorer + entailment bug fix; LLM 429 backoff + total-budget enforcement. |
| **AI Reporter latency rework (single-call pipeline + parallel sections)** | [`Fixes.md`](Fixes.md) §"AI Reporter latency rework — single-call pipeline + parallel sections (2026-09-18)" and [`Features/20-report-gen.md`](Features/20-report-gen.md) §21 — closes out the sequential-generation performance rework deferred by the audit above; collapses draft→critique→refine to one LLM call/section, adds real (thread-cancelled) per-section timeouts, drafts sections with bounded concurrency (default 3) instead of one at a time, and raises the UI's poll-window safety ceiling accordingly. Not yet verified against a live provider or in the browser. |
| **Report types & scope — Activity / Situation / Custom reports name what they cover (2026-10-03)** | [`Features/10-Reporting-Period-Manager.md`](Features/10-Reporting-Period-Manager.md) §"Report types & scope"; [`Features/12-Missing-Evidence-And-Compliance-Checklist.md`](Features/12-Missing-Evidence-And-Compliance-Checklist.md); [`Features/11-AI-Report-Draft-Generator.md`](Features/11-AI-Report-Draft-Generator.md); [`CONTABO-DEPLOY.md`](CONTABO-DEPLOY.md) (last deploy). `ReportingPeriod.scopeJson`, Semi-annual type, scoped writer prompts, per-type checklists; second pass: built-in per-type blueprints (donor template optional), situation series, date-aware grounding, floating AI popup — see §"Production verification & fixes" and [`Fixes.md`](Fixes.md); follow-ups: donor attribution once per report, scoped/corrected report-inputs panel, blueprint titles in fr/ar/ur/ps (§"Follow-ups done"). |
| **Verification demos (live, end to end)** | [`demo/verification-demo-1.md`](demo/verification-demo-1.md) (template manager, WASH PDF), [`demo/verification-demo-9.md`](demo/verification-demo-9.md) (Phase 28 on production: CMAM Nepal, 8 months, four roles), [`demo/verification-demo-2.md`](demo/verification-demo-2.md) (EU nutrition DOCX), [`demo/verification-demo-3.md`](demo/verification-demo-3.md) (completed 6-month Education project, one AI final report; disaggregation, attendance, record-grounded claim verification, roll-up report fixes, 2026-10-05), [`demo/verification-demo-11.md`](demo/verification-demo-11.md) (6-month EU-funded MNCH in South Ethiopia, 2026-10-21: scenario + full UI setup run — 24 logframe items, 15 indicators, two EU ECHO DOCX templates extracted and approved, 47 planned activities, 6 reporting periods) |
| **Production issues & fixes** | [`Fixes.md`](Fixes.md) |
| **Comprehensive product & codebase gap audit (2026-10-20)** | [`imp/product-gap-audit-2026-10-20.md`](imp/product-gap-audit-2026-10-20.md) — the 141-item gap register audited against the code, the live public site and the production record. 141-item verification matrix with file:line evidence, 9 critical and 21 high confirmed gaps, a live-website claim-vs-code audit, and a P0–P3 remediation order. **§10 records the implementation that followed** — 8 of the 9 criticals are now closed: deny-by-default authorisation, evidence confidentiality at read time, the PII firewall on the production AI path, 8 more RLS-protected tables, the three orphaned suites in the CI gate, the worker lint, the second-approver rule on the seal path, CI building from the checked-in migrations, a scheduled and restore-tested backup, and a public site that says what the code does. **Do not treat `pending.md` as current state** — six of its claims are stale. |
| **What still needs doing** | [`pending.md`](pending.md) |
| **Contabo host operations** | [`contabo-ops.md`](contabo-ops.md) (live-host inventory, ports, services, db, ops rules) |
| **Deploy to Contabo** | [`CONTABO-DEPLOY.md`](CONTABO-DEPLOY.md) (single fastest procedure: one-liner, preflight, gate, scope control, rollback, token sync, pitfalls) |
| **SuperAdmin portal** | [`SUPERADMIN-PORTAL.md`](SUPERADMIN-PORTAL.md) |
| **Kestra plugins** | [`imp/KESTRA-PLUGINS.md`](imp/KESTRA-PLUGINS.md) |

---

## By Category

### 📋 Concepts & Vision
| File | Purpose |
|------|---------|
| [`base/DonorDesk — Initial Concept Document.md`](base/DonorDesk%20—%20Initial%20Concept%20Document.md) | Full product concept, problem statement, MVP scope, user roles, business model, roadmap (902 lines) |
| [`base/DonorDesk — One-Page Concept Note for Approval.md`](base/DonorDesk%20—%20One-Page%20Concept%20Note%20for%20Approval.md) | Executive summary for approval (190 lines) |
| [`base/MVP-features.md`](base/MVP-features.md) | MVP feature list |
| [`imp/MVP-features.md`](imp/MVP-features.md) | Implementation-phase MVP features |

### 🏗️ Architecture & Engineering
| File | Purpose |
|------|---------|
| [`imp/DonorDesk — Phased Implementation Plan.md`](imp/DonorDesk%20—%20Phased%20Implementation%20Plan.md) | **Main engineering blueprint** — 6-phase plan, SOLID, DDD, hexagonal, multi-tenancy (649 lines) |
| [`imp/frontend-imp-plan.md`](imp/frontend-imp-plan.md) | **Frontend portal blueprint** — layers, SOLID, design-system workstreams, feature phases 0–7 (1399 lines) |
| [`imp/frontend-implementation.md`](imp/frontend-implementation.md) | Frontend source product specification |
| [`imp/FRONTEND-UX-INTEGRATION-AUDIT.md`](imp/FRONTEND-UX-INTEGRATION-AUDIT.md) | Post-Phase-7 route, shell, and UI/UX integration audit/fix report |
| [`imp/product-gap-audit-2026-10-20.md`](imp/product-gap-audit-2026-10-20.md) | Comprehensive product & codebase gap audit (2026-10-20): 127-item verification matrix, severity-ranked gap register, live-website claim-vs-code audit, P0–P3 remediation order |
| [`docs/architecture/decisions/0001-multi-tenancy.md`](docs/architecture/decisions/0001-multi-tenancy.md) | ADR: shared-schema + Postgres RLS |
| [`docs/architecture/decisions/0002-llm-strategy.md`](docs/architecture/decisions/0002-llm-strategy.md) | ADR: LLM provider abstraction via strategy pattern |
| [`docs/architecture/decisions/0003-fastify-over-nestjs.md`](docs/architecture/decisions/0003-fastify-over-nestjs.md) | ADR: Fastify over NestJS for Phase 1 |
| [`docs/architecture/decisions/0004-async-job-orchestration.md`](docs/architecture/decisions/0004-async-job-orchestration.md) | ADR: async job ownership (memory/BullMQ/Kestra via `JOB_QUEUE`) |
 | [`imp/KESTRA-IMPLEMENTATION-PLAN.md`](imp/KESTRA-IMPLEMENTATION-PLAN.md) | Kestra orchestration implementation plan (Phases A–F) |
| [`imp/AI-REPORTER-IMPLEMENTATION-PLAN.md`](imp/AI-REPORTER-IMPLEMENTATION-PLAN.md) | AI Reporter v1: multi-step (draft→critique→refine) report writing behind `IReportDraftGenerator`, pgvector semantic retrieval, prior-period intelligence — **status: IMPLEMENTED (2026-08-28)**, superseded by v2 below |
| [`imp/AI-REPORTER-2-IMPLEMENTATION-PLAN.md`](imp/AI-REPORTER-2-IMPLEMENTATION-PLAN.md) | AI Reporter v2: typed artifacts (tables, charts, lists, Q&A, deltas), per-section timeout + per-section fallback, deterministic artifact validators, 25-case eval corpus, additive persistence (`ReportArtifact` + `ReportArtifactRow`) — **status: IMPLEMENTED (2026-08-29)**, feature-flagged `AI_REPORTER_ENABLED=1` (off by default) |
| [`imp/AI-REPORTER-2-RESULTS.md`](imp/AI-REPORTER-2-RESULTS.md) | AI Reporter v2 post-deploy retrospective: deploy timeline, gate results, lessons learned, ADR-style notes on the api-tar tree-layout fix and the per-section fallback semantics |
| [`imp/AI-REPORTER-2-POSTDEPLOY-RUNBOOK.md`](imp/AI-REPORTER-2-POSTDEPLOY-RUNBOOK.md) | Operator runbook for AI Reporter v2: how to flip `AI_REPORTER_ENABLED` for a preview tenant, canary rollout, validation, monitoring, rollback |
| [`imp/PROFESSIONAL-REPORTING-IMPLEMENTATION-PLAN.md`](imp/PROFESSIONAL-REPORTING-IMPLEMENTATION-PLAN.md) | Phased plan for revision-safe assurance, award-specific requirements, donor-native rendering, and validated submission snapshots — **status: IMPLEMENTED (2026-08-19)** |
| [`imp/REPORTING-OWNERSHIP-MAP.md`](imp/REPORTING-OWNERSHIP-MAP.md) | Professional-reporting component ownership map (no-duplication review) |
| [`docs/architecture/decisions/0005-report-revisions.md`](docs/architecture/decisions/0005-report-revisions.md) | ADR: report revisions and revision-bound assurance |
| [`docs/architecture/decisions/0006-requirement-precedence.md`](docs/architecture/decisions/0006-requirement-precedence.md) | ADR: reporting requirement precedence |
| [`docs/architecture/decisions/0007-verification-composition.md`](docs/architecture/decisions/0007-verification-composition.md) | ADR: verification composition and structured reason codes |
| [`docs/architecture/decisions/0008-submission-snapshots.md`](docs/architecture/decisions/0008-submission-snapshots.md) | ADR: immutable submission snapshots |
| [`docs/architecture/decisions/0009-donor-native-rendering.md`](docs/architecture/decisions/0009-donor-native-rendering.md) | ADR: donor-native rendering behind the export builder |
| [`imp/KESTRA-PLUGINS.md`](imp/KESTRA-PLUGINS.md) | **Free Kestra plugins** (Tika, Redis, JDBC-Postgres, GDrive, SFTP) — implementation + gating |
| [`gdrive.md`](gdrive.md) | **Google Drive primary storage (link-first) + R2 optional tier** — status, architecture, implementation (Phases A–E), **+ login-page Google Sign-In (§9)**, **+ organisation folder tree / Set up folders (§11)** |
| [`docs/security/threat-model.md`](docs/security/threat-model.md) | Security threat model |
| [`docs/api/openapi-3.1.json`](docs/api/openapi-3.1.json) | OpenAPI spec |

### 🚀 Implementation Phases
| Phase | Status | Completion Report | Audit |
|-------|--------|-------------------|-------|
| Phase 0 — Foundation | ✅ Complete | [`imp/PHASE0-COMPLETION-REPORT.md`](imp/PHASE0-COMPLETION-REPORT.md) | [`imp/PHASE0-AUDIT.md`](imp/PHASE0-AUDIT.md) |
| Phase 1 — MVP Core | ✅ Complete | [`imp/PHASE1-COMPLETION.md`](imp/PHASE1-COMPLETION.md) | [`imp/PHASE1-AUDIT.md`](imp/PHASE1-AUDIT.md) |
| Phase 2 — Trust & Scale | ✅ Complete | [`imp/PHASE2-COMPLETION.md`](imp/PHASE2-COMPLETION.md) | [`imp/PHASE2-AUDIT.md`](imp/PHASE2-AUDIT.md) |
| Phase 3 — AI-Native | ✅ Complete | [`imp/PHASE3-COMPLETION.md`](imp/PHASE3-COMPLETION.md) | [`imp/PHASE3-AUDIT.md`](imp/PHASE3-AUDIT.md) |
| Phase 4 — Integrations | ✅ Complete | [`imp/PHASE4-COMPLETION.md`](imp/PHASE4-COMPLETION.md) | [`imp/PHASE4-AUDIT.md`](imp/PHASE4-AUDIT.md) |
| Phase 5 — Enterprise | ✅ Complete | [`imp/PHASE5-COMPLETION.md`](imp/PHASE5-COMPLETION.md) | [`imp/PHASE5-AUDIT.md`](imp/PHASE5-AUDIT.md) |

### 🎨 Frontend Portal (per [`imp/frontend-imp-plan.md`](imp/frontend-imp-plan.md))
| Phase | Scope | Status | Report |
|-------|-------|--------|--------|
| Phase 0 | Baseline & safety (httpOnly, gateway, errors, capability) | ✅ Delivered | [`imp/PHASE0-REPORT.md`](imp/PHASE0-REPORT.md) |
| Phase 1 | Design system + shell (DS, SHELL) | ✅ Delivered | [`imp/PHASE1-REPORT.md`](imp/PHASE1-REPORT.md) |
| Phase 2 | Auth, onboarding, project setup (AUTH, PROJ-01, TPL, LOG) | ✅ Delivered | [`imp/PHASE2-FRONTEND-REPORT.md`](imp/PHASE2-FRONTEND-REPORT.md) |
| Phase 3 | Home, My Work, portfolios (DASH, NTF-01, PROJ-02/03) | ✅ Delivered | [`imp/PHASE3-FRONTEND-REPORT.md`](imp/PHASE3-FRONTEND-REPORT.md) |
| Phase 4 | Field activity & evidence (ACT, EVD) | ⚠️ In code; no dedicated report | — |
| Phase 5 | Reporting & compliance (REP, CMP, jobs) | ✅ Delivered | [`imp/PHASE5-FRONTEND-REPORT.md`](imp/PHASE5-FRONTEND-REPORT.md) |
| Phase 6 | Review, approval, export (REV, EXP) | ✅ Delivered | [`imp/PHASE6-FRONTEND-REPORT.md`](imp/PHASE6-FRONTEND-REPORT.md) |
| Phase 7 | Admin, search, hardening (ADM) | ✅ Delivered | [`imp/PHASE7-FRONTEND-REPORT.md`](imp/PHASE7-FRONTEND-REPORT.md) |

> **Deployment status (2026-08-29):** Latest release `20260828200000` (commit
  > `a2ffc29`, **AI Reporter v2**) is live on `donordesk.online`. All five services
  > (API `4001`, web `3002`, workers `8092`, Kestra `8093`/`8094`, SuperAdmin `3012`)
  > are **enabled and active**. **AI Reporter v2 (2026-08-29):** the 622-LOC
  > `apps/workers/app/ai_reporter.py` was split into a 12-module SRP package
  > (`models`, `writer_contract`, `llm_gateway`, `outline`, `chart_suggester`,
  > `draft_writer`, `critique_writer`, `refiner`, `artifact_validators`, `timeouts`,
  > `pipeline`, `router`). Writer contract v2 (`WRITER_CONTRACT_VERSION=2`; **v4 since 2026-09-26**)
  > adds banned-phrase list, numeric verbatim rule, repetition guard,
  > mandatory-Q&A discipline, and table/chart/delta mandates. Typed artifacts
  > (`TABLE | CHART | LIST | KEY_VALUE | QA | DELTA`) persist in two new tables
  > (`ReportArtifact` + `ReportArtifactRow`, migration
  > `20260828200000_ai_reporter_artifacts`, RLS forced + cross-tenant INSERT
  > verified to fail). Deterministic artifact validators (9 hard gates)
  > are mirrored Python + TS (`artifact_validators.py` +
  > `src/ai/artifact-validators.ts`). Per-section timeout
  > (`AI_REPORTER_DRAFT_TIMEOUT_MS=45000` at the time — **90000 since v4, 2026-09-26**) with **per-section fallback**
  > — a single slow section no longer demotes the whole draft. Eval corpus
  > grown 8 → 25 cases; deterministic metrics added for
  > `banned-phrase`, `qa-coverage`, `narrative-length-vs-target`,
  > `artifact-coverage`, `citation-density`. Full gate green: 137 TS tests
  > (136 pass + 1 pre-existing skip), 55 Python tests, 25/25 eval cases.
  > **Feature flag:** `AI_REPORTER_ENABLED=1` is **off by default** in
  > `/opt/donordesk/shared/api.env`; the system continues to use
  > `LlmReportDraftGenerator` for all tenants until the operator flips the
  > flag per the controlled-rollout plan in
  > `imp/AI-REPORTER-2-POSTDEPLOY-RUNBOOK.md`. Deploy script
  > (`scripts/deploy-fast.sh`) was rewritten to ship the api tree layout
  > (`apps/api/{dist,node_modules}`), plus a separate workspace-packages tar
  > and a pnpm-store tar; the api systemd unit's WorkingDirectory was
  > updated to `/opt/donordesk/app/apps/api` so workspace `@donordesk/*`
  > symlinks resolve correctly. Full detail in `contabo-ops.md` §26 (2026-08-29),
  > `Fixes.md` (deploy log), and `imp/AI-REPORTER-2-IMPLEMENTATION-PLAN.md` §14.
  > **Earlier releases:**
  > 2026-08-28 shipped **AI Reporter sidecar v1** (multi-step draft/critique/refine +
  > pgvector semantic retrieval + prior-period intelligence) — see
  > `Features/11-AI-Report-Draft-Generator.md`, `imp/LLM-PROVIDER-WIRING.md` §16,
  > `imp/AI-REPORTER-IMPLEMENTATION-PLAN.md` (status: superseded 2026-08-29 by v2).
  > 2026-08-19 shipped **professional donor reporting hardening**
  > (`PROFESSIONAL-REPORTING-IMPLEMENTATION-PLAN.md` Phases 0–9): immutable
  > `ReportRevision` with revision-bound `ReportClaim` assertions,
  > `IReportRevisionService` single mutation pipeline, deterministic assertion
  > extraction, structured numeric/period/entity/unit/derivation verification,
  > evidence hash/chunk/source-text integrity, entailment + causal human-review
  > policy, requirement packs/overrides, `SubmissionSnapshot` sealing, one gate
  > evaluator shared by approval/preflight/submission/export, export intent,
  > coverage-gap projection into `UNSUPPORTED_REPORT_CLAIM` checklist items,
  > neutral rewrite prompts, golden corpus + `reporting:eval`, and ADRs 0005–0009.
  > Migration `20260818180000_professional_reporting` (additive; includes
  > baseline-revision backfill) + RLS applied. Full gate green (254 tests).
  > See `Features/20-report-gen.md` §18, `Features/19-Tiers-And-Payments.md`,
  > `Fixes.md`, and `contabo-ops.md` §26.
  > **Gated (not deployed):** the five plugin-referencing Kestra flows and plugin
  > JARs (stage/verify against Kestra 1.3.30 + add the `donordesk` datasource
  > first). See `contabo-ops.md` §25 and `imp/KESTRA-PLUGINS.md`.
  > **2026-08-20 (demo data + data-shape fixes):** seeded the **USAID Emergency
  > Education Response Programme (EERP-2026)** demo project for tenant
  > `mnpiracha@gmail.com` (GEC) and fixed three data-shape bugs it exposed —
  > template `sectionsJson` shape ("Section title required"), invalid
  > `COMPLETED` period status ("Invalid ReportStatus"), and the closed
  > reporting-period readiness gate (missing `ProjectSetup`/`ReportingProfile`/
  > `REVIEWED` sections). See `contabo-ops.md` §26 (2026-08-20), `Fixes.md`,
  > and `Features/18-Project-Creation-Wizard.md` §4.5.
  > **2026-08-20 (deployed, release `20260820125717`):** **section-wise AI
  > report generation** — fixes the Generate-AI-draft timeout by splitting
  > generation into a fast skeleton-creation phase + a background per-section
  > drafting loop (see `Features/11-AI-Report-Draft-Generator.md`, `Fixes.md`,
  > and `contabo-ops.md` §26).

### 🛠️ Operations & Deployment
| File | Purpose |
|------|---------|
| [`SUPERADMIN-PORTAL.md`](SUPERADMIN-PORTAL.md) | **SuperAdmin portal** — security boundary, capabilities, API, encrypted configuration, production topology, TLS, operations, rollback, and limitations |
| [`contabo-ops.md`](contabo-ops.md) | **Live-host inventory** — verified Contabo server state, ports, services, DOs/DON'Ts, systemd units, migrations/RLS, security findings, backup, acceptance, change log (former `docs/CONTABO-LEAN-DEPLOYMENT.md` + `docs/CONTABO-FAST-DEPLOYMENT.md` merged in) |
| [`CONTABO-DEPLOY.md`](CONTABO-DEPLOY.md) | **Single fastest deploy procedure** — one-liner, preflight, gate, scope control, snapshot/xfer/verify breakdown, rollback, token sync, common pitfalls |
| [`docs/runbooks/DISASTER-RECOVERY.md`](docs/runbooks/DISASTER-RECOVERY.md) | DR procedures |
| [`docs/runbooks/BYOC-DEPLOYMENT.md`](docs/runbooks/BYOC-DEPLOYMENT.md) | Bring-your-own-cloud deployment |
| [`docs/runbooks/alerts.md`](docs/runbooks/alerts.md) | Alert definitions |
| [`docs/runbooks/key-rotation.md`](docs/runbooks/key-rotation.md) | Key rotation runbook |

### 🐛 Issues & Tracking
| File | Purpose |
|------|---------|
| [`Fixes.md`](Fixes.md) | Applied fix log — frontend integration plus production signup/login, RLS, OLS Origin, and advisory-lock fixes |
| [`pending.md`](pending.md) | **Outstanding items** — production hardening, async/AI features, observability (136 lines) |
| [`features.md`](features.md) | Theme + portal feature tracking (light/dark theme; portal implementation summary) |
| [`Features/INDEX.md`](Features/INDEX.md) | 18 MVP feature specs index with statuses |

---

## Key Decisions (ADRs)

| # | Decision | File |
|---|----------|------|
| 1 | Shared-schema PostgreSQL + RLS for multi-tenancy | [`0001-multi-tenancy.md`](docs/architecture/decisions/0001-multi-tenancy.md) |
| 2 | LLM strategy pattern with provider abstraction | [`0002-llm-strategy.md`](docs/architecture/decisions/0002-llm-strategy.md) |
| 3 | Fastify over NestJS for Phase 1 | [`0003-fastify-over-nestjs.md`](docs/architecture/decisions/0003-fastify-over-nestjs.md) |
| 4 | Async job ownership (memory/BullMQ/Kestra) | [`0004-async-job-orchestration.md`](docs/architecture/decisions/0004-async-job-orchestration.md) |
| 5 | Report revisions and revision-bound assurance | [`0005-report-revisions.md`](docs/architecture/decisions/0005-report-revisions.md) |
| 6 | Reporting requirement precedence | [`0006-requirement-precedence.md`](docs/architecture/decisions/0006-requirement-precedence.md) |
| 7 | Verification composition and structured reason codes | [`0007-verification-composition.md`](docs/architecture/decisions/0007-verification-composition.md) |
| 8 | Immutable submission snapshots | [`0008-submission-snapshots.md`](docs/architecture/decisions/0008-submission-snapshots.md) |
| 9 | Donor-native rendering behind the export builder | [`0009-donor-native-rendering.md`](docs/architecture/decisions/0009-donor-native-rendering.md) |

---

## Searchable Topic Index

**Jump to:** `Ctrl+F` / `Cmd+F`

| Topic | Locations |
|-------|-----------|
| Dashboards (look, tiles, sharing) | [`Features/48-Dashboards.md`](Features/48-Dashboards.md), [`Features/55-Dashboard-Templates-Tabs-And-Viewing.md`](Features/55-Dashboard-Templates-Tabs-And-Viewing.md), [`imp/phase39-enh-dashboards.md`](imp/phase39-enh-dashboards.md) §12, [`demo/verification-2026-11-03-dashboards.md`](demo/verification-2026-11-03-dashboards.md), `AGENTS.md` → "Phase 39 invariants" |
| Multi-tenancy / RLS | [`0001-multi-tenancy.md`](docs/architecture/decisions/0001-multi-tenancy.md), [`contabo-ops.md`](contabo-ops.md) §5.3, [`pending.md`](pending.md) |
| LLM / AI | [`0002-llm-strategy.md`](docs/architecture/decisions/0002-llm-strategy.md), [`imp/LLM-PROVIDER-WIRING.md`](imp/LLM-PROVIDER-WIRING.md), [`imp/AI-REPORTER-IMPLEMENTATION-PLAN.md`](imp/AI-REPORTER-IMPLEMENTATION-PLAN.md), [`pending.md`](pending.md) (BullMQ) |
| AI credits / quotas | [`Features/19-Tiers-And-Payments.md`](Features/19-Tiers-And-Payments.md), [`imp/LLM-PROVIDER-WIRING.md`](imp/LLM-PROVIDER-WIRING.md) §14–15 |
| Report charts | [`Features/20-report-gen.md`](Features/20-report-gen.md) §15, [`Features/11-AI-Report-Draft-Generator.md`](Features/11-AI-Report-Draft-Generator.md) |
| Readiness percentages (evidence/approval/overall) | [`Fixes.md`](Fixes.md) (readiness fix log), [`Features/10-Reporting-Period-Manager.md`](Features/10-Reporting-Period-Manager.md) |
| Settings nav (Setup/Settings/Audit tabs) | [`Fixes.md`](Fixes.md) (readiness fix log), [`imp/frontend-imp-plan.md`](imp/frontend-imp-plan.md) |
| Evidence extracted text / report data completeness | [`Features/07-Evidence-Library.md`](Features/07-Evidence-Library.md), [`Features/08-AI-Evidence-Tagging.md`](Features/08-AI-Evidence-Tagging.md), [`Features/11-AI-Report-Draft-Generator.md`](Features/11-AI-Report-Draft-Generator.md), [`Fixes.md`](Fixes.md) |
| SuperAdmin billing & credits | [`SUPERADMIN-PORTAL.md`](SUPERADMIN-PORTAL.md) §5/§7, [`imp/LLM-PROVIDER-WIRING.md`](imp/LLM-PROVIDER-WIRING.md) §15 |
| API bind (0.0.0.0 issue) | [`contabo-ops.md`](contabo-ops.md) §4, §10, [`pending.md`](pending.md) |
| OpenLiteSpeed / Origin header | [`Fixes.md`](Fixes.md) §2, [`contabo-ops.md`](contabo-ops.md) §7 |
| SuperAdmin / platform control plane | [`SUPERADMIN-PORTAL.md`](SUPERADMIN-PORTAL.md) |
| PostgreSQL advisory lock | [`Fixes.md`](Fixes.md) §3 |
| RLS / table privileges | [`Fixes.md`](Fixes.md) §4, [`contabo-ops.md`](contabo-ops.md) §5.3 |
| Backup / DR | [`contabo-ops.md`](contabo-ops.md) §9, [`pending.md`](pending.md) |
| Contabo ports / preflight | [`contabo-ops.md`](contabo-ops.md) §4, [`CONTABO-DEPLOY.md`](CONTABO-DEPLOY.md) §4 |
| DonorDesk deployment ports | [`contabo-ops.md`](contabo-ops.md) §4 (table), [`CONTABO-DEPLOY.md`](CONTABO-DEPLOY.md) §4 |
| Versioned migrations | [`pending.md`](pending.md) |
| BullMQ / Redis | [`pending.md`](pending.md) |
| Evidence storage (Google Drive / R2 / LOCAL) | [`gdrive.md`](gdrive.md), [`pending.md`](pending.md) |
| Indicator data entry (per period) | [`Features/06-Logframe-And-Indicator-Manager.md`](Features/06-Logframe-And-Indicator-Manager.md), [`Features/10-Reporting-Period-Manager.md`](Features/10-Reporting-Period-Manager.md), [`contabo-ops.md`](contabo-ops.md) §14 |
| Kestra flows | [`pending.md`](pending.md) |
| Kestra plugins (Tika/Redis/JDBC/GDrive/SFTP) | [`imp/KESTRA-PLUGINS.md`](imp/KESTRA-PLUGINS.md), [`pending.md`](pending.md) |
| SSH hardening | [`contabo-ops.md`](contabo-ops.md) §8, [`pending.md`](pending.md) |
| Frontend portal | [`imp/frontend-imp-plan.md`](imp/frontend-imp-plan.md), [`features.md`](features.md) |

---

## File Tree

```
memorybank/
├── INDEX.md                          ← YOU ARE HERE
├── SUPERADMIN-PORTAL.md              SuperAdmin portal canonical reference
├── Fixes.md                          Production fixes applied
├── pending.md                        Outstanding items
├── features.md                       Feature tracking (theme + portal)
├── contabo-ops.md                   Live-host inventory & operations (host facts, ports, services, db, ops rules)
├── CONTABO-DEPLOY.md                Single fastest deploy procedure (one-liner, preflight, gate, scope, pitfalls, rollback)
├── Features/
│   ├── INDEX.md                     18 MVP feature specs index
│   ├── 18-Project-Creation-Wizard.md  Project bootstrap wizard + Drive folders + setup gates
│   └── 01..17-*.md                  Per-feature specs
├── base/
│   ├── DonorDesk — Initial Concept Document.md
│   ├── DonorDesk — One-Page Concept Note for Approval.md
│   └── MVP-features.md
├── imp/
│   ├── DonorDesk — Phased Implementation Plan.md
│   ├── MVP-features.md
│   ├── frontend-imp-plan.md         Frontend portal blueprint
│   ├── frontend-implementation.md   Frontend source spec
│   ├── KESTRA-IMPLEMENTATION-PLAN.md  Kestra orchestration plan (Phases A–F)
│   ├── KESTRA-PLUGINS.md              Free Kestra plugins implementation + gating
│   ├── PROFESSIONAL-REPORTING-IMPLEMENTATION-PLAN.md  Professional donor reporting (IMPLEMENTED 2026-08-19)
│   ├── AI-REPORTER-IMPLEMENTATION-PLAN.md            AI Reporter multi-step writing + semantic retrieval (IMPLEMENTED 2026-08-28)
│   ├── AI-REPORTER-2-IMPLEMENTATION-PLAN.md           AI Reporter v2 — typed artifacts, per-section fallback, validators, 25-case eval (IMPLEMENTED 2026-08-29)
│   ├── AI-REPORTER-2-RESULTS.md                      AI Reporter v2 post-deploy retrospective
│   ├── AI-REPORTER-2-POSTDEPLOY-RUNBOOK.md           AI Reporter v2 operator runbook (flag flip, canary, rollback)
│   ├── REPORTING-OWNERSHIP-MAP.md     Professional-reporting ownership map
│   ├── PHASE0-COMPLETION-REPORT.md
│   ├── PHASE0-AUDIT.md
│   ├── PHASE0-REPORT.md             Frontend Phase 0
│   ├── PHASE1-COMPLETION.md
│   ├── PHASE1-AUDIT.md
│   ├── PHASE1-REPORT.md             Frontend Phase 1
│   ├── PHASE2-COMPLETION.md
│   ├── PHASE2-AUDIT.md
│   ├── PHASE2-FRONTEND-REPORT.md    Frontend Phase 2
│   ├── PHASE3-COMPLETION.md
│   ├── PHASE3-AUDIT.md
│   ├── PHASE3-FRONTEND-REPORT.md    Frontend Phase 3
│   ├── PHASE4-COMPLETION.md
│   ├── PHASE4-AUDIT.md
│   ├── PHASE5-COMPLETION.md
│   ├── PHASE5-AUDIT.md
│   ├── PHASE5-FRONTEND-REPORT.md    Frontend Phase 5
│   ├── PHASE6-FRONTEND-REPORT.md    Frontend Phase 6
│   └── PHASE7-FRONTEND-REPORT.md    Frontend Phase 7
└── docs/
    ├── api/
    │   └── openapi-3.1.json
    ├── architecture/
    │   └── decisions/
    │       ├── 0001-multi-tenancy.md
    │       ├── 0002-llm-strategy.md
    │       ├── 0003-fastify-over-nestjs.md
    │       ├── 0004-async-job-orchestration.md
    │       ├── 0005-report-revisions.md
    │       ├── 0006-requirement-precedence.md
    │       ├── 0007-verification-composition.md
    │       ├── 0008-submission-snapshots.md
    │       └── 0009-donor-native-rendering.md
    ├── runbooks/
    │   ├── DISASTER-RECOVERY.md
    │   ├── BYOC-DEPLOYMENT.md
    │   ├── alerts.md
    │   └── key-rotation.md
    └── security/
        └── threat-model.md
```

---

## Most-Referenced Files

| File | Read when... |
|------|--------------|
| [`pending.md`](pending.md) | Starting a session — check what needs doing |
| [`CONTABO-DEPLOY.md`](CONTABO-DEPLOY.md) | Deploying to Contabo (single fastest procedure) |
| [`contabo-ops.md`](contabo-ops.md) | Looking up live-host facts (ports, services, db rules, security findings) |
| [`Fixes.md`](Fixes.md) | Investigating signup/login/auth issues |
| [`imp/frontend-imp-plan.md`](imp/frontend-imp-plan.md) | Frontend portal architecture and phase scope |
| [`imp/DonorDesk — Phased Implementation Plan.md`](imp/DonorDesk%20—%20Phased%20Implementation%20Plan.md) | Architecture questions, adding new features |
| [`contabo-ops.md`](contabo-ops.md) | Looking up live-host facts during deploy or troubleshooting |
| [`CONTABO-DEPLOY.md`](CONTABO-DEPLOY.md) | Deploying to Contabo (single fastest procedure) |


## 2026-10-21: gap-closure features (Version 2.007)

- Feature docs 35–42 in `Features/` and the addendum to 31 (two-step sign-in, lockout). The index is `Features/INDEX.md`.
- Status ledger for every audit item, with left-over tasks and open decisions: `imp/product-gap-audit-2026-10-20.md` §18.
- Support articles for these features: `docs/support/how-to/` (source), served from `apps/web/content/support/how-to/`. See `docs/support/README.md`.
- Operator notes: `runbooks/evidence-encryption.md`, `CONTABO-DEPLOY.md` (2026-10-21 entries), `demo/verification-demo-10.md`.

## 2026-10-24: site maps (Phase 30 + batch 30.1)

- Feature doc 43 in `Features/` ([Features/43-Site-Maps.md](Features/43-Site-Maps.md)): the plan's **Map** view, the Overview's **"Where we work"** section, place resolution from the officer's own location text (bundled gazetteer, offline), hand-placed pins, and one uploaded GeoJSON of workspace boundaries per organisation. Plan and invariants: `imp/phase30-maps.md`, `AGENTS.md` → "Phase 30 invariants — maps".
- Migration `20261024090000_map_layers_and_pins` (PlannedActivity.latitude/longitude + TenantMapLayer) + `rls.sql`; `/ready` requires the new fields. Ship api + web together.
- Support articles for the feature, unpublished until the live-site check: `docs/support/_unpublished-phase30/` (README carries the publish checklist).

## 2026-10-25: Infographic Studio (Phase 31 + Phase 32)

- Feature doc 44 in `Features/` ([Features/44-Infographic-Studio.md](Features/44-Infographic-Studio.md)): designs built from blocks, 22 templates, 9 formats, themes, English/French/Spanish/Arabic, the Design check, review and approval, public share links, brand kit, report insertion, opt-in AI-drafted wording and the who-does-what-where draft from the plan.
- Plan and state: `imp/phase31-infograph.md` and `imp/phase32-infographic-studio.md` (§7 = deploy record). Invariants: `AGENTS.md` → "Phase 31 invariants" and "Phase 32 invariants".
- Deployed: `releaseId=20261025043802` (Phase 31) and `20261025113046` (Phase 32), with migrations `20261026090000_project_infographics` and `20261027090000_infographic_studio_v2`. Operator record in `CONTABO-DEPLOY.md` §11; fixes in `Fixes.md`.
- Not yet checked signed-in in a browser. Support articles are drafted, not published: `docs/support/_unpublished-phase32/` (publish checklist in its README).


## 2026-10-28 to 2026-10-29: Phase 33 — competitive parity (Version 3.007)

- Feature docs 45–52 in `Features/` and the index section "Phase 33"; plan and status in `imp/phase33-competitive-parity-plan.md`.
- Deployed `releaseId` 20261027154750 (places, results by place, API keys, webhooks, formulas), 20261028030634 (period submission, public `/api/v1`), 20261028041837 and 20261028051819 (collection forms and field app, photo questions, dashboards), 20261028062717 (Ask, connectors, languages, completion of 33.7), 20261028070000 (two-step requirement, trial notices, readiness memo).
- Operator record and open items: `docs/runbooks/phase33-operations.md` and `pending.md` ("Phase 33").
- Readiness and self-hosting decisions: `imp/phase33-12-trust-and-commercial.md`.
- Support articles drafted, unpublished: `docs/support/_unpublished-phase33/`.
- Product version label moved to **3.007** in the living documents and the legal pages on 2026-10-28.


## 2026-10-28: Phase 34 — DevResults parity (Version 3.007)

- Feature docs 53–58 in `Features/` (Chart Studio, Entry Sheet, dashboards v2 and templates, Maps screen, indicator views and report builder, bookmarks); plan with an "implemented / left" table in `imp/phase34-devresults-parity-plan.md`.
- Deployed `releaseId=20261028133938` (commits `47dcbe6f`, `d1cdf9e3`, branch `0015-compitition`); migrations `20261030090000_saved_charts`, `20261030100000_dashboard_templates`, `20261030110000_bookmarks`, `20261030120000_saved_reports`. Operator record: `docs/runbooks/phase34-operations.md`, `contabo-ops.md` ("Phase 34 host facts"), `pending.md` ("Phase 34").
- Support articles drafted, unpublished: `docs/support/_unpublished-phase34/` (publish checklist in its README).
- Website overhaul recommendations: `docs/marketing/07-website-overhaul-recommendations.md` (not yet decided or built).
- Not yet checked by a person in the signed-in production app.

## 2026-11-03: Phase 39 — dashboard visual quality, instant tiles and richer share links (Version 3.007)

- Plan, per-batch as-built record, deviations and the open list: `imp/phase39-enh-dashboards.md` (§12). Feature specs updated: `Features/48-Dashboards.md`, `Features/55-Dashboard-Templates-Tabs-And-Viewing.md`, `Features/53-Chart-Studio.md` (appearance). Invariants: `AGENTS.md` → "Phase 39 invariants" and "Share links show maps and activity figures".
- Deployed `releaseId=20261103044136` (Phase 39) and `20261103054323` (instant drawing through `POST /v1/dashboard-preview`, share links that show the plan, activity tiles and maps while money, budgets and project lists stay out, toolbar width, small-axis labels). Commits `d63e1c2a`, `2f3b254e`, `018152de` on `0016-pcw`. No migration, no env.
- Browser record in the signed-in test tenant: `demo/verification-2026-11-03-dashboards.md`; before/after pictures in `imp/phase39-baseline/`. Visual regression baselines: `apps/web/tests/harness/dashboard-visuals/baseline/` (`pnpm --filter @donordesk/web test:visuals`).
- A share link now exposes planned-activity titles, places and delivery state and results by place to anyone who holds it (a deliberate reversal of the earlier rule).

## 2026-11-01: Phase 37 (AI setup wizard v2) (Version 3.007)

- Plan, status, real-model evaluation, open items and the invariants to add to AGENTS.md: `imp/phase37-setup-wizard-v2.md`. Feature spec `Features/25-AI-Project-Setup.md`; runbook `docs/runbooks/project-setup-assist.md` (Phase 37 section).
- Deployed in seven releases on 2026-11-01 (first `20261101174948`, final `20261101195215`); no migration, no env; API and web together.
- Run on Anthropic Haiku on production against the four AMAN files: 79–88 s, 16–17 requests, 71–79 k tokens; goal 1 / outcomes 2 stable; Gantt 123 rows; budget reconciles.
- Not done: link Gantt activities to results beyond clear wording matches, assign unmatched headings with a model call, drag-and-drop in the results tree, native review of FR/ES/AR, more donor packs (EU, UNICEF, GCF), removal of the test data left on the demo tenant.

## 2026-10-31: Phase 36 (AI project setup wizard) (Version 3.007)

- Plan, per-batch notes, deviations and the quality bars: `imp/phase36-ai-project-setup-wizard.md` (§0a is the implementation record). Feature spec `Features/25-AI-Project-Setup.md`; runbook `docs/runbooks/project-setup-assist.md`; support draft (unpublished) `docs/support/_unpublished-phase36/`.
- Project documents live in the organisation's own Google Drive, never on the server (`gdrive.md` §10). The AI provider notes learned in production are in `imp/LLM-PROVIDER-WIRING.md` §21.
- Deployed over several releases on 2026-10-31 (first `20261031102836`; final release recorded in `pending.md`). Migration `20261102100000_project_setup_proposals` (RLS applied to `ProjectSetupProposal` and `ProjectSetupRun`); no migration after it.
- Operations note for the superadmin portal (it had been left stopped since 2026-10-27): `SUPERADMIN-PORTAL.md` §15.
- Not yet done: a real-model quality run (the Anthropic account has no credit), a native review of the French, Spanish and Arabic wording, and the removal of the `ZZ TEST` data left on production.

## 2026-11-10: Phase 49 — maps hardening (Version 3.007)
- Feature: [`Features/63-Maps-Hardening.md`](Features/63-Maps-Hardening.md). Plan and progress: [`imp/phase49-maps-hardening.md`](imp/phase49-maps-hardening.md). Live check: [`demo/verification-phase49-maps.md`](demo/verification-phase49-maps.md).
- Deployed 2026-11-10 (`20261110133250` and fixes); migration `20261114090000_tenant_map_settings`; map data under `/opt/donordesk/shared/{geo,tiles}` (see `contabo-ops.md`).

## 2026-11-13: Phase 52 — results framework and logframe (Version 3.007)
- Feature: [`Features/64-Results-Framework-And-Logframe.md`](Features/64-Results-Framework-And-Logframe.md). Plan and build record: [`imp/phase52-results-framework-and-logframe.md`](imp/phase52-results-framework-and-logframe.md).
- Deployed 2026-11-13 (`20261113100000`, fixes `20261113130000`); migrations `20261116090000_framework_vocabulary`, `20261116100000_framework_logic`, `20261116110000_framework_change_kinds` (additive, no RLS change).

## 2026-11-15: Version 4.01

- Product version label moved to **4.01** in the living documents and the legal pages (4.000 is tagged `v4.000`; dated records and "since Version 4.000" references keep their version).

## 2026-11-14 to 2026-11-15: Phase 55 — the new UX (Version 4.000)
- Feature: [`Features/66-New-UX-Version-4.md`](Features/66-New-UX-Version-4.md). Plan, decisions and status: [`imp/phase55-new-ux.md`](imp/phase55-new-ux.md). Route map (enforced by a test): [`imp/phase55-route-map.md`](imp/phase55-route-map.md). Brand options shown to the owner: [`imp/phase55-brand-options.html`](imp/phase55-brand-options.html).
- Product version label moved to **4.000** in the living documents on 2026-11-14 (3.007 is tagged `v3.007`; dated records keep the version they were written under). The public legal pages still say 3.007 until the 4.000 release date is set.
- Deployed over four releases (`20261114150000`, `20261114180000`, `20261114200000`, `20261115090000`); no migration, no env. A fifth attempt (`20261114230000`) rolled back on a deploy-script bug, fixed in `scripts/deploy-fast.sh` (see `Fixes.md` 2026-11-15).
- Support: every article was reviewed against the new navigation (`docs/support/ux-4000-map.md`); four how-tos were added (find your way around, datasets, choose where you work, record figures by place) and `apps/web/content/support/INDEX.md` lists them.
- Also new on production: Team **Deactivate / Reactivate / Delete** (`POST /v1/users/:id/status`).

## 2026-11-16: Phase 57 — place-first entry and the by-place sheet (Version 4.01)
- Feature: [`Features/67-Place-First-Entry-And-By-Place-Sheet.md`](Features/67-Place-First-Entry-And-By-Place-Sheet.md). Plan, decisions and audit: [`imp/phase57-place-first-entry.md`](imp/phase57-place-first-entry.md).
- Deployed 2026-11-16 (`20261116120000`, fixes `20261116140000` and `20261116160000`); no migration, no env, no RLS change. Checked live on DEMO-16.
- Support: `how-to-record-figures-by-place.md` (two new sections), `how-to-record-data.md`, `how-to-update-indicator-values.md`, `how-to-use-the-field-app-offline.md`.

## Phase 59 — simpler wizard lists and a calmer workspace (2026-11-17)

Collapsible rows on the wizard's Indicators and Work plan slides, reused facts with their source, "What we found", apply to all, simple review for small teams, a "Next:" line on the Overview, tabs by role, remembered filters, plain empty pages. Deployed `20261117052426` (web only). Plan `imp/phase59-simpler-wizard-and-workspace.md`; feature doc `Features/69-Simpler-Wizard-Lists-And-Workspace-Phase-59.md`.

## Phase 58 — simpler for every level of user (2026-11-16)
- Plan and status: [`imp/phase58-simpler-for-everyone.md`](imp/phase58-simpler-for-everyone.md). Suggested indicator settings with reasons, sheet Type / Break down by columns, delete a draft form, Setup explains "reportable of". Backlog 58.7-58.12 listed there. Demo record: [`demo/verification-demo-17.md`](demo/verification-demo-17.md).

## 2026-11-22: Phase 62 — assessments and long surveys (Version 4.01)
- Feature: [`Features/71-Assessments-And-Surveys-Phase-62.md`](Features/71-Assessments-And-Surveys-Phase-62.md). Plan: [`imp/phase62-assessments-and-surveys.md`](imp/phase62-assessments-and-surveys.md). Deployed 2026-11-22/23 (`20261122183439`, fixes `20261123191059`); migration `20261120090000_assessments`.
- Support: `how-to-run-a-facility-assessment.md`.

## 2026-11-23: Phase 63 and 63b — the field officer: least access, one mobile path (Version 4.01)
- Feature: [`Features/72-Field-Officer-Access-Phase-63.md`](Features/72-Field-Officer-Access-Phase-63.md). Plan, batches, releases and live check: [`imp/phase63-field-officer-access.md`](imp/phase63-field-officer-access.md). Rules: AGENTS.md (Phase 63, 63b).
- Deployed 2026-11-23 (`20261123101758` reset-email link and `WEB_BASE_URL`, `20261123111219`, `20261123115213`, `20261123120430`, `20261123121410`); no migration, no RLS change. Checked live as a real field officer, 46 of 46 screens as expected.
- The project that prompted it: [`imp/kp-hf-assessment-2026.md`](imp/kp-hf-assessment-2026.md) (37 KP health facilities, 24-section form, generators in `scripts/kp-hf-assessment/`).
- Support: new `how-to-do-your-field-work-on-your-phone.md`; updated `how-to-run-a-facility-assessment.md`, `how-to-use-the-field-app-offline.md`, `user-roles-and-permissions.md`, `advanced-features-roles-and-permissions.md`, `how-to-find-your-way-around.md`, `how-to-invite-team-members.md`, `reference-sign-in-passwords-and-lockout.md`; navigation map `docs/support/ux-4000-map.md`.
- **Phase 63c (2026-11-23)**: the server-side deny-by-default route list for the field officer, sensitive evidence closed to them, a scoped offline download, proven as a real field officer (e2e 25/25, screens 46/46). Releases `20261123164543` (audit), `20261123170626` (enforcing). See `Features/72-Field-Officer-Access-Phase-63.md` (Phase 63c section) and `imp/phase63-field-officer-access.md`.

## 2026-11-23: Phase 64 — the field app (Version 4.01)
- Feature: [`Features/73-Field-App-Phase-64.md`](Features/73-Field-App-Phase-64.md). Plan and status: [`imp/phase64-field-app.md`](imp/phase64-field-app.md). Rules: AGENTS.md (Phase 64).
- A field officer on a phone lands in `/field` (greeting, **Do this next**, visits, planned work, My week, Waiting, Me); installable as **DonorDesk Field**; one **Get my jobs** download; form sections are a pull-down on phones; photos shrunk before upload. Releases `20261123182235` and `20261123184952` (web only). Checked live as the field officer. Commits `2e43c46c`, `5f425b46`, `0774947b`.

## 2026-11-30: Phase 67 — Maps and Places made simpler; the facility registry (Version 4.01)
- Feature: [`Features/74-Maps-And-Places-Simple-Phase-67.md`](Features/74-Maps-And-Places-Simple-Phase-67.md). Plan, findings and results: [`imp/phase67-maps-places-simple.md`](imp/phase67-maps-places-simple.md). Rules: AGENTS.md (Phase 67). Runbook: [`docs/runbooks/boundary-tiles.md`](docs/runbooks/boundary-tiles.md).
- Built and deployed (`20261130150111` with the migration, then fixes to `20261130220110`): the typed facility registry, the organisation Where we work map, plain wording, a guided empty map, reliable outline drawing, and fixes found by driving production (archived project, share link, drill-down trap). Found by repairing the maps harness: every district / sub-district tile file was an SQLite file, now fixed and synced.
- Support: new how-to `keep-details-about-your-facilities`; four articles updated.

## 2026-11-30: Phase 68 — the Articles section (Version 4.01)
- Feature: [`Features/75-Articles-Section.md`](Features/75-Articles-Section.md). Playbook (website article + LinkedIn post, infographic source): [`docs/marketing/08-articles-and-linkedin.md`](docs/marketing/08-articles-and-linkedin.md). Rules: AGENTS.md (Phase 68).
- Built and deployed (`releaseId=20261130172525`, `SCOPE=both`): public `/articles` and `/articles/<slug>` on the marketing frame, a registry plus markdown files (a new article is a file and a row), sitemap, analytics allow-list, footer link; first article "Can You Prove Your Numbers? Data Quality in MEAL". Commits `423e6d84`, `200418e6`; the same release also shipped the uncommitted work swept into `9764b88e` (see `pending.md`).

## 2026-12-01: Phase 69 — search optimisation (Version 4.01)
- Audit + plan: [`imp/phase69-seo.md`](imp/phase69-seo.md). Feature: [`Features/76-Search-Optimisation-Phase-69.md`](Features/76-Search-Optimisation-Phase-69.md). Rules: AGENTS.md (Phase 69). Check: `apps/web/scripts/seo-audit.mjs`.

## 2026-12-06/07: Phase 70 — MEAL completeness (Version 4.01)
- Plan: [`imp/phase70-meal-completeness.md`](imp/phase70-meal-completeness.md). Feature: [`Features/77-MEAL-Completeness-Phase-70.md`](Features/77-MEAL-Completeness-Phase-70.md). Rules: AGENTS.md (Phase 70). Deployed `20261207055202` (fixes `20261207063032`); migration `20261207090000_meal_records`; live check `apps/web/tests/live/meal-modules.mjs`.

## 2026-12-08: Phase 71 — assessment form polish for field workers (Version 4.01)
- Findings, fixes and what is not built: [`imp/phase71-assessment-form-ux.md`](imp/phase71-assessment-form-ux.md) (a simulated visit on a 240-question form; keeps every "(optional)" tag; coloured section titles).

## 2026-12-11/12: Phase 72 — records platform (Version 4.01)
- Plan: [`imp/phase72-records-platform.md`](imp/phase72-records-platform.md); what is left: [`imp/phase72-pending.md`](imp/phase72-pending.md). Feature: [`Features/79-Records-Platform-Phase-72.md`](Features/79-Records-Platform-Phase-72.md). Rules: AGENTS.md (Phase 72). Migrations `20261212090000_records_platform`, `20261212100000_records_platform_2`.

## 2026-12-12: Phase 73 — closing the form gaps (Version 4.01)
- Plan, spike findings and what was built or left: [`imp/phase73-form-gaps.md`](imp/phase73-form-gaps.md). Feature: [`Features/78-Form-Gaps-Phase-73.md`](Features/78-Form-Gaps-Phase-73.md). Support article: [`docs/support/how-to/how-to-make-a-form-smarter.md`](docs/support/how-to/how-to-make-a-form-smarter.md). Rules: AGENTS.md (Phase 73).
- Deployed `20261212150000` (whole phase; migration `20261220090000_form_unique_keys` and RLS for `FormUniqueKey` applied by hand after a fresh backup), `20261212170000` (copied choice reads as its label), `20261212190000` (list matching for uploaded tables, offline list entries, repeat check, entry names in records). Live check `apps/web/tests/live/forms-gaps-check.mjs` (six steps, passed on the test tenant); generator `packages/infrastructure/scripts/make-test-xlsform.mjs`.
- Left: lists as independent `list:<id>` sources, the 73.7 research gate, native-reviewed translations, a field-officer live check of the form access rules (unit-tested only).
- Also 2026-12-12: support articles [`keep-your-own-lists`](docs/support/how-to/how-to-keep-your-own-lists.md) and [`follow-up-on-feedback-and-evaluate`](docs/support/how-to/how-to-follow-up-on-feedback-and-evaluate.md) (ship with the next web release); public API description [`docs/api/openapi-3.1.json`](docs/api/openapi-3.1.json) now 4.01; decision record [`0010-lookup-columns-not-list-sources`](docs/architecture/decisions/0010-lookup-columns-not-list-sources.md); operations [`docs/runbooks/phase72-73-operations.md`](docs/runbooks/phase72-73-operations.md).

## 2026-12-12/13: Phase 74 — closing the ActivityInfo gaps (Version 4.01)
- Research and ranked plan: [`imp/phase74-activityinfo-parity.md`](imp/phase74-activityinfo-parity.md) (about 60 ActivityInfo pages read). Feature: [`Features/80-ActivityInfo-Gaps-Phase-74.md`](Features/80-ActivityInfo-Gaps-Phase-74.md). Support articles: [`docs/support/how-to/how-to-control-who-sees-what-on-a-form.md`](docs/support/how-to/how-to-control-who-sees-what-on-a-form.md), [`how-to-connect-power-bi-excel-and-other-tools.md`](docs/support/how-to/how-to-connect-power-bi-excel-and-other-tools.md).
- Deployed: `20261212190237` (whole phase; four additive migrations and RLS for `MemberParameter`, `FormSerial`, `FormView` applied by hand after backup `20261212T190125Z`), then web-only `20261212191443`, `20261212194336`, `20261212195739` (label, grid and merge-message fixes found by the live check). `scripts/run-reminders.sh` installed on the host (also fixes the hourly reminders job that had been failing on a bad `api.env` line). Not committed.
- Left: [`pending.md`](pending.md) "Phase 74".
