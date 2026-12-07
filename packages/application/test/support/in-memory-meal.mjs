// The in-memory MEAL record store the application tests use. It is held to the same contract as the Prisma repository (meal-record-contract.mjs).
const ok = (value) => ({ ok: true, value });
/** A copy that keeps the tenant id an object (structuredClone would strip its methods) and gives the document its own copy. */
const copy = (r) => ({ ...r, doc: structuredClone(r.doc) });
const key = (t, kind, id) => `${t.toString()}|${kind}|${id}`;

export function inMemoryMeal() {
  const rows = new Map();
  const mine = (t) => [...rows.values()].filter((r) => r.tenantId.toString() === t.toString());
  const reader = {
    get: async (t, id, kind) => ok(rows.get(key(t, kind, id)) ?? null),
    list: async (t, projectId, kind) => ok(mine(t).filter((r) => r.kind === kind && r.projectId === projectId).sort((a, b) => a.createdAt - b.createdAt)),
    listByKind: async (t, kind) => ok(mine(t).filter((r) => r.kind === kind).sort((a, b) => a.createdAt - b.createdAt)),
    findByRefAnyTenant: async (kind, refKey) => ok([...rows.values()].find((r) => r.kind === kind && r.refKey === refKey) ?? null),
  };
  const writer = {
    insert: async (r) => (rows.set(key(r.tenantId, r.kind, r.id), copy(r)), ok(undefined)),
    update: async (r, expected) => {
      const cur = rows.get(key(r.tenantId, r.kind, r.id));
      if (!cur || (expected && cur.updatedAt.getTime() !== expected.getTime())) return ok(false);
      rows.set(key(r.tenantId, r.kind, r.id), copy(r));
      return ok(true);
    },
    remove: async (t, id, kind) => (rows.delete(key(t, kind, id)), ok(undefined)),
  };
  /** For tests that look inside: a record by kind and id, whichever organisation it belongs to. */
  const find = (kind, id) => [...rows.values()].find((r) => r.kind === kind && r.id === id);
  const put = (r) => rows.set(key(r.tenantId, r.kind, r.id), r);
  return { rows, reader, writer, find, put };
}
