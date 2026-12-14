import { canAct, entryLabel, mayUseList, readClauses } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import type { IEntryReader, IListReader } from "../../ports/records.js";
import type { IAccessRuleStore } from "../../ports/records-extras.js";
import { actorFor } from "./lookup-resolver.js";

/** At most this many entries of one list go onto a phone. */
export const PACK_MAX_ENTRIES = 2000;

/**
 * The entries of the lists a form chooses from, for the offline pack (Phase 73): only lists the person may use, only entries their access
 * rules let them see, and only the answers a form copies from or narrows by. The list's own name for an entry travels as its label.
 */
export class PackListEntries {
  constructor(private readonly lists: Pick<IListReader, "findById">, private readonly entries: Pick<IEntryReader, "query">, private readonly rules: IAccessRuleStore) {}

  async read(ctx: AuthenticatedContext, wanted: ReadonlyArray<{ listId: string; fields: ReadonlyArray<string> }>) {
    const out: Array<{ listId: string; entries: Array<{ id: string; label: string; values: Record<string, unknown> }> }> = [];
    const actor = actorFor({ tenantId: ctx.tenant.tenantId, userId: ctx.tenant.userId, role: ctx.tenant.role, external: ctx.tenant.external === true });
    for (const w of wanted) {
      const list = await this.lists.findById(ctx.tenant.tenantId, w.listId);
      const rules = await this.rules.forList(ctx.tenant.tenantId, w.listId);
      if (!list.ok || !list.value || list.value.retiredAt || !rules.ok || !mayUseList(rules.value, actor)) continue;
      const restrict = readClauses(rules.value, actor, "SEE");
      if (restrict && restrict.length === 0) continue;
      const found = await this.entries.query(ctx.tenant.tenantId, w.listId, { limit: PACK_MAX_ENTRIES, offset: 0, state: "LIVE", restrict: restrict ?? undefined });
      if (!found.ok) continue;
      out.push({
        listId: w.listId,
        entries: found.value.entries
          .filter((e) => canAct(rules.value, actor, "SEE", { createdById: e.createdById, values: e.values }))
          .map((e) => ({ id: e.id, label: entryLabel(list.value!, e), values: Object.fromEntries(w.fields.filter((k) => e.values[k] !== undefined).map((k) => [k, e.values[k]])) })),
      });
    }
    return out;
  }
}
