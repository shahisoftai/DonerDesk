import type { CategoryKey } from "./categories.js";

/**
 * The time limits of a case, by category, in whole days from the day it was received. `acknowledgeDays` is how long a person may wait to be
 * told it arrived; `resolveDays` how long to an answer or a stated next step. A category with its own limits is a row here, never a branch.
 * Breaches are worked out from these on every read (see `caseClocks`) and never stored, so a changed rule applies at once.
 */
export interface SlaRule { acknowledgeDays: number; resolveDays: number }

export const SLA_RULES = {
  INFORMATION_REQUEST: { acknowledgeDays: 3, resolveDays: 14 },
  SERVICE_QUALITY: { acknowledgeDays: 3, resolveDays: 21 },
  TARGETING_INCLUSION: { acknowledgeDays: 3, resolveDays: 21 },
  SAFETY_SECURITY: { acknowledgeDays: 1, resolveDays: 7 },
  STAFF_CONDUCT: { acknowledgeDays: 2, resolveDays: 30 },
  SEXUAL_EXPLOITATION_ABUSE: { acknowledgeDays: 1, resolveDays: 30 },
  FRAUD_CORRUPTION: { acknowledgeDays: 2, resolveDays: 30 },
  SUGGESTION: { acknowledgeDays: 7, resolveDays: 30 },
  PRAISE: { acknowledgeDays: 7, resolveDays: 7 },
  OTHER: { acknowledgeDays: 3, resolveDays: 21 },
} as const satisfies Record<CategoryKey, SlaRule>;

export const slaFor = (category: CategoryKey): SlaRule => SLA_RULES[category];
