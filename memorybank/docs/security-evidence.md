# Security evidence checklist (Phase 70.8)

**DonorDesk Version 4.01** · what a buyer's security review asks for, and where each stands. **Nothing here may be claimed publicly until its row says Done with evidence.** No certification is held.

| Item | Status | Evidence / what is missing |
|---|---|---|
| Tenant isolation in the database | Done | Row-level security forced on every tenant table; `rls-coverage.test.mjs` fails a new table without it; repeated in `meal-modules` journey on a real database. |
| Append-only audit log, scheduled verification | Done | Privilege revoke + hash chain; `donordesk-audit-verify.timer`. |
| Encrypted, restore-tested backups | Done | `scripts/backup.sh`, `scripts/restore-backup.sh`; runbook `DISASTER-RECOVERY.md`. |
| Point-in-time recovery | **Prepared, not enabled** | `memorybank/docs/runbooks/pitr.md`; needs a physical base backup, an off-host archive and a rehearsed restore. |
| Two-step sign-in, organisation-wide requirement | Done | `mfaRequiredFrom`; staff accounts. |
| Least access by role, tested | Done | `authorization-coverage`, `field-officer-access`, `role-route-access` tests; sensitive feedback cases readable only by named people. |
| Personal data in analysis | Partly | Cohorts and cases hold codes, not names; qualitative sources need stated consent. No automatic scan of pasted interview text for names: the screen asks the person to leave names out. |
| Lists: who sees which entries, closed periods, change history | Done | Access rules applied in the store query (`readClauses`), closed periods, field-level history with restore as a new version, public links hash-only and not for personal data (Phase 72; `records-platform-*` tests, `records-store.test.mjs` on Postgres). Field officers and outside partners see a list only when a rule names them. |
| Forms: one record per answer set, who sees which records (Phase 73) | Done | `FormUniqueKey` primary key (RLS forced, six-writer race test on a real database); `recordsSeenBy` is the one gate for list, review, score, compare, export and the form's dataset; copied answers read as the person may see them and are missing, never guessed; the offline pack carries only the list answers a form needs and only entries the person may see. Not yet driven in a browser as a field officer. |
| Forms: questions limited by role, values for people, API keys that stop when idle (Phase 74) | Done | `fieldGate` is the one gate for every reader of a form's records (architecture test `phase74-architecture`); hidden answers are absent everywhere, scores built from them are refused, the offline pack and carried-forward answers respect it; `MemberParameter` (RLS forced) feeds rules and never leaves them; API keys can stop after N idle days (`isIdle`); a key reads form records only as an outside guest (figures, choices, dates) and never a form with rules. Tests: `field-gate`, `field-access-handlers`, `form-engines-handlers`, `api-key-idle`, `api-forms`. |
| Independent penetration test | **Not done** | Needs an outside tester. Scope suggestion: public API, share links, public feedback and collection pages, file uploads, SSO/SCIM. |
| SOC 2 / ISO 27001 | **Not held** | Needs a readiness assessment, policies, an auditor. Never describe as held or in progress. Owner decision 2026-12-18: public copy may say "built to align with ISO 27001 controls" (never "certified", "compliant" or "SOC 2 ready"). |
| Data processing agreement, sub-processor list | Done (pages) | `/subprocessors`, legal pages read from `LEGAL`. Keep the list in step with real services. |
| Rate limits on public pages | Prepared | nginx zones exist for collection links and dashboards; **add `/api/feedback/` and `/api/feedback-status` to `infra/nginx/` before the feedback pages are public** (the follow-up code is the only secret there). |
| Vulnerability disclosure contact | Check | A `security.txt` and a monitored mailbox. |
