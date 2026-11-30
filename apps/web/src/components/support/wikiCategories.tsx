import type { WikiCategory } from "./WikiLayout";

const GettingStartedIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
  </svg>
);

const HowToIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
  </svg>
);

const TroubleshootingIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z" />
  </svg>
);

const AdvancedIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 011.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.56.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.893.149c-.425.07-.765.383-.93.78-.165.398-.143.854.107 1.204l.527.738c.32.447.269 1.06-.12 1.45l-.774.773a1.125 1.125 0 01-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.397.165-.71.505-.781.929l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.165-.854-.142-1.204.108l-.738.527c-.447.32-1.06.269-1.45-.12l-.773-.774a1.125 1.125 0 01-.12-1.45l.527-.737c.25-.35.272-.806.108-1.204-.165-.397-.505-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143-.854-.107-1.204l-.527-.738a1.125 1.125 0 01.12-1.45l.773-.773a1.125 1.125 0 011.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.929l.15-.894z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const BillingIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
  </svg>
);

const ReportWritingIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
  </svg>
);

export const WIKI_CATEGORIES: WikiCategory[] = [
  {
    name: "Getting Started",
    slug: "getting-started",
    icon: <GettingStartedIcon />,
    description: "Everything you need to go from zero to your first donor report.",
    accentColor: "brand",
    articles: [
      { title: "Getting Started Overview", description: "Your complete first-time guide to DonorDesk.", href: "/support/getting-started" },
      { title: "What is DonorDesk?", description: "What DonorDesk is, who it's for, and how it helps.", href: "/support/getting-started/what-is-donordesk" },
      { title: "Key Concepts and Terminology", description: "Understand logframes, indicators, evidence, and more.", href: "/support/getting-started/key-concepts" },
      { title: "Understanding Projects", description: "What a project is and how to structure one.", href: "/support/getting-started/understanding-projects" },
      { title: "Understanding Logframes", description: "Goal, outcome, output, activity — the hierarchy explained.", href: "/support/getting-started/understanding-logframes" },
      { title: "Understanding Indicators", description: "What indicators are and how to define them.", href: "/support/getting-started/indicators-and-targets" },
      { title: "The Sector Library", description: "Ready-made results and indicators for each sector, and how to choose from them.", href: "/support/getting-started/sector-library" },
      { title: "Dashboards and Infographics", description: "Build a live dashboard or a shareable infographic: place anything freely, show your numbers, add pictures.", href: "/support/getting-started/dashboards-and-infographics" },
      { title: "Understanding Activities", description: "Field updates that document what your team did.", href: "/support/getting-started/understanding-activities" },
      { title: "Understanding Evidence", description: "Evidence types, verification, and what counts.", href: "/support/getting-started/understanding-evidence" },
      { title: "Understanding Reporting Periods", description: "How to structure your reporting over time.", href: "/support/getting-started/understanding-reporting-periods" },
      { title: "Understanding Compliance Checklist", description: "How the live checklist keeps you on track.", href: "/support/getting-started/understanding-compliance-checklist" },
      { title: "Understanding Report Sections", description: "How DonorDesk structures a donor report.", href: "/support/getting-started/report-sections" },
      { title: "Understanding Report Statuses", description: "DRAFT, IN REVIEW, APPROVED, SUBMITTED — what they mean.", href: "/support/getting-started/report-statuses" },
      { title: "Understanding Report Readiness", description: "The readiness score and what it measures.", href: "/support/getting-started/report-readiness" },
      { title: "Understanding the Reporting Workflow", description: "The end-to-end reporting cycle from planning to submission.", href: "/support/getting-started/reporting-workflow" },
      { title: "Understanding Audit Logs", description: "What gets tracked and why it matters.", href: "/support/getting-started/understanding-audit-logs" },
      { title: "Donor Templates", description: "What a donor template is and why it matters.", href: "/support/getting-started/donor-templates" },
      { title: "Evidence Verification", description: "How verification states work.", href: "/support/getting-started/evidence-verification" },
      { title: "Logframe Hierarchy", description: "Goal → Outcome → Output → Activity explained.", href: "/support/getting-started/logframe-hierarchy" },
      { title: "Storage and File Management", description: "Local storage, Google Drive, and R2.", href: "/support/getting-started/storage-file-management" },
      { title: "AI in DonorDesk", description: "How AI assists report drafting in DonorDesk.", href: "/support/getting-started/ai-in-donordesk" },
      { title: "Data Security", description: "How DonorDesk protects your data.", href: "/support/getting-started/data-security" },
      { title: "User Roles and Permissions", description: "The seven roles and a full table of what each can do.", href: "/support/getting-started/user-roles-and-permissions" },
      { title: "DonorDesk Pricing Plans", description: "Starter, Team, Growth, Enterprise — what's included.", href: "/support/getting-started/donor-desk-pricing-plans" },
    ],
  },
  {
    name: "How-To Guides",
    slug: "how-to",
    icon: <HowToIcon />,
    description: "Step-by-step instructions for every key task.",
    accentColor: "cyan",
    articles: [
      { title: "How to Log In", description: "Sign in to your DonorDesk workspace.", href: "/support/how-to/log-in" },
      { title: "How to Create an Account", description: "Create your DonorDesk account step by step.", href: "/support/how-to/create-an-account" },
      { title: "How to Change Your Password", description: "Update your account password.", href: "/support/how-to/change-your-password" },
      { title: "How to Set Up a New Organisation", description: "Configure your workspace from scratch.", href: "/support/how-to/set-up-new-organisation" },
      { title: "How to Find Your Way Around", description: "The Version 4.000 layout: left menu, project tabs, settings, search, and where everything moved.", href: "/support/how-to/find-your-way-around" },
      { title: "How to Create a Project", description: "Build a new project with the project wizard.", href: "/support/how-to/create-a-project" },
      { title: "How to Create a Reporting Period", description: "Start a report cycle for a ready project.", href: "/support/how-to/create-a-reporting-period" },
      { title: "Project Walkthrough: Creation to Closing", description: "Every step of a project in order, with who does it and a link to the detailed article.", href: "/support/how-to/project-walkthrough" },
      { title: "How to Run a Reporting Month", description: "The whole routine on one page, from activities to export, with links to every step.", href: "/support/how-to/run-a-reporting-month" },
      { title: "How to Create the Closing Report", description: "Guided final report: what is ready, what is left, and one button to start.", href: "/support/how-to/create-the-closing-report" },
      { title: "How to Review and Accept Activities", description: "Accept one or many, ask for changes, resubmit, and withdraw duplicates.", href: "/support/how-to/review-and-accept-activities" },
      { title: "How to Fix, Move or Remove an Indicator", description: "Correct a wrong parent, typo or breakdown setting without rebuilding.", href: "/support/how-to/fix-or-remove-an-indicator" },
      { title: "How to Change a Report's Template", description: "See which template a report uses and switch it before approval.", href: "/support/how-to/change-a-reports-template" },
      { title: "How to Build a Logframe", description: "Structure goals, outcomes, outputs, and activities.", href: "/support/how-to/build-logframe" },
      { title: "How to Upload a Donor Template", description: "Upload and parse a funder template.", href: "/support/how-to/upload-donor-template" },
      { title: "How to Update Indicator Values", description: "Enter and update indicator results.", href: "/support/how-to/update-indicator-values" },
      { title: "How to Record a Number, Activity, File or Expense", description: "The Record button: the quickest way to enter one thing by hand.", href: "/support/how-to/record-data" },
      { title: "How to Bring in Data", description: "Find the right import for your file; every row is checked first.", href: "/support/how-to/bring-in-data" },
      { title: "How to Log Activities", description: "Record programme activities as they happen.", href: "/support/how-to/log-activities" },
      { title: "How to Dictate Instead of Typing", description: "Speak your text with the microphone button.", href: "/support/how-to/dictate-instead-of-typing" },
      { title: "How to Work Offline and Take Photos", description: "Capture photos and finish activities without a signal.", href: "/support/how-to/work-offline-and-take-photos" },
      { title: "How to Upload Evidence", description: "Add documents and evidence to your project.", href: "/support/how-to/upload-evidence" },
      { title: "How to Use Home and the Inbox", description: "Your overview, the Portfolio tab and your queue of work across projects.", href: "/support/how-to/use-the-dashboard" },
      { title: "How to Track Every Report and Find Your Downloads", description: "The Reports pipeline across projects and the Download Center.", href: "/support/how-to/track-reports-and-downloads" },
      { title: "How to Track Money in the Finance Tab", description: "Funding, budget, expenses, approval and imports.", href: "/support/how-to/use-the-finance-tab" },
      { title: "How to Set Up Finance for Your Organisation", description: "Currencies, funders, exchange rates and second-person approval.", href: "/support/how-to/set-up-finance-for-your-organisation" },
      { title: "How to Set Up Your Places List", description: "One list of places for every project and map.", href: "/support/how-to/set-up-your-places-list" },
      { title: "How to Write Your Organisation's Starting Answers", description: "Your own defaults for the project wizard, by sector.", href: "/support/how-to/write-your-own-starting-answers" },
      { title: "How to Search and Jump Anywhere", description: "Ctrl K finds projects, files and pages and runs actions; filters on the lists.", href: "/support/how-to/search-projects-and-evidence" },
      { title: "How to Invite Team Members", description: "Add colleagues to your workspace.", href: "/support/how-to/invite-team-members" },
      { title: "How to Manage Team Roles and Permissions", description: "Control access with roles.", href: "/support/how-to/manage-team-roles-permissions" },
      { title: "How to Manage Billing and Subscription", description: "View plan, change tier, cancel.", href: "/support/how-to/manage-billing-subscription" },
      { title: "How to Export Reports", description: "Generate PDF, DOCX, XLSX, and ZIP exports.", href: "/support/how-to/export-reports" },
      { title: "How to Generate an AI Report Draft", description: "Use AI to draft donor report sections.", href: "/support/how-to/generate-ai-report-draft" },
      { title: "How to Tell the Story and Add Report Inputs", description: "Give the AI the context the numbers cannot.", href: "/support/how-to/tell-the-story-and-add-inputs" },
      { title: "How to Use the Report Editor", description: "Outline, inspector, statements and the primary button.", href: "/support/how-to/use-the-report-editor" },
      { title: "How to Use the Data Center", description: "See every month in one sheet, download or import it as Excel/CSV, and build charts.", href: "/support/how-to/use-the-data-center" },
      { title: "How to Add a Chart to a Report", description: "Build a chart from your data, choose colours, and put it in a section.", href: "/support/how-to/add-a-chart-to-a-report" },
      { title: "How to Reopen an Approved Report", description: "Change a report after approval, then approve it again.", href: "/support/how-to/reopen-an-approved-report" },
      { title: "How to Review and Approve Reports", description: "Move reports through the approval workflow.", href: "/support/how-to/review-and-approve-reports" },
      { title: "How to Use the Audit Trail", description: "Track every change made to your data.", href: "/support/how-to/use-the-audit-trail" },
      { title: "How to Use Comments and Feedback", description: "Leave comments on report sections.", href: "/support/how-to/use-comments-feedback" },
      { title: "How to Personalise Your Workspace", description: "Bookmarks, dark mode, language, Arrange Home and email choices.", href: "/support/how-to/personalise-your-workspace" },
      { title: "How to Use Notifications (Inbox Updates)", description: "The bell, Inbox Updates and the optional morning email.", href: "/support/how-to/use-the-notification-system" },
      { title: "How to Use Compliance Checklist", description: "Resolve checklist items before export.", href: "/support/how-to/use-compliance-checklist" },
      { title: "How to Use Bulk Actions", description: "Apply changes to multiple records at once.", href: "/support/how-to/use-bulk-actions" },
      { title: "How to Connect Google Drive", description: "Link Google Drive as primary storage.", href: "/support/how-to/connect-google-drive" },
      { title: "How to Import from Google Sheets", description: "Import indicator data from Sheets.", href: "/support/how-to/import-from-google-sheets" },
      { title: "How to Change Organisation Profile", description: "Update your organisation's details.", href: "/support/how-to/change-organisation-profile" },
      { title: "How to Archive a Project", description: "Archive completed or paused projects.", href: "/support/how-to/archive-a-project" },
      { title: "How to Turn On Two-Step Sign-In", description: "Add an authenticator app to your sign-in, with recovery codes.", href: "/support/how-to/turn-on-two-step-sign-in" },
      { title: "How to Set a Target Schedule", description: "Judge each period against the target due by then.", href: "/support/how-to/set-a-target-schedule" },
      { title: "How to Check Your Portfolio", description: "See every project you can see, the ones needing you first.", href: "/support/how-to/check-your-portfolio" },
      { title: "How to Match the Indicators a Donor Asks For", description: "Link each donor requirement to your own indicator.", href: "/support/how-to/match-donor-indicators" },
      { title: "How to Review Evidence", description: "Verify, ask for a correction, reject, archive or bring back a file.", href: "/support/how-to/review-evidence" },
      { title: "How to Use Comment Threads", description: "Reply under a comment, resolve it, and reopen it.", href: "/support/how-to/use-comment-threads" },
      { title: "How to Get a Management Report", description: "One page per project, with a spreadsheet download.", href: "/support/how-to/get-a-management-report" },
      { title: "How to Record a Change of Plan", description: "Write down what changed, why, and what it did to the results.", href: "/support/how-to/record-a-change-of-plan" },
      { title: "How to Read a Scanned Document", description: "Upload a scanned PDF or photo and check the text it reads.", href: "/support/how-to/read-a-scanned-document" },
      { title: "How to Plan Your Activities", description: "Plan work ahead with dates and leads, repeat it, and show or hide planning per project.", href: "/support/how-to/plan-your-activities" },
      { title: "How to Use the Timeline", description: "See the plan on a calendar, move dates by drag or keyboard, and say why.", href: "/support/how-to/use-the-timeline" },
      { title: "How to Use My Week", description: "Your own planned work for the week, including offline.", href: "/support/how-to/use-my-week" },
      { title: "How to Import Your Plan", description: "Bring a work plan in from a spreadsheet; one bad row blocks the import and is named.", href: "/support/how-to/import-your-plan" },
      { title: "How to Ask for Work and Use the Inbox", description: "Send a request to one person and see everything you have to do in one place (the Inbox replaces My Work).", href: "/support/how-to/ask-for-work-and-use-my-work" },
      { title: "How to Record a Problem or a Risk", description: "Keep a short list of what could go wrong, who owns it and when to look again.", href: "/support/how-to/record-problems-and-risks" },
      { title: "How to Comment, and What Files We Will Need Means", description: "Comment where the work is and see which files an activity will need.", href: "/support/how-to/add-comments-and-ask-for-files" },
      { title: "How to Log Progress and Finish an Activity", description: "Record progress on a planned activity and finish it in one step, even offline.", href: "/support/how-to/log-progress-and-finish-an-activity" },
      { title: "How to Track Dependencies, Budget, People Reached and Workload", description: "Order the work, follow spending against the clock and see who you reached.", href: "/support/how-to/track-dependencies-budget-and-people-reached" },
      { title: "How to Add Fields, Use Automatic Reminders and Change Many Activities", description: "Custom fields, automatic reminders and bulk changes on the plan.", href: "/support/how-to/add-fields-and-automatic-reminders" },
      { title: "How to Choose the Areas a Project Works In", description: "Plan, Where we work: tick areas, add points like a camp or clinic, and confirm typed places.", href: "/support/how-to/choose-where-you-work" },
      { title: "How to Keep Details About Your Facilities", description: "Choose the details kept about each clinic, school or water point, fill them in, and send a spreadsheet back.", href: "/support/how-to/keep-details-about-your-facilities" },
      { title: "How to Record a Figure for Each Place (and Get a Map)", description: "Turn on record by place so the Record panel asks one number per place and the map has figures to draw.", href: "/support/how-to/record-figures-by-place" },
      { title: "How to Run a Facility Assessment (or Any Long Checklist)", description: "Data, Forms: sections, tables and repeats, give facilities to assessors, fill offline with drafts, score and compare visits.", href: "/support/how-to/run-a-facility-assessment" },
      { title: "How to Do Your Field Work on Your Phone", description: "For field officers: download once, open your given facilities from Home, fill forms and take photos with or without signal.", href: "/support/how-to/do-your-field-work-on-your-phone" },
      { title: "How to See Your Work on a Map", description: "Plan page Map view and the Where we work card on the project Overview.", href: "/support/how-to/see-your-work-on-a-map" },
      { title: "How to Use the Maps Explorer", description: "Results by place: shading, periods, ground, layers, overlays and movements.", href: "/support/how-to/use-the-maps-explorer" },
      { title: "How to Pin a Place on the Map", description: "Place a location the map does not know by hand.", href: "/support/how-to/pin-a-place-on-the-map" },
      { title: "How to Analyse Places on a Map", description: "Rings of N km, the nearest health facility and the people living nearby.", href: "/support/how-to/analyse-places-on-a-map" },
      { title: "How to Use Context Layers on a Map", description: "Population, health facilities, settlements and your own imagery.", href: "/support/how-to/use-context-layers-on-a-map" },
      { title: "How to Download Places and Map Results", description: "CSV and GeoJSON for spreadsheets and GIS tools, and through the API.", href: "/support/how-to/download-places-and-map-results" },
      { title: "How to Keep a Map for Offline Use", description: "A street map of your country on the phone, for work without a signal.", href: "/support/how-to/keep-a-map-for-offline-use" },
      { title: "How to Upload Your Own Map Boundaries", description: "Use your organisation's own boundaries as the base map.", href: "/support/how-to/upload-your-own-map-boundaries" },
      { title: "How to Make an Infographic", description: "Start a one-page design from a template; it stores layout, never data.", href: "/support/how-to/make-an-infographic" },
      { title: "How to Check an Infographic Before You Publish It", description: "The Design check: what blocks publishing and what only warns.", href: "/support/how-to/check-an-infographic" },
      { title: "How to Approve and Publish an Infographic", description: "Publish an immutable export as PNG, PDF or SVG.", href: "/support/how-to/approve-and-publish-an-infographic" },
      { title: "How to Use the Visual Studio", description: "One place for designs, charts, maps, templates and alerts, with drill, motion and email updates.", href: "/support/how-to/use-the-visual-studio" },
      { title: "How to Bring In Your Own Table and Chart It", description: "Datasets: upload a sheet, check its columns and places, then chart, map and slice it on a dashboard.", href: "/support/how-to/use-datasets" },
      { title: "How to Save, Version and Reuse a Chart", description: "Keep a chart's settings, restore an earlier version and share it with the project.", href: "/support/how-to/save-and-reuse-a-chart" },
      { title: "How to Build a Table of Results with Data Tables", description: "Data tables (the old Report builder): ask a question of your indicator data, save it, download it as CSV or put it on a dashboard.", href: "/support/how-to/use-the-report-builder" },
      { title: "How to Draw Distribution, Flow and Composition Charts", description: "Beeswarm, violin, ridgeline, marimekko, alluvial, chord, parliament and more: what each needs.", href: "/support/how-to/make-special-charts" },
      { title: "How to Animate a Chart or a Figure", description: "Fade, rise, count up, and play a bar race through the periods.", href: "/support/how-to/animate-a-chart-or-figure" },
      { title: "How to Add Tiles, Maps, Lists and Notes to a Dashboard", description: "Number tiles, indicator tiles, maps, project lists and text, and how to change them in place.", href: "/support/how-to/add-tiles-to-a-dashboard" },
      { title: "How to Start from a Template or a Sector Starter", description: "Pick a ready layout, map its roles to your indicators and get a headline row.", href: "/support/how-to/start-a-dashboard-from-a-template" },
      { title: "How to Filter, Drill, Present and Print a Dashboard", description: "Narrow by period, place, group or status; go full screen, print or download a picture.", href: "/support/how-to/filter-and-present-a-dashboard" },
      { title: "How to Share, Embed and Email a Dashboard or Infographic", description: "Links, embeds, kept copies, scheduled copies and email updates.", href: "/support/how-to/share-and-embed-a-design" },
      { title: "How to Set Up an Alert on an Indicator", description: "Be told once when an indicator crosses a limit.", href: "/support/how-to/set-up-a-data-alert" },
      { title: "How to Pin a Dashboard and Arrange Your Home Page", description: "Pin up to 12 dashboards, see features your organisation picked, and reorder Home.", href: "/support/how-to/pin-dashboards-and-arrange-home" },
      { title: "How to Record Movements Between Places for a Flow Map", description: "Record what moves from one place to another, and draw it.", href: "/support/how-to/record-movements-between-places" },
      { title: "How to Edit a Design: Selection, Commands and Shortcuts", description: "Select several blocks, arrange them, copy and paste, use the command palette and undo.", href: "/support/how-to/work-with-the-canvas-editor" },
      { title: "How to Choose Themes, Fonts, Shapes and Icons", description: "Change the look of a design and how it prints.", href: "/support/how-to/choose-a-look-for-a-design" },
      { title: "How to Make an Infographic in French, Spanish or Arabic", description: "Choose the language of a design; Arabic reads right to left.", href: "/support/how-to/change-the-language-of-an-infographic" },
      { title: "How to Put an Infographic in a Report", description: "Insert a snapshot of a design into a report section.", href: "/support/how-to/add-an-infographic-to-a-report" },
      { title: "How to Share an Infographic With a Link", description: "Share one published export with a link that expires and can be revoked.", href: "/support/how-to/share-an-infographic" },
      { title: "How to Get Headline and Key-Message Suggestions", description: "Suggestions from your own records; optional AI wording is labelled and never saved by itself.", href: "/support/how-to/get-wording-suggestions" },
      { title: "How to Collect Answers with a Form", description: "Build a form, share it, review records and turn accepted ones into indicator totals.", href: "/support/how-to/collect-answers-with-a-form" },
      { title: "How to Use the Field App Without a Connection", description: "Download a project, fill forms and take photos offline, then send when connected.", href: "/support/how-to/use-the-field-app-offline" },
      { title: "How to Bring In KoboToolbox or SurveyCTO Submissions", description: "Connect a form so its submissions arrive as records waiting for review.", href: "/support/how-to/bring-in-kobotoolbox-or-surveycto-submissions" },
      { title: "How to Build and Style a Chart in the Chart Studio", description: "50 chart types, 40 themes, and options for every part of a chart; click a part to edit it.", href: "/support/how-to/use-the-chart-studio" },
      { title: "How to Make and Share a Dashboard", description: "Pin charts to a dashboard, arrange them and share by link or embed.", href: "/support/how-to/make-a-dashboard" },
      { title: "How to Ask a Question About a Project", description: "Ask in plain words; each sentence of the answer cites its records.", href: "/support/how-to/ask-a-question-about-a-project" },
      { title: "How to Connect API Keys, Webhooks and AI Assistants", description: "Read-only API keys, signed webhooks and the MCP server.", href: "/support/how-to/connect-api-keys-webhooks-and-ai-assistants" },
      { title: "How to Require Two-Step Sign-In for Everyone", description: "Administrators can require two-step sign-in organisation-wide.", href: "/support/how-to/require-two-step-sign-in" },
      { title: "How to Change the Language of the Screens", description: "English, French, Spanish and Arabic.", href: "/support/how-to/change-the-interface-language" },
      { title: "How to Set Up Programmes and Grants", description: "Group projects under programmes and grants.", href: "/support/how-to/set-up-programmes-and-grants" },
      { title: "How to See the History of Your Results Framework", description: "Every change to the framework is kept as a version.", href: "/support/how-to/see-framework-history" },
      { title: "How to Invite an Outside Partner", description: "Give a partner access to named projects only.", href: "/support/how-to/invite-an-outside-partner" },
      { title: "How to Take Your Data with You", description: "Export everything your organisation holds.", href: "/support/how-to/take-your-data-with-you" },
      { title: "How to Meet Your Donor's Requirements", description: "See a donor's requirements against your project.", href: "/support/how-to/meet-donor-requirements" },
      { title: "How to Fix a File That Could Not Be Read", description: "What to do when a file's words could not be read.", href: "/support/how-to/fix-a-file-that-could-not-be-read" },
      { title: "How to Onboard a Team Member", description: "Bring a new team member up to speed.", href: "/support/how-to/onboard-team-member" },
      { title: "How to Prepare for a Donor Visit", description: "Get ready for a donor monitoring visit.", href: "/support/how-to/prepare-for-donor-visit" },
      { title: "How to Use the Academy Tour", description: "Guided tour and demo project for learning.", href: "/support/how-to/use-the-academy-tour" },
    ],
  },
  {
    name: "Troubleshooting",
    slug: "troubleshooting",
    icon: <TroubleshootingIcon />,
    description: "Solve common problems quickly.",
    accentColor: "rose",
    articles: [
      { title: "Troubleshooting Login Issues", description: "Can't log in? Find solutions here.", href: "/support/troubleshooting/login-issues" },
      { title: "Troubleshooting Account Access", description: "Locked out, 2FA issues, account recovery.", href: "/support/troubleshooting/account-access" },
      { title: "Troubleshooting Billing Issues", description: "Payment failures, invoices, and plan changes.", href: "/support/troubleshooting/billing-issues" },
      { title: "Troubleshooting Browser Performance", description: "Slow pages, crashes, and display issues.", href: "/support/troubleshooting/browser-performance" },
      { title: "Troubleshooting Data Recovery", description: "Recover lost or deleted data.", href: "/support/troubleshooting/data-recovery" },

      { title: "Troubleshooting Project Setup", description: "Problems creating or configuring projects.", href: "/support/troubleshooting/project-setup" },
      { title: "Troubleshooting Logframe Issues", description: "Logframe errors and missing data.", href: "/support/troubleshooting/logframe-issues" },
      { title: "Troubleshooting Indicator Data", description: "Indicator value problems and missing data.", href: "/support/troubleshooting/indicator-data" },
      { title: "Troubleshooting Evidence Upload", description: "Upload failures and format issues.", href: "/support/troubleshooting/evidence-upload" },
      { title: "Troubleshooting Report Generation", description: "AI draft failures and missing content.", href: "/support/troubleshooting/report-generation" },
      { title: "Troubleshooting Export Issues", description: "PDF, DOCX, XLSX export problems.", href: "/support/troubleshooting/export-issues" },
      { title: "Troubleshooting Storage Issues", description: "Storage limits and missing files.", href: "/support/troubleshooting/storage-issues" },
      { title: "Troubleshooting Dashboard Loading", description: "Dashboard won't load or shows errors.", href: "/support/troubleshooting/dashboard-loading" },
      { title: "Troubleshooting Compliance Checklist", description: "Checklist not updating or items stuck.", href: "/support/troubleshooting/compliance-checklist" },
      { title: "Troubleshooting AI Report Generation", description: "AI not generating or returning errors.", href: "/support/troubleshooting/ai-report-generation" },
    ],
  },
  {
    name: "Advanced Features",
    slug: "advanced-features",
    icon: <AdvancedIcon />,
    description: "APIs, webhooks, automation, and integrations.",
    accentColor: "violet",
    articles: [
      { title: "Advanced Features Overview", description: "A map of everything beyond the basics.", href: "/support/advanced-features" },
      { title: "Data Import and Export", description: "Excel, CSV and Google Sheets imports; report and evidence exports.", href: "/support/advanced-features/data-import-export" },
      { title: "Multiple Donors", description: "Project-per-grant, template reuse and cross-project views.", href: "/support/advanced-features/multiple-donors" },
      { title: "AI Settings", description: "AI on/off, credits, own provider, and AI Writing Style.", href: "/support/advanced-features/ai-settings" },
      { title: "Compliance Automation", description: "How checks, gaps and the report gate stay current.", href: "/support/advanced-features/compliance-automation" },
      { title: "Roles and Permissions", description: "How roles interact with projects, seats and approvals.", href: "/support/advanced-features/roles-and-permissions" },
      { title: "Team Management", description: "Invite, assign, change roles and offboard.", href: "/support/advanced-features/team-management" },
      { title: "Imported vs. Linked Data", description: "Understand linked Drive files vs imported records.", href: "/support/advanced-features/imported-vs-linked-data" },
      { title: "Templates", description: "Tips for extraction, review, versions and donor-native output.", href: "/support/advanced-features/templates" },
      { title: "Daily Summary and Reminders", description: "One summary a day, one escalation, and your email setting.", href: "/support/reference-daily-summary-and-reminders" },
      { title: "AI Usage and Estimated Cost", description: "Where AI use is counted and how its cost is estimated.", href: "/support/reference-ai-usage-and-cost" },
      { title: "Locked Figures and Reopening a Report", description: "Why approved figures do not change and how to correct them.", href: "/support/reference-report-locks-and-reopening" },
      { title: "Passwords and Sign-in Lockout", description: "Password rules and what happens after failed sign-ins.", href: "/support/reference-sign-in-passwords-and-lockout" },
    ],
  },
  {
    name: "Account & Billing",
    slug: "account-billing",
    icon: <BillingIcon />,
    description: "Plans, invoices, payments, and cancellations.",
    accentColor: "emerald",
    articles: [
      { title: "Invoices", description: "Understanding and downloading your invoices.", href: "/support/account-billing/invoices" },
      { title: "Plans and Limits", description: "What each plan includes and its limits.", href: "/support/account-billing/plans-and-limits" },
    ],
  },
  {
    name: "Security & Privacy",
    slug: "security-privacy",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-4 w-4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
      </svg>
    ),
    description: "Data protection, GDPR compliance, and security best practices.",
    accentColor: "amber",
    articles: [
      { title: "Security Best Practices", description: "How to keep your DonorDesk account secure.", href: "/support/security-privacy/security-best-practices" },
      { title: "Data Handling", description: "How DonorDesk collects, stores, and uses your data.", href: "/support/security-privacy/data-handling" },
      { title: "GDPR Compliance", description: "Your rights under GDPR and how DonorDesk complies.", href: "/support/security-privacy/gdpr-compliance" },
      { title: "How Your Data Is Stored with Google Drive", description: "What stays in your Drive and what DonorDesk keeps.", href: "/support/security-privacy/google-drive-data" },
    ],
  },
  {
    name: "Report Writing Skills",
    slug: "report-writing-skills",
    icon: <ReportWritingIcon />,
    description: "Master the art of writing clear, credible, and compelling donor reports.",
    accentColor: "blue",
    articles: [
      { title: "Report Writing Fundamentals", description: "The anatomy of a strong donor report — structure, style, and what makes reports succeed.", href: "/support/report-writing-skills/report-writing-fundamentals" },
      { title: "Indicators & Evidence", description: "Transform raw indicator data into credible, evidence-backed narratives.", href: "/support/report-writing-skills/indicators-evidence" },
      { title: "Writing Clearly for Donors", description: "Style, tone, and structure for professional donor communications.", href: "/support/report-writing-skills/writing-clearly" },
      { title: "Structuring Your Narrative", description: "Build compelling analytical narratives with the CAO framework.", href: "/support/report-writing-skills/narrative-structure" },
      { title: "UNHCR Reporting", description: "Requirements, themes, and format for UNHCR-funded programmes.", href: "/support/report-writing-skills/unhcr-reporting" },
      { title: "DG ECHO Reporting", description: "RBM approach, logframe alignment, and DG ECHO's humanitarian principles.", href: "/support/report-writing-skills/dg-echo" },
      { title: "USAID Reporting", description: "ADS, MEL, QPR format, and USAID's cross-cutting requirements.", href: "/support/report-writing-skills/usaid-reporting" },
      { title: "Global Fund Reporting", description: "PUDR, dual track financing, and Global Fund's results framework.", href: "/support/report-writing-skills/global-fund" },
      { title: "GCF Reporting", description: "RMF, ESS compliance, and the Green Climate Fund's requirements.", href: "/support/report-writing-skills/gcf-reporting" },
      { title: "FCDO and Bilateral Donors", description: "Logframes, VfM analysis, and bilateral donor best practices.", href: "/support/report-writing-skills/fcdo-bilateral" },
      { title: "EU Grants Reporting", description: "NDICI, the 12 mandatory indicators, and EU financial rules.", href: "/support/report-writing-skills/eu-grants" },
      { title: "Gates Foundation Reporting", description: "Private foundation dynamics, milestones, and outcome storytelling.", href: "/support/report-writing-skills/gates-foundation" },
      { title: "Pre-Report Checklist", description: "Use before every submission to catch errors and ensure completeness.", href: "/support/report-writing-skills/pre-report-checklist" },
      { title: "Donor Comparison Table", description: "Quick-reference guide comparing all major donor frameworks.", href: "/support/report-writing-skills/donor-comparison" },
      { title: "Evidence Inventory Guide", description: "How to organise, assess, and maintain evidence throughout the project.", href: "/support/report-writing-skills/evidence-inventory" },
      { title: "Report Writing Glossary", description: "Definitions of all key terms used in donor reporting.", href: "/support/report-writing-skills/glossary" },
    ],
  },
];

