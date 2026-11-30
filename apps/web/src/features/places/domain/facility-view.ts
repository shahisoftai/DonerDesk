/** The parts of a registry row and a field this file reads (the screens pass the validated server shapes, which fit). */
export interface RegistryRow { id: string; name: string; path: string; code: string; typeKey: string; filled: number; applicable: number; values: Record<string, string | number | boolean>; shown: Record<string, string>; fieldKeys: string[] }
export interface FacilityField { key: string }

/** The facility list as a person filters it (Phase 67). Pure: a type, a search word and "only what is incomplete". */
export function filterFacilities<R extends RegistryRow>(rows: readonly R[], q: { type: string; search: string; incompleteOnly: boolean }): R[] {
  const s = q.search.trim().toLowerCase();
  return rows.filter((r) => (!q.type || r.typeKey === q.type) && (!s || r.name.toLowerCase().includes(s) || r.code.toLowerCase().includes(s) || r.path.toLowerCase().includes(s)) && (!q.incompleteOnly || r.filled < r.applicable));
}

/** The text a cell shows: the saved answer, or nothing (the table writes "Not set"; a missing answer is never 0). */
export const cellText = (row: RegistryRow, field: FacilityField): string | null => (row.fieldKeys.includes(field.key) ? row.shown[field.key] ?? "" : null);

/** What an input holds for a field: the stored value as text (a yes/no as yes or no). */
export const inputValue = (row: RegistryRow, field: FacilityField): string => {
  const v = row.values[field.key];
  return v === undefined ? "" : v === true ? "yes" : v === false ? "no" : String(v);
};

/** A choice field's list read from comma text (blank pieces dropped, repeats removed). */
export const parseChoices = (text: string): string[] => [...new Set(text.split(",").map((x) => x.trim()).filter(Boolean))];
