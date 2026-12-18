/**
 * The use-case pages: one page per job people search for. Every claim here is something the product does today
 * (AGENTS.md invariants are the source); a limit is stated where one exists. A new page is a row here.
 */
export interface UseCasePage {
  slug: string;
  /** Search title without the site name. */
  seoTitle: string;
  description: string;
  eyebrow: string;
  headline: string;
  lede: string;
  steps: Array<{ title: string; text: string }>;
  /** What you get, one line each. */
  gets: string[];
  /** A limit the page states plainly, when there is one. */
  limit?: string;
  faqs: Array<{ q: string; a: string }>;
  /** Slugs of related articles and use cases. */
  articles: string[];
  related: string[];
}

export const USE_CASES: readonly UseCasePage[] = [
  { slug: "logframe-software",
    seoTitle: "Logframe software for NGOs and funded programmes",
    description: "Build a logframe once, read it as a results framework or a logframe in each donor's words, and keep every version. Indicators, targets and assumptions in one record.",
    eyebrow: "Logframe and results framework",
    headline: "Logframe software that keeps one set of results.",
    lede: "Write the results, indicators, targets and assumptions once. Show them as a results framework or a logframe, in the words each donor uses, without keeping two documents in step.",
    steps: [
      { title: "One set of results", text: "Goal, outcomes, outputs and activities live in one record. The Results Framework and the Logframe are two ways of reading it, so they cannot disagree." },
      { title: "In the donor's words", text: "Choose the vocabulary a funder uses for each level. The stored results do not change; only the names on screen and in the exported file do." },
      { title: "Indicators with their targets", text: "Each indicator has a type, a baseline, targets by period and the direction that counts as better. Start from the sector library or bring a spreadsheet in with a template." },
      { title: "A memory of every change", text: "Each change to the framework keeps a version. After a report is approved, a baseline or target it used cannot change quietly: it needs a written reason." },
    ],
    gets: ["Assumptions and rationale recorded on each result", "A library of starting indicators for 30 sectors, which you review before use", "Word and PDF export of the framework in the chosen vocabulary", "Import from an Excel template, with notes on any row it could not read", "Version history with a description of what changed"],
    faqs: [
      { q: "What is the difference between a logframe and a results framework?", a: "Both describe what a programme will achieve and how it will be measured. A results framework shows the chain of results; a logframe lays the same information in a matrix with indicators, means of verification and assumptions. DonorDesk stores one set of results and shows either view." },
      { q: "Can we use our donor's terms for the levels?", a: "Yes. Choose a vocabulary preset, for example outcomes and outputs or intermediate results, and every screen and exported file uses those words." },
      { q: "Can we import an existing logframe?", a: "Yes. Download the logframe template, paste your results and indicators into it and upload it. The import lists any row it could not read." },
    ],
    articles: ["how-to-write-a-logframe", "smart-indicators-examples"], related: ["indicator-tracking-software", "donor-reporting-software"] },

  { slug: "donor-reporting-software",
    seoTitle: "Donor reporting software that cites its sources",
    description: "Draft donor reports from your own verified results. Every statement points to the record behind it, checks run before submission and a person approves.",
    eyebrow: "Donor reporting",
    headline: "Donor reports drafted from the record, checked by a person.",
    lede: "Upload a donor's template once and reuse it across grants. Drafts are written from your verified results and activity records, and each statement shows where it came from.",
    steps: [
      { title: "Bring the donor's template", text: "Upload the donor's guidelines or report template. Sections, mandatory questions and evidence needs are read into a template you review and keep." },
      { title: "Draft from verified data", text: "Tables, charts and totals are built from verified results. The writer adds prose only, and a number that is not in the inputs is rejected." },
      { title: "Every statement has a source", text: "A claim is checked against your evidence and your own records. Anything unsupported is flagged for a person to resolve." },
      { title: "A person approves and exports", text: "Checks run before submission. The approver sees what each statement rests on, then exports the report in the donor's format." },
    ],
    gets: ["Drafts that cite the activity or value behind each statement", "Reports compared only with reports of the same kind", "Approved figures locked, with a reopen path that leaves a record", "Word and PDF export, with a watermark on internal drafts", "A second-approver rule you can switch on"],
    limit: "AI drafting uses the credits in your plan. A section the AI could not write falls back to a plain draft built from your records, with the reason shown.",
    faqs: [
      { q: "Does the AI write the whole report?", a: "It drafts sections from your own record and cites the source of each statement. Numbers come from verified data, claims are checked, and a person approves before anything is exported." },
      { q: "Can we use different templates for different donors?", a: "Yes. Each donor template is stored once and can be the default for a report type. A project can use a different template for each reporting period." },
      { q: "What if a figure in the draft is wrong?", a: "A figure cannot enter the draft unless it is in the verified inputs. If the data is wrong, correct the value and re-check the report; approved figures cannot change without reopening the report." },
    ],
    articles: ["donor-reporting-structure"], related: ["evidence-and-audit-trail", "indicator-tracking-software"] },

  { slug: "offline-data-collection",
    seoTitle: "Offline data collection for NGOs and field teams",
    description: "Fill forms and record activities on a phone with no signal. Everything sends when the signal returns, with photos, GPS and signatures.",
    eyebrow: "Field data collection",
    headline: "Offline data collection that sends itself when the signal returns.",
    lede: "Field teams download their forms and places while online, record in the field with no signal, and everything sends when the phone reconnects.",
    steps: [
      { title: "Download before you go", text: "Open the field app once online and download a project. The forms, the places list and your own planned work are kept on the phone." },
      { title: "Fill the form as designed", text: "Questions can depend on earlier answers. Forms support numbers, dates, choices, tables, repeating groups, photos, GPS and signatures, and the same rules run offline and online." },
      { title: "It sends once", text: "Finished entries wait in a queue and send when there is a signal. Sending the same entry twice stores it once, and an entry the server refuses is kept with the reason." },
      { title: "A person reviews", text: "Submissions arrive as records that wait for review before they count towards an indicator." },
    ],
    gets: ["Facility assessments with sections, scoring and a record of each visit", "Drafts saved on the phone and sent when you are ready", "Photos shrunk on the device before upload", "Offline data wiped from the phone when you sign out", "The interface in English, French, Spanish and Arabic, with Urdu and Pashto in part"],
    limit: "Open the field app once while online so the phone can keep it. A collection link for the public can take answers to simple forms, not to facility assessments.",
    faqs: [
      { q: "Does it work with no internet at all?", a: "Mostly. After you download a project, you can fill forms and record activities with no signal. Anything that needs the server, such as a first download or a review, needs a connection." },
      { q: "Can we collect photos and GPS?", a: "Yes. Photo, GPS and signature questions work offline. Photos are shrunk on the phone before they are sent." },
      { q: "Is the data safe on a lost phone?", a: "An offline pack holds the forms and places for the projects you downloaded, not records or figures, and it is wiped when you sign out." },
    ],
    articles: ["offline-data-collection-checklist"], related: ["kobotoolbox-surveycto-integration", "indicator-tracking-software"] },

  { slug: "indicator-tracking-software",
    seoTitle: "Indicator tracking software: results against targets",
    description: "Enter results in a spreadsheet-style sheet, see every indicator against its own target, by place and by group. Gaps stay gaps and rates are never added.",
    eyebrow: "Indicators and results",
    headline: "Indicator tracking that shows the gap before the donor does.",
    lede: "Enter results in a sheet you can paste into from Excel. Each indicator is judged against its own target, and a missing value is shown as missing, never as zero.",
    steps: [
      { title: "Enter or paste results", text: "A spreadsheet-style entry sheet accepts a paste from Excel. Values you cannot yet report can be marked not applicable with a reason." },
      { title: "Review before it counts", text: "Values are handed in, then verified by someone with the right role. Once a report is approved, its figures are locked." },
      { title: "By place and by group", text: "Record a figure by district or by sex and age group once, then see results on a map, in a table or in a chart." },
      { title: "Calculated indicators", text: "A ratio, total or difference is worked out from other indicators, exactly, and is shown as not measured when a part is missing." },
    ],
    gets: ["Every indicator against its own scheduled target", "Rates shown as recorded, never added together", "A calculated figure never stored, so it cannot drift", "Alerts when a value crosses a threshold you set", "Results by place on a map, with places to confirm listed"],
    faqs: [
      { q: "How does DonorDesk treat missing data?", a: "A value nobody recorded is shown as not measured. It is never turned into zero, and it is never counted in a total." },
      { q: "Can we enter data by district?", a: "Yes. Choose where an indicator is measured, for example every district. The entry form then has a box for each place, and the total is worked out for counts." },
      { q: "Can several people enter data at once?", a: "Yes. If someone else saved a row since you opened the sheet, your save is refused and tells you which rows changed, so nothing is overwritten." },
    ],
    articles: ["smart-indicators-examples", "data-quality-in-meal"], related: ["logframe-software", "evidence-and-audit-trail"] },

  { slug: "kobotoolbox-surveycto-integration",
    seoTitle: "KoboToolbox and SurveyCTO integration for results",
    description: "Bring KoboToolbox and SurveyCTO submissions into DonorDesk as records you review, then count them towards indicators and donor reports.",
    eyebrow: "Integrations",
    headline: "Bring KoboToolbox and SurveyCTO data into your results record.",
    lede: "Keep collecting with the tool your team knows. DonorDesk pulls the submissions in, checks them against the form you map, and holds them for review before they count.",
    steps: [
      { title: "Connect and map", text: "Connect a project and map its fields to a DonorDesk form by name. Your key is stored encrypted and is never shown again." },
      { title: "Check before you pull", text: "A check reads the submissions and reports what would come in without storing anything." },
      { title: "Records wait for review", text: "Each submission arrives as a pending record. Pulling the same submission again never stores it twice." },
      { title: "Count towards indicators", text: "Accepted records are counted or summed into the period their date falls in, as drafts that go through the usual review." },
    ],
    gets: ["Kobo and SurveyCTO connectors on the same form", "A refused row is reported and the pull stops before it, so nothing is skipped", "Excel imports for results, activities, places and budgets", "A form-based collection link for people outside your team"],
    limit: "Photos, select-multiple answers and repeat groups from the other tool are not brought in yet.",
    faqs: [
      { q: "Do we have to stop using KoboToolbox?", a: "No. Keep collecting with it if that suits your team. DonorDesk brings the submissions in so they can feed indicators, evidence and donor reports." },
      { q: "What if a submission does not match the form?", a: "It is reported with the reason and not stored. Fix the mapping and pull again; submissions already stored are not duplicated." },
      { q: "Is our connector key safe?", a: "It is encrypted before it is stored and is never returned to the screen." },
    ],
    articles: ["offline-data-collection-checklist"], related: ["offline-data-collection", "indicator-tracking-software"] },

  { slug: "evidence-and-audit-trail",
    seoTitle: "Evidence management and audit trail for NGO audits",
    description: "Keep evidence linked to the result it proves, with confidentiality levels, a tamper-evident audit log and approved figures that cannot change quietly.",
    eyebrow: "Evidence and audit",
    headline: "Evidence and an audit trail that stand up when the auditor asks.",
    lede: "Every file stays linked to the activity or value it proves. Every change is in a log that shows if it has been altered. Approved figures cannot move under a report.",
    steps: [
      { title: "Link it where it is made", text: "Attach a file to the activity or indicator value as you record it. Opening any figure in a report leads back to its evidence." },
      { title: "Confidential stays confidential", text: "Each file carries a level. Restricted files open only for people whose role allows it, in lists and in downloads alike." },
      { title: "A log that shows tampering", text: "Every change is recorded in an append-only audit log chained by hash, and a scheduled check reports any break." },
      { title: "Approved means locked", text: "Once a report is approved, its figures are locked. Correcting them means reopening the report, which leaves a record." },
    ],
    gets: ["Evidence review with reasons for any correction or rejection", "A file cannot be rejected or archived while an approved report cites it", "Scheduled, encrypted backups, with a restore that is tested", "Organisation-wide two-step sign-in you can require", "A full export of your data and files whenever you want it"],
    faqs: [
      { q: "Can an auditor see who changed a figure?", a: "Yes. The audit log records who changed what and when. It cannot be edited by the application, and a scheduled check reports any break in its chain." },
      { q: "Where is the data hosted?", a: "On a Contabo data centre, as listed on our security page, with the sub-processors we use named in full." },
      { q: "Is DonorDesk certified?", a: "No. DonorDesk is built to align with ISO 27001 controls but holds no certification. The security page states what is in place and what is not." },
    ],
    articles: ["data-quality-in-meal"], related: ["donor-reporting-software", "logframe-software"] },
];

export const useCaseBySlug = (slug: string): UseCasePage | undefined => USE_CASES.find((u) => u.slug === slug);
