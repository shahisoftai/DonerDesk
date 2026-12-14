import { canAct, entryLabel, type Actor, type FormDefinition, type Result, type TenantId } from "@donordesk/domain";
import type { EntrySnapshot, IEntryValueReader } from "../../ports/collection.js";
import type { IEntryReader, IListReader } from "../../ports/records.js";
import type { IAccessRuleStore } from "../../ports/records-extras.js";

export interface LookupActor { tenantId: TenantId; userId: string; role: string; external?: boolean }

/** The person as the access rules see them (same mapping as the lists screens). */
export const actorFor = (a: LookupActor): Actor => {
  if (a.userId.startsWith("link:")) return { userId: a.userId, role: "LINK", unrestricted: false, needsGrant: false };
  return { userId: a.userId, role: a.external ? "PARTNER" : a.role, unrestricted: a.role === "ADMIN" && !a.external, needsGrant: a.external === true || a.role === "FIELD_OFFICER" };
};

/** Reads the entry a person picked, only if that person may see it under the list's own access rules. */
export class RecordEntryValueReader implements IEntryValueReader {
  constructor(private readonly entries: IEntryReader, private readonly rules: IAccessRuleStore, private readonly lists?: Pick<IListReader, "findById">) {}

  async valuesOf(ctx: LookupActor, listId: string, entryId: string): Promise<Result<EntrySnapshot | null>> {
    const found = await this.entries.findById(ctx.tenantId, entryId);
    if (!found.ok) return found;
    if (!found.value || found.value.listId !== listId) return { ok: true, value: null };
    const rules = await this.rules.forList(ctx.tenantId, listId);
    if (!rules.ok) return rules;
    const visible = canAct(rules.value, actorFor(ctx), "SEE", { createdById: found.value.createdById, values: found.value.values });
    if (!visible) return { ok: true, value: null };
    const list = this.lists ? await this.lists.findById(ctx.tenantId, listId) : undefined;
    const choiceLabels: Record<string, Record<string, string>> = {};
    for (const f of list?.ok && list.value ? list.value.definition.fields : []) if (f.type === "SELECT" && f.options?.length) choiceLabels[f.key] = Object.fromEntries(f.options.map((o) => [o.value, o.label]));
    return { ok: true, value: { values: found.value.values, version: found.value.version, choiceLabels } };
  }
}

/** The names of the entries chosen in records, as the viewer may see them ("Not available" for one they may not see or that is gone). */
export async function entryNamesFor(
  reader: { entries: IEntryReader; rules: IAccessRuleStore; lists: Pick<IListReader, "findById"> }, actor: LookupActor, pairs: ReadonlyArray<{ listId: string; entryId: string }>,
): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  const lists = new Map<string, Awaited<ReturnType<IListReader["findById"]>>>();
  const rules = new Map<string, Awaited<ReturnType<IAccessRuleStore["forList"]>>>();
  for (const { listId, entryId } of pairs) {
    if (out[entryId] !== undefined) continue;
    out[entryId] = "Not available";
    if (!lists.has(listId)) lists.set(listId, await reader.lists.findById(actor.tenantId, listId));
    if (!rules.has(listId)) rules.set(listId, await reader.rules.forList(actor.tenantId, listId));
    const list = lists.get(listId)!, rs = rules.get(listId)!;
    const e = await reader.entries.findById(actor.tenantId, entryId);
    if (!list.ok || !list.value || !rs.ok || !e.ok || !e.value || e.value.listId !== listId) continue;
    if (canAct(rs.value, actorFor(actor), "SEE", { createdById: e.value.createdById, values: e.value.values })) out[entryId] = entryLabel(list.value, e.value);
  }
  return out;
}

/** What is stored for a looked-up question: the copied answer, and which entry and version it came from. */
export interface LookedUpAnswer { value: unknown; entryId: string; version: number }

/**
 * Fills the "looked up" questions of a form from the entries a person picked (Phase 73.2). Runs after the answers are checked. The
 * value is a snapshot: a later change to the entry never rewrites an old record. A value the person may not see, or that the entry does
 * not hold, is simply missing (never guessed, never 0 or an empty string).
 */
export class LookupResolver {
  constructor(private readonly reader: IEntryValueReader) {}

  async apply(actor: LookupActor, def: FormDefinition, values: Record<string, unknown>): Promise<Result<Record<string, unknown>>> {
    const out = { ...values };
    for (const f of def.fields) {
      if (f.type !== "LOOKED_UP" || !f.lookup) continue;
      const source = def.fields.find((x) => x.key === f.lookup!.from);
      const entryId = out[f.lookup.from];
      if (!source || source.type !== "REFERENCE" || !source.list || typeof entryId !== "string") continue;
      const read = await this.reader.valuesOf(actor, source.list, entryId);
      if (!read.ok) return read;
      const raw = read.value?.values[f.lookup.field];
      const v = typeof raw === "string" ? read.value?.choiceLabels?.[f.lookup.field]?.[raw] ?? raw : raw;
      if (!read.value || v === undefined || v === null || v === "") continue;
      out[f.key] = { value: v, entryId, version: read.value.version } satisfies LookedUpAnswer;
    }
    return { ok: true, value: out };
  }
}
