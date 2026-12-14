/**
 * Who can see what (Phase 72.5), written as sentences. With no rule on a list, anyone holding the permission may act as before. Once a
 * list has rules, a person may do an operation on an entry only when a rule that names their role (or every role) allows it. An
 * administrator is never locked out. Pure; every reader (lists, pickers, counts, exports, the API, offline packs) asks the same functions.
 */
export type AccessOp = "SEE" | "ADD" | "CHANGE" | "RETIRE" | "EXPORT";
export const ACCESS_OPS: readonly AccessOp[] = ["SEE", "ADD", "CHANGE", "RETIRE", "EXPORT"];
export type AccessRuleKind = "ALL" | "OWN" | "FIELD_IS_MY_VALUE" | "FIELD_IS_MY_PARAMETER";

/** A named per-person value a project manager sets once ("partner", "field_office") and any number of rules read (Phase 74.2). */
export const PARAMETER_KEY = /^[a-z][a-z0-9_]{0,29}$/;

export interface AccessRule {
  id: string;
  /** Roles the rule is for; empty = every role. */
  roles: string[];
  kind: AccessRuleKind;
  ops: AccessOp[];
  /** FIELD_IS_MY_VALUE: the question compared, and each person's own answer to compare with ("Mardan" for Amina). */
  field?: string | undefined;
  userValues?: Record<string, string> | undefined;
  /** FIELD_IS_MY_PARAMETER: the parameter whose value for the person is compared with the answer to `field`. */
  parameter?: string | undefined;
}

export interface Actor {
  userId: string;
  /** The role a rule names. An outside partner is "PARTNER", never the role they were invited as; a person using a public link is "LINK". */
  role: string;
  /** Administrators are never held to rules. */
  unrestricted: boolean;
  /** A field officer or an outside partner uses a list only when a rule names them, even on a list that has no rules (the platform's least-privilege model). */
  needsGrant: boolean;
  /** The person's own parameter values for the project the rule's record belongs to. A parameter with no value gives access to nothing. */
  parameters?: Readonly<Record<string, string>> | undefined;
}
export interface EntryFacts { createdById: string; values: Readonly<Record<string, unknown>> }

/** One row per kind: whether the rule allows the entry for this actor, how it reads, and the store-level clause that finds such entries. */
export const ACCESS_RULE_DEFS: Readonly<Record<AccessRuleKind, {
  allows(rule: AccessRule, actor: Actor, entry: EntryFacts): boolean;
  sentence(rule: AccessRule, labels: Readonly<Record<string, string>>): string;
  clause(rule: AccessRule, actor: Actor): ReadClause | null | "NONE";
}>> = {
  ALL: { allows: () => true, sentence: () => "all entries", clause: () => null },
  OWN: { allows: (_r, a, e) => e.createdById === a.userId, sentence: () => "the entries they added themselves", clause: (_r, a) => ({ createdById: a.userId }) },
  FIELD_IS_MY_VALUE: {
    allows: (r, a, e) => { const mine = r.userValues?.[a.userId]; return !!r.field && mine !== undefined && String(e.values[r.field] ?? "") === mine; },
    sentence: (r, lab) => `the entries where ${lab[r.field ?? ""] ?? "the answer"} is their own`,
    clause: (r, a) => { const mine = r.userValues?.[a.userId]; return r.field && mine !== undefined ? { field: r.field, equals: mine } : "NONE"; },
  },
  FIELD_IS_MY_PARAMETER: {
    allows: (r, a, e) => { const mine = r.parameter ? a.parameters?.[r.parameter] : undefined; return !!r.field && mine !== undefined && mine !== "" && String(e.values[r.field] ?? "") === mine; },
    sentence: (r, lab) => `the entries where ${lab[r.field ?? ""] ?? "the answer"} is their own ${(r.parameter ?? "value").replace(/_/g, " ")}`,
    clause: (r, a) => { const mine = r.parameter ? a.parameters?.[r.parameter] : undefined; return r.field && mine !== undefined && mine !== "" ? { field: r.field, equals: mine } : "NONE"; },
  },
};

export type ReadClause = { createdById: string } | { field: string; equals: string };

const forRole = (rules: ReadonlyArray<AccessRule>, actor: Actor, op: AccessOp) => rules.filter((r) => r.ops.includes(op) && (r.roles.length === 0 || r.roles.includes(actor.role)));

export function canAct(rules: ReadonlyArray<AccessRule>, actor: Actor, op: AccessOp, entry: EntryFacts | null): boolean {
  if (actor.unrestricted) return true;
  if (rules.length === 0) return !actor.needsGrant;
  const mine = forRole(rules, actor, op);
  if (op === "ADD" && !entry) return mine.length > 0;
  return !!entry && mine.some((r) => ACCESS_RULE_DEFS[r.kind].allows(r, actor, entry));
}

/** The store-level restriction for reading: null = everything, a list = any of these (OR), `[]` = nothing. */
export function readClauses(rules: ReadonlyArray<AccessRule>, actor: Actor, op: AccessOp = "SEE"): ReadClause[] | null {
  if (actor.unrestricted) return null;
  if (rules.length === 0) return actor.needsGrant ? [] : null;
  const out: ReadClause[] = [];
  for (const r of forRole(rules, actor, op)) {
    const c = ACCESS_RULE_DEFS[r.kind].clause(r, actor);
    if (c === null) return null;
    if (c !== "NONE") out.push(c);
  }
  return out;
}

/** Whether a list is there for this person at all: it is listed, can be opened and can be chosen from only when some rule names them. */
export function mayUseList(rules: ReadonlyArray<AccessRule>, actor: Actor): boolean {
  if (actor.unrestricted || actor.role === "LINK") return true;
  if (rules.length === 0) return !actor.needsGrant;
  return rules.some((r) => r.roles.length === 0 || r.roles.includes(actor.role));
}

export function accessRuleSentence(rule: AccessRule, labels: Readonly<Record<string, string>>): string {
  const who = rule.roles.length ? rule.roles.map((r) => (r === "PARTNER" ? "outside partners" : r.toLowerCase().replace(/_/g, " "))).join(" and ") : "Everyone";
  const ops = rule.ops.map((o) => ({ SEE: "see", ADD: "add", CHANGE: "change", RETIRE: "retire", EXPORT: "export" })[o]).join(", ");
  return `${who} may ${ops} ${ACCESS_RULE_DEFS[rule.kind].sentence(rule, labels)}`;
}

export function accessRuleProblems(rule: AccessRule, fieldKeys: ReadonlySet<string>): string[] {
  const out: string[] = [];
  if (rule.ops.length === 0) out.push("Choose what the rule allows.");
  if (rule.kind === "FIELD_IS_MY_VALUE") {
    if (!rule.field || !fieldKeys.has(rule.field)) out.push("Choose the question the rule compares.");
    if (!rule.userValues || Object.keys(rule.userValues).length === 0) out.push("Give each person their own answer.");
  }
  if (rule.kind === "FIELD_IS_MY_PARAMETER") {
    if (!rule.field || !fieldKeys.has(rule.field)) out.push("Choose the question the rule compares.");
    if (!rule.parameter || !PARAMETER_KEY.test(rule.parameter)) out.push("Choose the person value the rule compares with (such as partner).");
  }
  return out;
}

/**
 * The answers a person's own parameters fix when they add a record (Phase 74.2): a rule that matches a question to their parameter tags
 * every record they add with their own value, so a partner cannot file a record under another partner. Only for a role a rule names.
 */
export function parameterAnswers(rules: ReadonlyArray<AccessRule>, actor: Actor): Record<string, string> {
  if (actor.unrestricted) return {};
  const out: Record<string, string> = {};
  for (const r of rules) {
    if (r.kind !== "FIELD_IS_MY_PARAMETER" || !r.field || !r.parameter) continue;
    if (r.roles.length > 0 && !r.roles.includes(actor.role)) continue;
    const mine = actor.parameters?.[r.parameter];
    if (mine !== undefined && mine !== "") out[r.field] = mine;
  }
  return out;
}
