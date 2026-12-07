import { restrictionProblems, retentionDue } from "../datasets/access.js";
import type { Restriction } from "../datasets/model.js";

/**
 * Following people over time is keeping personal data, so a cohort carries the same protection a restricted dataset does: a lawful basis,
 * a purpose, a day it is deleted or reviewed, and optionally the people who may see it. Without it no one can be enrolled or visited.
 */
export type CohortProtection = Restriction;
export type ProtectionState = "NOT_SET" | "ACTIVE" | "DUE";

export const protectionState = (p: CohortProtection | null | undefined, today: string): ProtectionState =>
  !p ? "NOT_SET" : retentionDue(p, today) ? "DUE" : "ACTIVE";

/** Problems with the protection a person typed, in sentences for them. Empty when it is enough. */
export const cohortProtectionProblems = (p: CohortProtection | null | undefined, today: string): string[] => restrictionProblems(p ?? undefined, today);

/** Why people cannot be enrolled or visited now, or null when they can. */
export function whyCannotRecord(p: CohortProtection | null | undefined, today: string): string | null {
  const s = protectionState(p, today);
  if (s === "NOT_SET") return "Say how the information about these people is protected before enrolling anyone: the lawful basis, the purpose and the day it is deleted or reviewed.";
  if (s === "DUE") return "The day this information was to be deleted or reviewed has passed. Extend the day with a reason, or erase the people's records.";
  return null;
}

export interface CohortViewer { userId: string; canManage: boolean }
/** Named viewers see a protected cohort; with none named, everyone allowed by role does. Managers always do. */
export const canSeeCohort = (p: CohortProtection | null | undefined, v: CohortViewer): boolean =>
  !p || v.canManage || p.viewerIds.length === 0 || p.viewerIds.includes(v.userId);
