import { DomainError, checkListSchema, impactOf, type ChangeImpact, type FormDefinition, type Result } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import { allLiveEntries } from "./bulk-read.js";
import { can, fail, loadList, ok, type EntryDeps } from "./records-shared.js";

/** What a design change would mean for the entries already saved, before it is saved. Stores nothing. */
export class PreviewListChangeHandler {
  constructor(private readonly deps: Pick<EntryDeps, "lists" | "entries" | "rules">) {}
  async handle(ctx: AuthenticatedContext, listId: string, after: FormDefinition): Promise<Result<ChangeImpact & { problems: string[] }, DomainError>> {
    if (!can(ctx, "list.design")) return fail(DomainError.forbidden("Only someone who designs lists can change them"));
    const list = await loadList(this.deps, ctx, listId);
    if (!list.ok) return list;
    const problems = checkListSchema({ ...list.value, definition: after }).map((p) => p.message);
    const entries = await allLiveEntries(this.deps, ctx.tenant.tenantId, listId);
    if (!entries.ok) return entries;
    return ok({ ...impactOf(list.value.definition, after, entries.value.map((e) => e.values)), problems });
  }
}
