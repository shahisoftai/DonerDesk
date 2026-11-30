/** The levels the organisation's Where we work page can be read at (Phase 56). Pure; an unknown address falls back to provinces. */
export const WHERE_LEVELS: ReadonlyArray<{ level: 1 | 2 | 3 | 4; label: string }> = [
  { level: 1, label: "Provinces / states" },
  { level: 2, label: "Districts / counties" },
  { level: 3, label: "Sub-districts" },
  { level: 4, label: "Sites" },
];
export const levelOf = (value: string | undefined): 1 | 2 | 3 | 4 => WHERE_LEVELS.find((l) => String(l.level) === value)?.level ?? 1;

/** One plain sentence for the line above the table (Phase 67): counts, and what to do about records kept at a broader place. */
export function whereSummary(areas: number, overlaps: number, notPlacedAtLevel: number): string {
  const parts = [`${areas} ${areas === 1 ? "area" : "areas"}`];
  if (overlaps > 0) parts.push(overlaps === 1 ? "1 is shared by more than one project" : `${overlaps} are shared by more than one project`);
  if (notPlacedAtLevel > 0) parts.push(`${notPlacedAtLevel === 1 ? "1 record is" : `${notPlacedAtLevel} records are`} kept at a broader place (such as a whole country); choose a broader level to see ${notPlacedAtLevel === 1 ? "it" : "them"}`);
  return parts.join(" · ");
}
