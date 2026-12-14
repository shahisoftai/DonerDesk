import { canAct, fieldGate, redactAnswers, OPEN_FIELD_GATE, type AccessOp, type Actor, type FieldGate, type FormDefinition } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { StoredCollectionRecord } from "../../ports/collection.js";

/** The person as a form's access rules see them. Administrators are never held to rules; an outside partner is "PARTNER". */
export function formActorOf(ctx: AuthenticatedContext, parameters?: Readonly<Record<string, string>>): Actor {
  const t = ctx.tenant;
  if (t.userId.startsWith("link:")) return { userId: t.userId, role: "LINK", unrestricted: false, needsGrant: false };
  const external = t.external === true;
  return { userId: t.userId, role: external ? "PARTNER" : t.role, unrestricted: t.role === "ADMIN" && !external, needsGrant: false, ...(parameters ? { parameters } : {}) };
}

/** Which questions this person may view or change on a form (Phase 74.1). With no field rule it is the shared open gate. */
export function fieldGateOf(ctx: AuthenticatedContext, def: Pick<FormDefinition, "fieldAccess" | "fields">): FieldGate {
  return fieldGate(def.fieldAccess, formActorOf(ctx), def.fields);
}

/** A form with record or question rules is never served row by row to a share link. */
export const hasAccessRules = (def: Pick<FormDefinition, "access" | "fieldAccess">): boolean => (def.access?.length ?? 0) > 0 || (def.fieldAccess?.length ?? 0) > 0;

/** The form as this person may see it: a question they may not view is not on it (so a table never shows its column). */
export function definitionSeenBy<D extends Pick<FormDefinition, "fieldAccess" | "fields">>(ctx: AuthenticatedContext, def: D): D {
  const gate = fieldGateOf(ctx, def);
  return gate === OPEN_FIELD_GATE || gate.hidden.size === 0 ? def : { ...def, fields: def.fields.filter((f) => gate.visible(f.key)) };
}

/**
 * The records a person may see or export (Phase 73.5), with the questions they may not view removed (Phase 74.1). With no rule on the
 * form the records come back untouched (today's policy). With record rules, a record is shown only when a rule that names the person
 * allows it. This limits viewing; totals still count every accepted record, because what a project reports is not a matter of who may
 * look at the rows. A hidden answer is absent, never blank and never 0. Every reader of a form's records calls this one function.
 */
export function recordsSeenBy(ctx: AuthenticatedContext, def: Pick<FormDefinition, "access" | "fieldAccess" | "fields">, records: ReadonlyArray<StoredCollectionRecord>, op: Extract<AccessOp, "SEE" | "EXPORT">, parameters?: Readonly<Record<string, string>>): StoredCollectionRecord[] {
  const rules = def.access ?? [];
  const actor = formActorOf(ctx, parameters);
  const visible = rules.length === 0 ? [...records] : records.filter((r) => canAct(rules, actor, op, { createdById: r.submittedById ?? "", values: r.answers }));
  const gate = fieldGateOf(ctx, def);
  if (gate === OPEN_FIELD_GATE || gate.hidden.size === 0) return visible;
  return visible.map((r) => ({ ...r, answers: redactAnswers(r.answers, gate) }));
}
