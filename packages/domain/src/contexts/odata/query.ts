import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE, type ODataSetDef } from "./sets.js";

export interface ODataQuery { top: number | null; skip: number; count: boolean; select: string[] | null; projectId: string | null }
export type ODataQueryResult = { ok: true; query: ODataQuery } | { ok: false; status: 400 | 501; code: string; message: string };

/** Query options that are understood. Anything else is refused by name rather than ignored, because a tool that is told a filter was applied believes it. */
const KNOWN = new Set(["$top", "$skip", "$count", "$select", "$filter", "$format"]);
const bad = (status: 400 | 501, code: string, message: string): ODataQueryResult => ({ ok: false, status, code, message });

/** Reads $top, $skip, $count, $select and the one $filter we honour: ProjectId eq '…'. */
export function parseODataQuery(params: Readonly<Record<string, string | undefined>>, set: ODataSetDef): ODataQueryResult {
  for (const k of Object.keys(params)) if (k.startsWith("$") && !KNOWN.has(k)) return bad(501, "NotSupported", `The query option ${k} is not supported. This feed supports $top, $skip, $count, $select and $filter=ProjectId eq '…'.`);
  const int = (v: string | undefined, name: string, max: number): number | null | "bad" => { if (v === undefined || v === "") return null; if (!/^\d+$/.test(v) || Number(v) > max) return "bad"; return Number(v); };
  const top = int(params.$top, "$top", MAX_PAGE_SIZE), skip = int(params.$skip, "$skip", 10_000_000);
  if (top === "bad") return bad(400, "InvalidQuery", `$top must be a whole number from 0 to ${MAX_PAGE_SIZE}.`);
  if (skip === "bad") return bad(400, "InvalidQuery", "$skip must be a whole number.");
  const count = params.$count === undefined ? false : params.$count === "true" ? true : params.$count === "false" ? false : null;
  if (count === null) return bad(400, "InvalidQuery", "$count must be true or false.");
  let select: string[] | null = null;
  if (params.$select) {
    select = params.$select.split(",").map((x) => x.trim()).filter(Boolean);
    const names = new Set(set.props.map((p) => p.name));
    const unknown = select.find((x) => !names.has(x));
    if (unknown) return bad(400, "InvalidQuery", `${set.entity} has no property "${unknown}".`);
    // The key is always sent, first and in its declared order: a row without its identity cannot be told from another.
    const keys = set.props.filter((p) => p.key).map((p) => p.name);
    select = [...keys, ...select.filter((x) => !keys.includes(x))];
  }
  let projectId: string | null = null;
  if (params.$filter) {
    const m = /^ProjectId eq '([A-Za-z0-9_-]{1,64})'$/.exec(params.$filter.trim());
    if (!m || !set.perProject) return bad(501, "NotSupported", set.perProject ? "Only $filter=ProjectId eq '…' is supported." : `${set.name} cannot be filtered.`);
    projectId = m[1]!;
  }
  return { ok: true, query: { top: top as number | null, skip: (skip as number | null) ?? 0, count, select, projectId } };
}

export interface ODataPage<T> { value: Array<Partial<T>>; count?: number; /** The $skip of the next page, when more rows remain than were sent. */ nextSkip: number | null }

/** One page of rows: $skip, then $top (or the default page size), with $select applied. */
export function odataPage<T extends Record<string, unknown>>(rows: ReadonlyArray<T>, q: ODataQuery): ODataPage<T> {
  const size = Math.min(q.top ?? DEFAULT_PAGE_SIZE, DEFAULT_PAGE_SIZE);
  const slice = rows.slice(q.skip, q.skip + size);
  const value = q.select ? slice.map((r) => Object.fromEntries(q.select!.map((k) => [k, r[k] ?? null])) as Partial<T>) : (slice as Array<Partial<T>>);
  const more = q.skip + slice.length < rows.length && (q.top === null || q.skip + slice.length < q.skip + q.top);
  return { value, ...(q.count ? { count: rows.length } : {}), nextSkip: more ? q.skip + slice.length : null };
}
