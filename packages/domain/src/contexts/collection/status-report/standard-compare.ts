import { KP_BED_STANDARD, KP_STAFF_STANDARD, KP_STAFF_GROUP_TOTALS, KP_TOTAL_BEDS, SECONDARY_CATEGORIES, type SecondaryCategory, type StaffGroup } from "./kp-secondary-standard.js";
import { num, text, type Row } from "./read-answers.js";

const at = (c: SecondaryCategory): 0 | 1 | 2 | 3 => SECONDARY_CATEGORIES.indexOf(c) as 0 | 1 | 2 | 3;

export interface StaffLine { group: StaffGroup; cadre: string; standard: number; sanctioned?: number; filled?: number; present?: number; gap: number; recorded: boolean }

export interface StaffComparison {
  lines: StaffLine[];
  /** Cadres the assessors recorded that no standard row names: shown, never compared. */
  unmatched: Array<{ cadre: string; sanctioned?: number; filled?: number }>;
  groups: Array<{ group: StaffGroup; standard: number; filled?: number; gap?: number }>;
}

const sum = (xs: Array<number | undefined>): number | undefined => (xs.some((x) => x !== undefined) ? xs.reduce<number>((a, b) => a + (b ?? 0), 0) : undefined);

/**
 * Posts in the recorded establishment against the standard of the category. Each recorded cadre goes to the first standard row that
 * names it; a standard row with no recorded cadre is reported as "none recorded" with the whole standard as the gap, which says what the
 * assessor found (nobody listed), not that a person was counted as 0. The gap is measured on posts filled, never on sanctioned posts.
 */
export function compareStaff(rows: Row[], category: SecondaryCategory): StaffComparison {
  const c = at(category);
  const taken = new Map<number, Row[]>();
  const unmatched: StaffComparison["unmatched"] = [];
  for (const r of rows) {
    const name = text(r["cadre"]);
    if (!name) continue;
    const i = KP_STAFF_STANDARD.findIndex((s) => s.match.test(name));
    if (i < 0) { const sanctioned = num(r["sanctioned"]), filled = num(r["filled"]); unmatched.push({ cadre: name, ...(sanctioned !== undefined ? { sanctioned } : {}), ...(filled !== undefined ? { filled } : {}) }); continue; }
    taken.set(i, [...(taken.get(i) ?? []), r]);
  }
  const lines: StaffLine[] = [];
  KP_STAFF_STANDARD.forEach((s, i) => {
    const standard = s.posts[c];
    const mine = taken.get(i);
    if (standard === 0 && !mine) return;
    const sanctioned = sum((mine ?? []).map((r) => num(r["sanctioned"])));
    const filled = sum((mine ?? []).map((r) => num(r["filled"])));
    const present = sum((mine ?? []).map((r) => num(r["present"])));
    lines.push({ group: s.group, cadre: s.cadre, standard, ...(sanctioned !== undefined ? { sanctioned } : {}), ...(filled !== undefined ? { filled } : {}), ...(present !== undefined ? { present } : {}), gap: Math.max(0, standard - (filled ?? 0)), recorded: !!mine });
  });
  const groups = (Object.keys(KP_STAFF_GROUP_TOTALS) as StaffGroup[]).map((group) => {
    const mine = lines.filter((l) => l.group === group);
    const filled = sum(mine.map((l) => l.filled));
    const standard = KP_STAFF_GROUP_TOTALS[group][c];
    return { group, standard, ...(filled !== undefined ? { filled, gap: Math.max(0, standard - filled) } : {}) };
  });
  return { lines, unmatched, groups };
}

export interface BedLine { ward: string; standard: number; functional?: number; sanctioned?: number; gap: number; recorded: boolean }
export interface BedComparison { lines: BedLine[]; totalStandard: number; totalFunctional?: number; otherWards: string[] }

/** Functional beds by ward against Table 7 of the standard. A ward the standard does not name is listed, not compared. */
export function compareBeds(wards: Row[], category: SecondaryCategory): BedComparison {
  const c = at(category);
  const found = new Map<number, Row[]>();
  const other: string[] = [];
  for (const w of wards) {
    const name = text(w["name"]);
    if (!name) continue;
    const i = KP_BED_STANDARD.findIndex((b) => b.match.test(name));
    if (i < 0) other.push(name); else found.set(i, [...(found.get(i) ?? []), w]);
  }
  const lines: BedLine[] = [];
  KP_BED_STANDARD.forEach((b, i) => {
    const standard = b.beds[c];
    const mine = found.get(i);
    if (standard === 0 && !mine) return;
    const functional = sum((mine ?? []).map((w) => num(w["functional"])));
    const sanctioned = sum((mine ?? []).map((w) => num(w["sanctioned"])));
    lines.push({ ward: b.ward, standard, ...(functional !== undefined ? { functional } : {}), ...(sanctioned !== undefined ? { sanctioned } : {}), gap: Math.max(0, standard - (functional ?? 0)), recorded: !!mine });
  });
  const totalFunctional = sum(wards.map((w) => num(w["functional"])));
  return { lines, totalStandard: KP_TOTAL_BEDS[c], ...(totalFunctional !== undefined ? { totalFunctional } : {}), otherWards: other };
}
