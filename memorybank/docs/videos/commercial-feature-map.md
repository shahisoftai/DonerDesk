# DonorDesk feature map (for the commercial script)

Source: AGENTS.md invariants as of 2026-12-07 (DonorDesk 4.01). Only features that are built and live in production are listed as claimable. Caveats sit beside each one. Status marks:
- **Live:** deployed and used in a signed-in browser.
- **Live, unchecked:** deployed, but nobody has clicked it through as a person yet.
- **Caveat:** usable, but with a limit the film must respect.

Column "Film value" is my judgement of how strong the feature is on screen (A = hero material, B = good beat, C = mention only).

---

## 1. Set up a project
| Sub-feature | Status | Film value |
|---|---|---|
| 10-slide project wizard: start, team, results, indicators, places, work plan, data entry, reporting, budget, launch | Live | A |
| Read a proposal and suggest results, indicators, plan and places, each with "Show in the document" | Caveat: needs Google Drive connected (dropped for the film) | B |
| Sector library: 34 sectors, ~280 standard indicators, adopt in one click | Live (content unreviewed) | A |
| Starting answers per sector (defaults that fill only what is empty) | Live | C |
| "Use suggested settings for all" (indicator type and direction, with the reason) | Live | B |
| Copy a project's setup and plan to a new project | Live | C |
| Donor wording: the same framework named in each donor's words | Live | B |

## 2. Plan the results
| Sub-feature | Status | Film value |
|---|---|---|
| One results framework, two views: Results framework and Logframe | Live | A |
| Indicators with baseline, target, schedule, unit, frequency, breakdowns | Live | B |
| Calculated (formula) indicators | Live | C |
| Assumptions and "why this leads to the result" on each result | Live | B |
| Framework history: every change versioned; approved figures cannot change quietly | Live | B |
| Import a logframe or indicators from Excel (templates provided) | Live | C |

## 3. Plan and run the work
| Sub-feature | Status | Film value |
|---|---|---|
| Work plan: list, timeline (Gantt) and map views; drag to move | Live | A |
| Late work shown plainly (on time, late, done, cancelled), derived, never typed | Live | B |
| Repeating activities, milestones, "comes after" links | Live | C |
| Every plan change kept with its reason (decision history) | Live | B |
| Requests (tasks) for one person, closed by the work being done | Live | C |
| Problems and risks register with owners and review dates | Live | B |
| Inbox: everything a person has to do, in one queue | Live | B |
| Reminders: one morning summary per person, escalation after 7 days | Live | C |

## 4. Collect data in the field
| Sub-feature | Status | Film value |
|---|---|---|
| Record button: one sheet for values, activities, forms, places | Live | B |
| Field app on a phone: Today, My week, Waiting; works with no signal and sends later | Live (sequence filmed in browser simulation) | A |
| Form designer: sections, conditions, grids, repeats, GPS, photos, signatures, calculations | Live | B |
| Facility assessments with scoring, visits, comparison between visits | Live, unchecked (weights illustrative) | B |
| Public form links (anyone with the link can answer) | Live | C |
| KoboToolbox and SurveyCTO connectors | Live, unchecked against a real server | B |
| Enter data: entry sheet like Excel (paste, fill, undo, autosave) | Live | A |
| Record figures by place: one box per district or facility | Live | A |
| Bring in data from Excel/CSV, with an error file for the rows to fix | Live | C |
| Datasets and DHIS2 connector | Live | C |
| Field officer sees only their own work (forms, activities, photos) | Live | B |

## 5. Verify and keep the proof
| Sub-feature | Status | Film value |
|---|---|---|
| Review queue: values to check, files to verify, activities to accept | Live | A |
| Evidence library linked to activities and indicator values | Live | A |
| Simple review for small teams (hand in and verify automatically when a file is attached) | Live | C |
| Approved figures locked; reopening needs a reason | Live | B |
| Confidentiality levels per file | Live | C |
| Tamper-evident audit log (hash chain, append-only) | Live | B |
| Data quality checks (DQA) | Live (Phase 70) | C |

## 6. See the results
| Sub-feature | Status | Film value |
|---|---|---|
| Project home: "Do this next", pace of results and budget against time | Live | A |
| Data Center: every value, every period, one table | Live | B |
| Maps: results by district and facility, drill down, offline-capable basemap | Live | A |
| Where we work: the organisation's map of projects | Live | B |
| Dashboards and infographics in one studio: 40 block types, free layout, themes | Live | A |
| Chart Studio: 40+ chart kinds that refuse to mislead (no 0 for a gap, no mixed units) | Live | B |
| Share a live link, embed, export PDF/PNG/PowerPoint | Live | A |
| Sector dashboard templates | Live | B |
| Portfolio view across projects | Live | B |
| Ask DonorDesk: questions answered only from cited records | Caveat: off by default per organisation | B |
| Data alerts when an indicator crosses a line | Live | C |

## 7. Report to donors
| Sub-feature | Status | Film value |
|---|---|---|
| Report flow: Inputs, Story, Draft, Review and export | Live | A |
| AI-drafted sections from the project's own records | Live (AI working as of 2026-12-04) | A |
| Every figure checked: a number not in the records is flagged for a decision | Live | A |
| Statements traced to their sources; decisions kept with a note | Live | A |
| Donor templates: upload the donor's format, the report follows it | Live | B |
| Tables and charts built from verified data, never typed by the AI | Live | A |
| Approval, second approver, sealed final copy for the donor (PDF/Word) | Live | A |
| Evidence pack export | Live | C |
| Roll-up reports (semi-annual, annual, final) | Live | C |

## 8. Money
| Sub-feature | Status | Film value |
|---|---|---|
| Finance register: funding, money received, expenses, approvals | Live | B |
| Budget against spending against time | Live | B |
| Currencies never mixed; rates dated | Live | C |
| Programmes and grants across projects | Live | C |

## 9. Listen to communities (MEAL)
| Sub-feature | Status | Film value |
|---|---|---|
| Feedback and complaints with time limits, follow-up codes, sensitive cases protected | Live (2026-12-07) | A |
| Evaluations, learning log | Live | C |
| Qualitative coding of interviews, with AI suggestions quoted word for word | Live | B |
| Cohorts: following the same people over time | Live | C |
| Honest statistics: intervals, "not comparable" when it is not | Live | C |

## 10. Trust, security, access
| Sub-feature | Status | Film value |
|---|---|---|
| Roles: each person sees only their own buttons and pages | Live | B |
| Outside partners limited to named projects | Live | C |
| Two-step sign-in, can be required for the whole organisation | Live | C |
| Personal data redacted before anything reaches the AI | Live | B |
| Data in the organisation's own Google Drive | Live | C |
| Encrypted backups, restore tested | Live | C |
| Public API, webhooks, MCP, OData for Power BI and Excel | Live | C |

## 11. Works for everyone
| Sub-feature | Status | Film value |
|---|---|---|
| Interface in English, French, Spanish, Arabic (plus partial Urdu, Pashto) | Caveat: translations not reviewed by native readers; do not advertise yet | C |
| Phone-friendly; low-data mode | Live | B |
| Free plan; nonprofit pricing | Live (welcome price is first year only) | C |

---

## Never claim in the film
- Certifications (ISO, SOC).
- "Reviewed" translations.
- Forecasts or projections.
- That the AI "does your M&E".
- Reading proposals, while Drive is not connected for the filming tenant.

## Proposed spine for a new script (for discussion)
Pick five or six major features as acts and show two or three A-rated sub-features in each, rather than touching everything:
1. **Set up:** wizard plus sector library (Feature 1, 2).
2. **Collect:** phone offline, by-place entry, entry sheet (Feature 4).
3. **Verify:** review queue, evidence, locked figures (Feature 5).
4. **See:** project home pace, maps, dashboards and share link (Feature 6).
5. **Report:** AI draft, figure checks, traced statements, sealed export (Feature 7, the hero).
6. **Listen:** community feedback loop (Feature 9), a new differentiator.
