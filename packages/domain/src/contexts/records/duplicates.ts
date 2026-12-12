/**
 * Finding and merging duplicates (Phase 72.3). Deterministic: two entries are duplicates when the folded answers to the chosen questions
 * agree. Nothing is merged by the scan; a person chooses, and the merge keeps every answer the kept entry has.
 */
const fold = (v: unknown): string => String(v ?? "").normalize("NFKD").replace(/\p{Diacritic}/gu, "").trim().replace(/\s+/g, " ").toLowerCase();

export interface DupEntry { id: string; values: Readonly<Record<string, unknown>>; createdAt: Date }
export interface DuplicateGroup { key: string; entries: DupEntry[] }

/** Groups of two or more live entries sharing the same answers to `fields`; entries with a blank answer there are never grouped. */
export function findDuplicates(entries: ReadonlyArray<DupEntry>, fields: ReadonlyArray<string>): DuplicateGroup[] {
  const groups = new Map<string, DupEntry[]>();
  for (const e of entries) {
    const parts = fields.map((f) => fold(e.values[f]));
    if (parts.some((p) => p === "")) continue;
    const key = parts.join("\u001f");
    groups.set(key, [...(groups.get(key) ?? []), e]);
  }
  return [...groups].filter(([, g]) => g.length > 1).map(([key, g]) => ({ key, entries: [...g].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id.localeCompare(b.id)) }));
}

const blank = (v: unknown): boolean => v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);

/** The kept entry's answers, with a gap filled from the other entry; a clash is listed for the person, never decided. */
export function mergePlan(keep: Readonly<Record<string, unknown>>, other: Readonly<Record<string, unknown>>): { values: Record<string, unknown>; filled: string[]; clashes: string[] } {
  const values: Record<string, unknown> = { ...keep };
  const filled: string[] = [];
  const clashes: string[] = [];
  for (const k of Object.keys(other)) {
    if (blank(other[k])) continue;
    if (blank(keep[k])) { values[k] = other[k]; filled.push(k); }
    else if (JSON.stringify(keep[k]) !== JSON.stringify(other[k])) clashes.push(k);
  }
  return { values, filled, clashes };
}
