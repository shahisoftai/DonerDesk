# Form gaps — Phase 73 (2026-12-12)

**DonorDesk Version 4.01.** Plan: `memorybank/imp/phase73-form-gaps.md` (§6 records the spike). Support article: `how-to-make-a-form-smarter`.

What a person can do now: allow one record per facility per month (database-enforced), copy an answer from the facility picked (a snapshot), ask for a GPS position of a given accuracy or a scanned code, start a form from an XLSForm, limit who sees which records, see a list's answers as columns of a form's data, match a column of an uploaded table to a list's entries, and choose from a list with no signal. Everything is off until set.

Where it lives: domain `collection/` (`form-no-repeats`, `gps-accuracy`, `xlsform`, `field-types/capture`), `datasets/` (`form-source` lookup columns, `list-match`), application `collection/` (`claiming-records`, `lookup-resolver`, `form-record-gate`, `form-access-and-xlsform`, `check-form-repeats`, `pack-list-entries`), infrastructure `repositories/form-unique-keys`, `parsers/xlsx-sheets`.

Not built: lists as independent catalogue sources (`list:<id>` joins; the lookup columns cover the plan's example), the research gate 73.7 (needs people), native-reviewed translations (English only).

Followed by Phase 74 (`Features/80-ActivityInfo-Gaps-Phase-74.md`): closed periods, duplicate merge, history, tell-someone rules, questions limited by role, formulas and more on forms.
