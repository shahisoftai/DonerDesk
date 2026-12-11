/** In-memory list and entry stores. They follow the same contract as the Prisma stores (`record-store-contract.mjs`). */
export function inMemoryRecords() {
  const lists = new Map();
  const entries = new Map();
  const keys = new Map(); // `${tenant}|${list}|${rule}|${key}` -> entryId
  const links = new Map(); // entryId -> [{ path, list, entryId }]
  const history = [];
  const ok = (value) => ({ ok: true, value });

  const listReader = {
    async findById(t, id) { const l = lists.get(id); return ok(l && l.tenantId === t ? l : null); },
    async listAll(t) { return ok([...lists.values()].filter((l) => l.tenantId === t)); },
  };
  const listWriter = {
    async create(l) { lists.set(l.id, structuredClone(l)); return ok(undefined); },
    async update(l, expected) {
      const cur = lists.get(l.id);
      if (!cur || cur.version !== expected) return { ok: false, error: { code: "CONFLICT", message: "This list changed since you opened it." } };
      lists.set(l.id, structuredClone(l)); return ok(undefined);
    },
  };
  const text = (e) => JSON.stringify(Object.values(e.values)).toLowerCase();
  const entryReader = {
    async findById(t, id) { const e = entries.get(id); return ok(e && e.tenantId === t ? structuredClone(e) : null); },
    async query(t, listId, q) {
      let rows = [...entries.values()].filter((e) => e.tenantId === t && e.listId === listId);
      if (q.state && q.state !== "ALL") rows = rows.filter((e) => e.state === q.state);
      if (q.search) rows = rows.filter((e) => text(e).includes(q.search.toLowerCase()));
      if (q.where) rows = rows.filter((e) => e.values[q.where.field] === q.where.equals);
      rows.sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id));
      return ok({ total: rows.length, entries: rows.slice(q.offset, q.offset + q.limit).map((e) => structuredClone(e)) });
    },
    async existing(t, listId, ids) { return ok(new Set(ids.filter((id) => { const e = entries.get(id); return e && e.tenantId === t && e.listId === listId; }))); },
    async linkedCounts(t, entryId) {
      const counts = new Map();
      for (const [from, ls] of links) {
        const e = entries.get(from);
        if (!e || e.tenantId !== t || e.state !== "LIVE") continue;
        for (const l of ls) if (l.entryId === entryId) { const k = `${e.listId}|${l.path.replace(/\[\d+\]/g, "[]")}`; counts.set(k, (counts.get(k) ?? 0) + 1); }
      }
      return ok([...counts].map(([k, count]) => { const [listId, path] = k.split("|"); return { listId, path, count }; }));
    },
  };
  const writer = {
    async save(w) {
      const cur = entries.get(w.entry.id);
      if (w.expectedVersion === undefined ? cur : !cur || cur.version !== w.expectedVersion) return ok({ conflict: { kind: "STALE" } });
      // A retire or restore writes no keys or links of its own: the entry keeps what it holds.
      const stateOnly = w.repeatKeys.length === 0 && w.links.length === 0 && cur && JSON.stringify(cur.values) === JSON.stringify(w.entry.values);
      if (!stateOnly) {
        for (const k of w.repeatKeys) {
          const holder = keys.get(`${w.entry.tenantId}|${w.entry.listId}|${k.ruleId}|${k.key}`);
          if (holder && holder !== w.entry.id && entries.get(holder)?.state === "LIVE") return ok({ conflict: { kind: "REPEAT", ruleId: k.ruleId, otherEntryId: holder } });
        }
        for (const [k, v] of keys) if (v === w.entry.id) keys.delete(k);
        for (const k of w.repeatKeys) keys.set(`${w.entry.tenantId}|${w.entry.listId}|${k.ruleId}|${k.key}`, w.entry.id);
        links.set(w.entry.id, [...w.links]);
      }
      entries.set(w.entry.id, structuredClone(w.entry));
      history.push(structuredClone({ ...w.history, tenantId: w.entry.tenantId }));
      return ok({});
    },
  };
  const historyReader = { async forEntry(t, id) { return ok(history.filter((h) => h.tenantId === t && h.entryId === id).map(({ tenantId, ...h }) => h)); } };
  return { listReader, listWriter, entryReader, writer, historyReader };
}
