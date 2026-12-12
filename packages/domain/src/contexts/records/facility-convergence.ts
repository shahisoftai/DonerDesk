import type { FormField } from "../collection/form-model.js";
import type { FacilityField } from "../places/facility-registry.js";
import type { PlaceRecord } from "../places/place.js";
import type { NoRepeatsRule } from "./no-repeats.js";

/**
 * Moving the facility registry onto lists (Phase 72.10, first module). The list is made from the organisation's own facility fields; each
 * facility becomes an entry whose id IS the place's id, so running it twice stores nothing twice and every link can be traced back.
 * `planFacilityConvergence` only plans: nothing is written until a person applies it after reading the report.
 */
export interface FacilityListPlan {
  design: { name: string; noun: string; fields: FormField[]; noRepeats: NoRepeatsRule[]; displayFields: string[] };
  entries: Array<{ entryId: string; values: Record<string, unknown> }>;
  skipped: Array<{ placeId: string; name: string; reason: string }>;
}

const toField = (f: FacilityField): FormField => {
  const base = { key: f.key, label: f.label };
  switch (f.kind) {
    case "NUMBER": return { ...base, type: "NUMBER" };
    case "YES_NO": return { ...base, type: "YES_NO" };
    case "DATE": return { ...base, type: "DATE" };
    case "CHOICE": return { ...base, type: "SELECT", options: (f.options ?? []).map((o) => ({ value: o.toLowerCase().replace(/[^a-z0-9]+/g, "_") || "x", label: o })) };
    default: return { ...base, type: "TEXT" };
  }
};

export function planFacilityConvergence(places: ReadonlyArray<PlaceRecord & { id: string }>, fields: ReadonlyArray<FacilityField>): FacilityListPlan {
  const own = fields.filter((f) => !["name", "code", "facility_type"].includes(f.key));
  const design: FacilityListPlan["design"] = {
    name: "Facilities", noun: "facility", displayFields: ["name"],
    fields: [{ key: "name", label: "Name", type: "TEXT", required: true }, { key: "code", label: "Code", type: "TEXT" }, { key: "facility_type", label: "Type", type: "TEXT" }, ...own.map(toField)],
    noRepeats: [],
  };
  const entries: FacilityListPlan["entries"] = [];
  const skipped: FacilityListPlan["skipped"] = [];
  const seen = new Map<string, string>();
  for (const p of places.filter((x) => x.facility && !x.archived)) {
    const key = (p.code ?? "").trim() !== "" ? `code:${p.code!.trim().toLowerCase()}` : `name:${p.parentId ?? ""}:${p.name.trim().toLowerCase()}`;
    if (seen.has(key)) { skipped.push({ placeId: p.id, name: p.name, reason: "Another facility has the same code or the same name under the same area." }); continue; }
    seen.set(key, p.id);
    const values: Record<string, unknown> = { name: p.name, ...(p.code ? { code: p.code } : {}), ...(p.facilityType ? { facility_type: p.facilityType } : {}) };
    for (const f of own) { const v = p.attributes?.[f.key]; if (v !== undefined) values[f.key] = f.kind === "CHOICE" ? String(v).toLowerCase().replace(/[^a-z0-9]+/g, "_") : v; }
    entries.push({ entryId: p.id, values });
  }
  return { design, entries, skipped };
}
