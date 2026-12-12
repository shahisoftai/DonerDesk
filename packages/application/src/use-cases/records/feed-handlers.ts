import { odataAnswerRows, odataEntryRows, odataListRows, type DomainError, type FeedEntry, type FeedList, type Result } from "@donordesk/domain";
import type { AuthenticatedContext } from "../../context.js";
import { ListEntriesHandler } from "./entry-handlers.js";
import { ListListsHandler } from "./list-handlers.js";
import { ok, type EntryDeps, type ListDeps } from "./records-shared.js";

export type ListsFeed = "Lists" | "ListEntries" | "ListAnswers";
/** One request reads at most this many lists and this many entries of each, so a feed cannot hold the server for ever; a tool pages the rest with $top and $skip. */
export const FEED_MAX_LISTS = 50;
export const FEED_MAX_ENTRIES_PER_LIST = 5000;

/**
 * The rows of the three list tables (OData, Phase 72.11) for a person or a key. It reads through the same handlers as the screens, so only the
 * lists a rule gives them and the entries a rule lets them see are in it; a gap is no row.
 */
export class ListsFeedHandler {
  private readonly lists: ListListsHandler;
  private readonly entries: ListEntriesHandler;
  constructor(deps: Pick<ListDeps, "lists" | "rules"> & Pick<EntryDeps, "entries">) {
    this.lists = new ListListsHandler(deps);
    this.entries = new ListEntriesHandler(deps);
  }

  async handle(ctx: AuthenticatedContext, which: ListsFeed): Promise<Result<Array<Record<string, unknown>>, DomainError>> {
    const all = await this.lists.handle(ctx);
    if (!all.ok) return all;
    const lists = all.value.slice(0, FEED_MAX_LISTS) as unknown as FeedList[];
    if (which === "Lists") return ok(odataListRows(lists));
    const readEntries = async (listId: string): Promise<Result<FeedEntry[], DomainError>> => {
      const out: FeedEntry[] = [];
      for (let offset = 0; offset < FEED_MAX_ENTRIES_PER_LIST; offset += 200) {
        const page = await this.entries.handle(ctx, listId, { limit: 200, offset });
        if (!page.ok) return page;
        out.push(...page.value.entries.map((e) => ({ id: e.id, label: e.label, state: e.state, version: e.version, updatedAt: e.updatedAt, values: e.values })));
        if (page.value.entries.length < 200) break;
      }
      return ok(out);
    };
    const rows: Array<Record<string, unknown>> = [];
    const byList = new Map<string, FeedEntry[]>();
    for (const l of lists) { const e = await readEntries(l.id); if (!e.ok) return e; byList.set(l.id, e.value); }
    if (which === "ListEntries") { for (const l of lists) rows.push(...odataEntryRows(l, byList.get(l.id) ?? [])); return ok(rows); }
    // A chosen entry shows its name when its list is one the key can read.
    const names = new Map<string, string>();
    for (const es of byList.values()) for (const e of es) names.set(e.id, e.label);
    for (const l of lists) rows.push(...odataAnswerRows(l, byList.get(l.id) ?? [], names));
    return ok(rows);
  }
}
