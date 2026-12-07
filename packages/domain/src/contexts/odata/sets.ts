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
} as const satisfies Record<string, ODataSetDef>;
export type ODataSetName = keyof typeof ODATA_SETS;
export const ODATA_SET_NAMES = Object.keys(ODATA_SETS) as ODataSetName[];
export const isODataSet = (v: string): v is ODataSetName => Object.hasOwn(ODATA_SETS, v);
export const DEFAULT_PAGE_SIZE = 1000;
export const MAX_PAGE_SIZE = 5000;
