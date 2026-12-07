/**
 * What the feedback is about. `sensitive` categories are read only by people named for them and are never counted in small numbers
 * (see `caseTrends`). Time limits live in `SLA_RULES` (sla-rules.ts); a category with its own limits is a row there, not a branch.
 */
export interface CategoryDef {
  key: string;
  label: string;
  sensitive: boolean;
}

export const CATEGORIES = {
  INFORMATION_REQUEST: { key: "INFORMATION_REQUEST", label: "Asking for information", sensitive: false },
  SERVICE_QUALITY: { key: "SERVICE_QUALITY", label: "Quality of a service or item", sensitive: false },
  TARGETING_INCLUSION: { key: "TARGETING_INCLUSION", label: "Who is chosen, or left out", sensitive: false },
  SAFETY_SECURITY: { key: "SAFETY_SECURITY", label: "Safety or security concern", sensitive: false },
  STAFF_CONDUCT: { key: "STAFF_CONDUCT", label: "Conduct of staff or partners", sensitive: true },
  SEXUAL_EXPLOITATION_ABUSE: { key: "SEXUAL_EXPLOITATION_ABUSE", label: "Sexual exploitation, abuse or harassment", sensitive: true },
  FRAUD_CORRUPTION: { key: "FRAUD_CORRUPTION", label: "Fraud or corruption", sensitive: true },
  SUGGESTION: { key: "SUGGESTION", label: "Suggestion", sensitive: false },
  PRAISE: { key: "PRAISE", label: "Thanks or praise", sensitive: false },
  OTHER: { key: "OTHER", label: "Something else", sensitive: false },
} as const satisfies Record<string, CategoryDef>;

export type CategoryKey = keyof typeof CATEGORIES;
export const CATEGORY_KEYS = Object.keys(CATEGORIES) as CategoryKey[];
export const isCategoryKey = (v: unknown): v is CategoryKey => typeof v === "string" && Object.hasOwn(CATEGORIES, v);
export const isSensitiveCategory = (c: CategoryKey): boolean => CATEGORIES[c].sensitive;
