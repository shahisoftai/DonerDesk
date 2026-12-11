import type { FormField } from "@donordesk/domain/contexts/collection/index.js";

/** How an entry arrived, in words. One row per path; a new path is a row (the type is exhaustive). */
export const VIA_WORDS: Readonly<Record<"FORM" | "TABLE" | "IMPORT" | "LINK" | "API" | "OFFLINE" | "AUTOMATION" | "CHANGE", string>> = {
  FORM: "in the form", TABLE: "in the table", IMPORT: "by import", LINK: "through a shared link", API: "by a connected tool",
  OFFLINE: "offline, sent later", AUTOMATION: "by a when-then rule", CHANGE: "by a guided change",
};

/** One plain sentence per version: when, how, and which questions changed. Pure. */
export function historyLines(rows: ReadonlyArray<{ version: number; via: string; at: string; changes: ReadonlyArray<{ path: string }> }>, fields: ReadonlyArray<FormField>): string[] {
  const label = new Map(fields.map((f) => [f.key, f.label]));
  return rows.map((r) => {
    const when = new Date(r.at).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
    const how = VIA_WORDS[r.via as keyof typeof VIA_WORDS] ?? "";
    const state = r.changes.find((c) => c.path === "_state");
    if (state) return `${when}: ${(state as { to?: unknown }).to === "RETIRED" ? "retired" : "restored"}`;
    const names = r.changes.map((c) => label.get(c.path.split(/[.[]/)[0]!) ?? "an answer");
    return `${when}: ${r.version === 1 ? "added" : `changed ${[...new Set(names)].join(", ")}`} ${how}`.trim();
  });
}
