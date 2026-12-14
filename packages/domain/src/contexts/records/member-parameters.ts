import { PARAMETER_KEY } from "./access-rules.js";

/**
 * Per-person values a rule can compare an answer with (Phase 74.2): "partner = Care", "field_office = Mardan". Set by whoever manages a
 * project's people, read by access rules; a value never reaches a formula, a report or a writer. A blank value is no value (a rule that
 * needs it then gives that person nothing), and removing one is the way to take it back.
 */
export const MAX_PARAMETER_VALUE = 100;
export const MAX_PARAMETERS_PER_PERSON = 10;

export interface ParameterProblem { field: "key" | "value" | "count"; message: string }

export function checkParameter(key: string, value: string, existingKeys: ReadonlyArray<string>): ParameterProblem | null {
  if (!PARAMETER_KEY.test(key)) return { field: "key", message: "Use a short name of lower-case letters, digits and underscores, starting with a letter (such as partner)." };
  const v = value.trim();
  if (v === "") return { field: "value", message: "Give the value, or remove it." };
  if (v.length > MAX_PARAMETER_VALUE) return { field: "value", message: `Keep the value under ${MAX_PARAMETER_VALUE + 1} characters.` };
  if (!existingKeys.includes(key) && existingKeys.length >= MAX_PARAMETERS_PER_PERSON) return { field: "count", message: `A person can carry at most ${MAX_PARAMETERS_PER_PERSON} values.` };
  return null;
}

/** The rules that read a parameter no one holds yet: listed so a manager sees who would get nothing. */
export function peopleWithoutValue(parameter: string, people: ReadonlyArray<{ userId: string; parameters: Readonly<Record<string, string>> }>): string[] {
  return people.filter((p) => !(p.parameters[parameter] ?? "").trim()).map((p) => p.userId);
}
