import type { VendorId } from "./compare-data";

/**
 * One page per tool people search for an alternative to. The facts are the comparison matrix's (the vendor's own published words);
 * the two "fit" paragraphs are conclusions drawn only from the vendor's own summary in `VENDORS` and from what DonorDesk does today.
 */
export interface ComparePage {
  slug: string;
  vendor: Exclude<VendorId, "dd">;
  seoTitle: string;
  description: string;
  headline: string;
  lede: string;
  vendorFits: string;
  donordeskFits: string;
  /** Another way to use both, when there is one. */
  together?: string;
}

export const COMPARE_PAGES: readonly ComparePage[] = [
  { slug: "activityinfo", vendor: "ai",
    seoTitle: "ActivityInfo alternative: DonorDesk compared",
    description: "DonorDesk and ActivityInfo side by side, from what each publishes: price, planning, data collection, dashboards, donor reports and evidence.",
    headline: "DonorDesk or ActivityInfo? A comparison from published facts.",
    lede: "Both help organisations monitor programmes. They start from different jobs, so the useful question is which job you have.",
    vendorFits: "ActivityInfo may fit better when your main need is a configurable database for collecting, analysing and sharing data, including humanitarian coordination across many organisations. Its own site describes these uses.",
    donordeskFits: "DonorDesk fits when you run a funded programme and report on it: planning, field data, results against targets, evidence and donor reports in one record, with a free plan to start." },
  { slug: "devresults", vendor: "dr",
    seoTitle: "DevResults alternative: DonorDesk compared",
    description: "DonorDesk and DevResults compared feature by feature using each vendor's own published pages: price, set-up, indicators, maps, reports and evidence.",
    headline: "DonorDesk or DevResults? What each says about itself.",
    lede: "DevResults is a vendor-led platform for international development programmes. DonorDesk is self-serve. Here is how the two differ on the points buyers ask about.",
    vendorFits: "DevResults may fit better when you are a large programme that wants a vendor-led set-up and has budgeted for a set-up fee and an annual subscription. Its pricing page describes both.",
    donordeskFits: "DonorDesk fits when you want to create a workspace yourself in minutes, pay by plan and start free, then add donors and projects as they come." },
  { slug: "toladata", vendor: "tola",
    seoTitle: "TolaData alternative: DonorDesk compared",
    description: "DonorDesk and TolaData compared using each vendor's own published pages: plans, indicators, data collection, dashboards, reporting and evidence.",
    headline: "DonorDesk or TolaData? A side-by-side from published sources.",
    lede: "TolaData positions itself around portfolio and project impact management. DonorDesk is built around the programme and its donor reports. The table shows where they meet and where they differ.",
    vendorFits: "TolaData may fit better when you manage a portfolio of projects and want a platform positioned around portfolio and project impact management.",
    donordeskFits: "DonorDesk fits when you report to several funders on their own templates and want field data, evidence and drafts of the report in one record." },
  { slug: "kobotoolbox", vendor: "kobo",
    seoTitle: "KoboToolbox alternative or partner? DonorDesk compared",
    description: "KoboToolbox collects survey data. DonorDesk plans, tracks, proves and reports. See what each does and how Kobo submissions come into DonorDesk.",
    headline: "KoboToolbox and DonorDesk: replace it, or use both?",
    lede: "KoboToolbox is a form and survey tool. If that is all you need, keep it. If the data then has to reach a donor report, the two work well together.",
    vendorFits: "Keep KoboToolbox when you only need to collect survey data. Its documentation says it is free for humanitarian organisations.",
    donordeskFits: "DonorDesk fits when the survey is one input to a larger job: a logframe, a work plan, indicators against targets, evidence and donor reports.",
    together: "Connect a KoboToolbox project to a DonorDesk form. Submissions come in as records that wait for a person to review them, and pulling a submission again never stores it twice. Photos and repeat groups are not brought in yet." },
  { slug: "spreadsheets", vendor: "sheet",
    seoTitle: "Spreadsheets vs DonorDesk for NGO reporting",
    description: "When a spreadsheet is enough for programme monitoring and donor reports, and when it stops being enough. A plain comparison with DonorDesk.",
    headline: "Spreadsheets and email, or DonorDesk? When each is enough.",
    lede: "Most programmes start in a spreadsheet, and for one small project that can be the right answer. This page says where it stops working.",
    vendorFits: "A spreadsheet is enough when you run one small project, one person keeps the numbers and a single donor asks for a simple report.",
    donordeskFits: "DonorDesk fits once you add a second donor, a second person editing, field staff with no signal, or an auditor asking where a number came from.",
    together: "You do not have to leave Excel behind. Results, activities, places and budgets can be brought in from a spreadsheet with a template, and the entry sheet accepts a paste from Excel." },
];

export const comparePageBySlug = (slug: string): ComparePage | undefined => COMPARE_PAGES.find((p) => p.slug === slug);
