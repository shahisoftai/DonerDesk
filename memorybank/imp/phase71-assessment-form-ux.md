# Phase 71 — Assessment form: field-worker simulation findings and fixes (2026-12-08)

Source: a full simulated visit on production (tenant AGRC, project KPHF-HFA-2026, form "Health Facility Assessment (HFA Tool Nov 2025)", 240 questions, 24 sections + sign-off) filled on a phone-sized browser by a throwaway field officer ("ZZ SIM Field Worker"), then reviewed from the admin side (Assessments tab, Word/PDF download).

Owner's rules for this phase: **keep every "(optional)" tag** (a worker may not have an answer); **give section titles a colour so a section can be recognised at a glance**.

## Findings and what is done about each

| # | Finding | Fix | Where |
|---|---|---|---|
| 1 | After Send the field app still offered the sent visit on Today (it only refreshed the downloaded work once a day). Risk: a duplicate visit. | When the outbox goes from "waiting" to empty while online, refresh the work quietly. **Built in the simulation session.** | `FieldShell.tsx` |
| 2 | The Word/PDF carry "File attached" / "Signed" with no pictures. | Documents gain a "Photos and signatures" appendix with each image under its section and question. Excel keeps the words. Images are read from the form's own files (this record only), shrunk to fit. | `assessment-document.ts`, `export-assessment.ts`, `assessment-document-files.ts` |
| 3 | Errors appear only at Send. | A section's problems show when the worker leaves it (Next, Back or the contents list); the contents list marks it red at once. A field with a problem still never blocks moving on. | `FormFiller.tsx`, `filler-state.ts` |
| 4 | No cross-checks (functional beds above sanctioned, a percentage over 100). | The Health facility assessment kit gets constraints and limits (functional ≤ sanctioned beds, percentages 0–100). **A published form is frozen**: the live form needs a new version to get them; the kit change is for new forms. | `kits/data/*` |
| 5 | Every "(optional)" tag stays, but the form says "Complete every section", so it is unclear what is needed. | Tags stay. A one-line legend at the top says "Questions marked (optional) can be left blank if you do not have the answer; every other question is needed to send." | `FormFiller.tsx`, i18n |
| 6 | Yes/No/N/A is a dropdown: two taps and a long scroll. | Any question with 2–4 short options is drawn as large buttons (one tap), in forms and in grid cards. Longer lists stay a dropdown. | `ChoiceButtons.tsx`, `simple-fields.tsx`, `grid-field.tsx` |
| 7 | A checklist item always shows a "Number, where applicable" box. | On a phone card, the number/text column appears only after the answer is "Yes" or when it already holds a value. | `filler-state.ts` (`columnsToShow`), `grid-field.tsx` |
| 8 | Send sits beside Next on every section (a mistaken tap on section 3). | Send appears only on the last section (or in a form with one section). Next is the main button elsewhere. The last section lists the sections that still need fixing, each a jump link. | `FormFiller.tsx` |
| 9 | No overall progress. | A progress bar and "n of N sections done" in the contents. | `SectionNav.tsx` |
| 10 | The header uses ~230 px before the first question. | The section bar (name, colour, progress) is sticky on a phone. | `SectionNav.tsx` |
| 11 | Two sections called "Section 1", an unnumbered one, gaps in the numbers; the worker does not know that answering the departments opens more sections. | The contents shows the step ("3 of 27") beside the title. A section whose answers decide later sections says so under its title. | `SectionNav.tsx`, `filler-state.ts` (`gatesLater`) |
| 12 | "Start again" sits beside the draft-saved line and deletes the draft at once. | It asks first ("Delete this draft and start over?") and is visually quiet. | `AssessmentFlow.tsx` |
| 13 | Names, district, tehsil are tall multi-line boxes. | A short answer (name, contact, district, tehsil, village, city, code) is one line, whatever the stored maximum length. | `simple-fields.tsx`, `filler-state.ts` (`prefersOneLine`) |
| 14 | Signature: nothing says the drawing is not kept until "Use this signature"; the pad is small. | An amber "Not saved yet" note while inked and unsaved; a taller pad. | `signature-field.tsx` |
| 15 | Photo: no preview, no way to remove or replace. | A small thumbnail, "Replace" and "Remove". One photo per question stays (several photos need a data-model change; recorded as not built). | `simple-fields.tsx` |
| 16 | Owner request: colours for titles. | Each section title is a coloured band (8 hues, light and dark mode, contrast-tested). Sections with the same "Section N" number share a colour (all wards look alike). The contents list and the sticky bar use the same colour. | `design/domain/tokens.ts`, `globals.css`, `section-hue.ts` |

## Not built, on purpose
- Several photos per question (needs the answer to become a list; touches validation, datasets, files, document).
- Section titles are form data; renumbering them is a form edit (a new version), not a filler change.
- Real-finger test on a physical phone, Urdu/Pashto reading, glare/contrast outdoors.

## Result (2026-12-08)
Deployed `20261208221920` (SCOPE=both) and repeated the whole visit on production as the throwaway field officer (Cat-D Hospital Daboori): all sections filled with the one-tap buttons, 17 photos with thumbnails, both signatures ("Not saved yet" hint, then "Signed"), Send from the last section only, the visit left Today by itself ("You are all caught up"), and the Word/PDF of a record carry the photos and signatures. Found afterwards: the bar said "13 of 22 sections done" while the review said everything needed was filled in (optional blanks held sections back). Fixed: a section the person has been through counts as done when no required problem remains (`sectionDone`, `reviewed`).
Also found, not ours: `role-navigation.test.mts` expects a partner's menu without `/settings/profile` (the My profile commit added it). The live form "HFA Tool Nov 2025" was built with no constraints; the generator now writes `out/constraints.json` (functional ≤ sanctioned beds) for a new form version.

## Verification
Domain/web unit tests for the new pure rules; `test:assess`, `test:field-app`; then the same simulated visit repeated on the phone-sized browser against production after deploy.

## Several photos per question (2026-12-09, Option B)
A photo/document question (`FILE`) now takes up to 10 files (`MAX_FILES_PER_QUESTION`). The stored answer stays a plain file id for one file (so every older record, export and reader is unchanged) and becomes a list for two or more (`fileIdsOf`, `fileAnswerOf`, `fileKeyOf` in `file-ids.ts`; the validator removes repeats and refuses more than the limit with a sentence). No new form version is needed: existing published forms get the new control at once. Each file must still have been uploaded to this very form (`collectFileIds` lists them as `key`, `key#2`, `key#3`…). The filler shows each picture with its own Remove and an "Add another" button and takes several at once from the gallery; documents draw every picture under "Question (1 of 3)"; the records list links every file. Offline: placeholders are replaced inside lists already. Signatures stay single; a table's file column stays single. Tests: `packages/domain/test/several-files.test.mjs`, the assess harness check "a photo question takes several pictures".
