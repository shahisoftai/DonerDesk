import type { FormField } from "@donordesk/domain/contexts/collection/index.js";

/**
 * How one answer reads in a table cell. A chosen entry is shown by its name (never its id); a choice by its option's words; a gap
 * is an empty cell, never 0. Pure.
 */
export function cellText(field: FormField, value: unknown, entryLabels: Readonly<Record<string, string>>): string {
  if (value === undefined || value === null || value === "") return "";
  if (field.type === "REFERENCE" || field.type === "MULTI_REFERENCE") {
    return (Array.isArray(value) ? value : [value]).map((id) => entryLabels[String(id)] ?? "Chosen entry").join(", ");
  }
  if (field.type === "SELECT" || field.type === "MULTI_SELECT") {
    const words = new Map((field.options ?? []).map((o) => [o.value, o.label]));
    return (Array.isArray(value) ? value : [value]).map((v) => words.get(String(v)) ?? String(v)).join(", ");
  }
  if (field.type === "YES_NO") return value === true || value === "yes" ? "Yes" : value === false || value === "no" ? "No" : String(value);
  if (typeof value === "object") return "";
  return String(value);
}

/** The entry ids a page of entries points at, so their names can be read once. */
export function chosenIds(fields: ReadonlyArray<FormField>, rows: ReadonlyArray<{ values: Readonly<Record<string, unknown>> }>): string[] {
  const keys = fields.filter((f) => f.type === "REFERENCE" || f.type === "MULTI_REFERENCE").map((f) => f.key);
  return [...new Set(rows.flatMap((r) => keys.flatMap((k) => { const v = r.values[k]; return v === undefined || v === null ? [] : Array.isArray(v) ? v.map(String) : [String(v)]; })))];
}
