import type { SecondaryCategory } from "./kp-secondary-standard.js";

/**
 * Which standard a facility is held to, from the facility type kept on its place. A category is never guessed from a name or a size:
 * a type with no rule is reported as having no standard, and a type whose category is not notified is held to the lowest category and
 * says so ("provisional") until the real one is entered on the place.
 */
export type StandardChoice =
  | { kind: "SECONDARY"; category: SecondaryCategory; provisional?: string }
  | { kind: "PRIMARY_CARE"; label: string }
  | { kind: "NONE"; label: string };

export function standardFor(facilityType: string | undefined): StandardChoice {
  const t = (facilityType ?? "").trim();
  const cat = /^cat(?:egory)?[\s_-]*([a-d])$/i.exec(t);
  if (cat) return { kind: "SECONDARY", category: cat[1]!.toUpperCase() as SecondaryCategory };
  if (/^civil(\s+hospital)?$/i.test(t)) {
    return { kind: "SECONDARY", category: "D", provisional: "The notified category of this hospital is not recorded, so it is compared with the lowest hospital category (D). Enter its category on the place and the gaps are worked out again." };
  }
  if (/^rhc$/i.test(t) || /rural\s+health/i.test(t)) return { kind: "PRIMARY_CARE", label: "Rural Health Centre" };
  return { kind: "NONE", label: t || "not recorded" };
}
