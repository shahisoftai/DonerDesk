import type { ApiScope } from "../integrations/api-key.js";

/**
 * What the OData feed offers (Phase 70): three read-only tables for Power BI, Excel and other tools that read an OData v4 feed. One row of the
 * table below is one entity set; the metadata document, the row shapes and the permission each one needs all come from it.
 */
export type EdmType = "Edm.String" | "Edm.Double" | "Edm.Boolean" | "Edm.Date";
export interface ODataProperty { name: string; type: EdmType; /** Part of the row's identity: never empty. */ key?: boolean }
export interface ODataSetDef { name: string; entity: string; scope: ApiScope; /** Rows are read per project, and may be narrowed to one with $filter=ProjectId eq '…'. */ perProject: boolean; props: ReadonlyArray<ODataProperty> }

const s = (name: string, key?: boolean): ODataProperty => ({ name, type: "Edm.String", ...(key ? { key } : {}) });
const n = (name: string): ODataProperty => ({ name, type: "Edm.Double" });
const b = (name: string): ODataProperty => ({ name, type: "Edm.Boolean" });
const d = (name: string): ODataProperty => ({ name, type: "Edm.Date" });

export const ODATA_SETS = {
  Projects: { name: "Projects", entity: "Project", scope: "projects:read", perProject: false, props: [s("ProjectId", true), s("Code"), s("Title"), s("Donor"), s("Country"), s("Sector"), s("Status"), d("StartDate"), d("EndDate")] },
  Indicators: { name: "Indicators", entity: "Indicator", scope: "indicators:read", perProject: true, props: [s("IndicatorId", true), s("ProjectId"), s("Code"), s("Name"), s("Level"), s("Type"), s("Unit"), n("Baseline"), n("Target"), b("IsRate"), b("LowerIsBetter")] },
  IndicatorValues: { name: "IndicatorValues", entity: "IndicatorValue", scope: "indicators:read", perProject: true, props: [
    s("IndicatorId", true), s("PeriodId", true), s("ProjectId"), s("IndicatorCode"), s("IndicatorName"), s("Unit"), s("PeriodLabel"), d("PeriodStart"), d("PeriodEnd"),
    n("PeriodValue"), n("CumulativeValue"), n("Target"), s("Status"), b("NotApplicable"), b("IsRate"),
  ] },
  // Phase 72.11: the organisation's own lists, as three flat tables that need no knowledge of any list in advance. Not per project; the key must be allowed to read lists.
  Lists: { name: "Lists", entity: "RecordList", scope: "lists:read", perProject: false, props: [s("ListId", true), s("Name"), s("Noun"), n("Questions")] },
  ListEntries: { name: "ListEntries", entity: "ListEntry", scope: "lists:read", perProject: false, props: [s("EntryId", true), s("ListId"), s("ListName"), s("Label"), s("State"), n("Version"), s("UpdatedAt")] },
  /** One row per answered question of an entry (several rows for a multiple answer). A question nobody answered has no row: never a row of 0. */
  ListAnswers: { name: "ListAnswers", entity: "ListAnswer", scope: "lists:read", perProject: false, props: [
    s("EntryId", true), s("QuestionKey", true), n("Position"), s("ListId"), s("ListName"), s("Question"), s("Type"), s("Text"), n("Number"), d("Date"), b("YesNo"), s("LinkedEntryId"),
  ] },
  // Phase 74.4: a form's accepted records, as two flat tables (the same columns a share link may draw: figures, choices, dates; never free text, positions, files or people).
  Forms: { name: "Forms", entity: "CollectionForm", scope: "forms:read", perProject: false, props: [s("FormId", true), s("ProjectId"), s("Name"), n("Columns")] },
  /** One row per answered column of a record. A question nobody answered has no row: never a row of 0. */
  FormAnswers: { name: "FormAnswers", entity: "FormAnswer", scope: "forms:read", perProject: false, props: [
    s("FormId", true), { name: "Row", type: "Edm.Double", key: true }, s("ColumnId", true), s("FormName"), s("Question"), s("Kind"), s("Text"), n("Number"), d("Date"), b("YesNo"),
  ] },
} as const satisfies Record<string, ODataSetDef>;
export type ODataSetName = keyof typeof ODATA_SETS;
export const ODATA_SET_NAMES = Object.keys(ODATA_SETS) as ODataSetName[];
export const isODataSet = (v: string): v is ODataSetName => Object.hasOwn(ODATA_SETS, v);
export const DEFAULT_PAGE_SIZE = 1000;
export const MAX_PAGE_SIZE = 5000;
