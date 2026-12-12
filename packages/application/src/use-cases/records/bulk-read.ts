import type { DomainError, Result, TenantId } from "@donordesk/domain";
import type { StoredEntry } from "../../ports/records.js";
import type { EntryDeps } from "./records-shared.js";
import { ok } from "./records-shared.js";

/** Every live entry of a list, page by page (for scans, imports and "work out"). Capped so one list cannot hold a request open. */
export const MAX_SCAN = 20_000;

export async function allLiveEntries(deps: Pick<EntryDeps, "entries">, tenantId: TenantId, listId: string): Promise<Result<StoredEntry[], DomainError>> {
  const out: StoredEntry[] = [];
  for (let offset = 0; offset < MAX_SCAN; offset += 500) {
    const page = await deps.entries.query(tenantId, listId, { limit: 500, offset, state: "LIVE" });
    if (!page.ok) return page;
    out.push(...page.value.entries);
    if (page.value.entries.length < 500) break;
  }
  return ok(out);
}
