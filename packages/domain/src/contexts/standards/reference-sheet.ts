import { labelFor, REGISTRIES, type IndicatorMapping } from "./registries.js";

/** What an indicator reference sheet reads from an indicator. Structural, so the domain does not depend on how indicators are stored. */
export interface SheetIndicator {
  code: string; name: string; description?: string | null; type?: string | null; unit?: string | null; direction?: string | null; frequency?: string | null;
  baseline?: string | number | null; target?: string | number | null; dataSource?: string | null; method?: string | null; ownerName?: string | null; disaggregation?: ReadonlyArray<string>;
}
export interface ReferenceSheetRow { label: string; value: string }

const text = (v: string | number | null | undefined) => (v === null || v === undefined || String(v).trim() === "" ? "Not stated" : String(v).trim());

/** The indicator's own fields laid out as a reference sheet. A field not recorded reads "Not stated"; nothing is filled in on the project's behalf. */
export function indicatorReferenceSheet(i: SheetIndicator, mappings: ReadonlyArray<IndicatorMapping> = []): ReferenceSheetRow[] {
  const rows: ReferenceSheetRow[] = [
    { label: "Indicator code", value: text(i.code) }, { label: "Indicator", value: text(i.name) }, { label: "Definition", value: text(i.description) },
    { label: "Type", value: text(i.type) }, { label: "Unit", value: text(i.unit) }, { label: "Better when", value: text(i.direction) }, { label: "How often", value: text(i.frequency) },
    { label: "Baseline", value: text(i.baseline) }, { label: "Target", value: text(i.target) }, { label: "Data source", value: text(i.dataSource) }, { label: "How it is measured", value: text(i.method) },
    { label: "Responsible", value: text(i.ownerName) }, { label: "Disaggregated by", value: i.disaggregation && i.disaggregation.length ? i.disaggregation.join(", ") : "Not stated" },
  ];
  for (const key of Object.keys(REGISTRIES) as Array<keyof typeof REGISTRIES>) {
    const ms = mappings.filter((m) => m.registry === key);
    if (ms.length) rows.push({ label: REGISTRIES[key].name, value: ms.map(labelFor).join("; ") });
  }
  return rows;
}

const cell = (v: string) => { const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v; return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe; };
export const referenceSheetCsv = (rows: ReadonlyArray<ReferenceSheetRow>): string => ["Field,Value", ...rows.map((r) => `${cell(r.label)},${cell(r.value)}`)].join("\n") + "\n";
