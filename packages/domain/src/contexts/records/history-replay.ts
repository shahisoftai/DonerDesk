/**
 * Going back to an older version (Phase 72.4): the history records, for each change, what an answer was and what it became, so an entry's
 * answers at an earlier version are found by undoing the later changes in reverse. Pure. Restoring is then an ordinary change through the
 * write path (and is itself a new version), so nothing is ever rewritten.
 */
export interface ReplayRow { version: number; changes: ReadonlyArray<{ path: string; from?: unknown; to?: unknown }> }

const INTERNAL = new Set(["_state", "_review"]);

export function valuesAtVersion(current: Readonly<Record<string, unknown>>, history: ReadonlyArray<ReplayRow>, target: number): Record<string, unknown> {
  const values: Record<string, unknown> = { ...current };
  for (const row of [...history].filter((r) => r.version > target).sort((a, b) => b.version - a.version)) {
    for (const c of row.changes) {
      if (INTERNAL.has(c.path)) continue;
      if ("from" in c && c.from !== undefined) values[c.path] = c.from; else delete values[c.path];
    }
  }
  return values;
}

const q = (v: unknown): string => { const t = v === undefined || v === null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v); return /^[=+\-@]/.test(t) ? `'${t}` : t; };
const cell = (t: string): string => (/[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t);

/** The history as a file an auditor can open: one row per changed answer. A leading = + - @ is defused so a spreadsheet never runs it. */
export function historyCsv(rows: ReadonlyArray<{ version: number; actorId: string; via: string; at: string | Date; changes: ReadonlyArray<{ path: string; from?: unknown; to?: unknown }>; note?: string | undefined }>): string {
  const lines = [["Version", "When", "Who", "How", "Question", "Was", "Became", "Note"].join(",")];
  for (const r of rows) {
    const when = r.at instanceof Date ? r.at.toISOString() : r.at;
    for (const c of r.changes.length ? r.changes : [{ path: "" }]) lines.push([String(r.version), when, r.actorId, r.via, c.path, q((c as { from?: unknown }).from), q((c as { to?: unknown }).to), q(r.note)].map(cell).join(","));
  }
  return lines.join("\r\n");
}
