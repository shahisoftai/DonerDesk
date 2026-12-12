# Phase 72 — pending items (2026-12-12)

**DonorDesk Version 4.01** · what the records platform (Phase 72) does not do yet, why, and what unblocks it. Read with `phase72-records-platform.md` and the Phase 72 sections of `AGENTS.md`.

## Deferred on purpose (owner decision 2026-12-12)
| Item | Detail | Unblocks when |
|---|---|---|
| Translations of the new screens | Lists, list designer, entry pages, tools (import, access, closing, automations, work out, changes, links, convergence, "describe what you track", "copy these records to a list") and the public "add an entry" page are English only. Words must move into the typed catalogue (`features/i18n/messages`, `lists.*`) in fr, es, ar. Files to move: everything under `features/records/presentation/`, `app/(portal)/lists/`, `app/add/[token]/`. | The owner asks for it; then native review of Arabic and sector terms. |

## Not built, with the reason
| Item | Why not | What it needs |
|---|---|---|
| Per-organisation SSO (SAML / OIDC) | Security-critical sign-in code that cannot be proven without a real identity provider. The product already has one deployment-wide OIDC mode (`AUTH_PROVIDER=oidc`) and SCIM user provisioning. | A customer's IdP (or a test tenant at Okta/Entra/Google) to build and test against: organisation → IdP settings, domain claim, just-in-time user with role mapping, forced SSO per organisation. |
| Certifications (ISO 27001, SOC 2) | Not software. Controls and evidence are mapped in `phase33-12-trust-and-commercial.md` §3 and `docs/security-evidence.md` (Phase 72 rows added 2026-12-12). No certification is held and none may be claimed. | A named security owner, the policy set, risk assessment and Statement of Applicability, a penetration test, an auditor. |
| Moving cohorts, feedback cases, people reached and datasets onto lists | Each carries guarantees a plain list does not: cohorts are personal data with a retention day and named viewers; feedback cases have clocks, sensitive-case invisibility and a public follow-up code; people reached are deduplicated registrations with consent; datasets are immutable versions with checks and links to indicators. Copying them into lists would lose those guarantees, and leaving the originals as source of truth would give two copies. | Design each as a *list kind* with its own rules (state machine and clocks for cases, restriction for personal data, versions for datasets) before any move. |
| Places registry cutover | The Facilities list and now a form's records can be copied to lists; the Places registry stays the source of truth (map, results by place, footprints and merges all read it). | A decision to make the list the source and re-point the place tree. |
| Photo, signature and place questions when a form is copied to a list | They hold ids that only mean something inside the form. The copy report says which questions were left out. | A file/place question type for lists. |
| Model-based builder: real-model evaluation | Built (`POST /v1/lists/propose/words`, grounded by verbatim quotes, same gate as Ask) and tested with a fake model. Not yet run against the real model. | Ask turned on in a test organisation; run a set of golden descriptions (`scripts/evals/`). |

## Operational
- `scripts/run-reminders.sh` (calls `/internal/list-automations/run`) is installed by hand on the host; `deploy-fast.sh` does not ship it.
- nginx: `infra/nginx/donordesk.online.nginx.ssl.conf_apiv1` carries the `/add/` and `/api/entries/` blocks.
