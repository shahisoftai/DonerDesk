import { createHash, randomUUID } from "node:crypto";
import { Prisma, type PrismaClient } from "@prisma/client";
import { DomainError, TenantId, type Result } from "@donordesk/domain";
import type {
  EntryHistoryRow, EntryQuery, EntrySaveConflict, EntryWrite, IEntryHistory, IEntryReader, IEntryWriter, IListReader, IListWriter, StoredEntry, StoredList,
} from "@donordesk/application";

const fail = (e: unknown): { ok: false; error: DomainError } => ({ ok: false, error: DomainError.validation(e instanceof Error ? e.message : "The list could not be saved.") });
const okv = <T>(value: T): Result<T, DomainError> => ({ ok: true, value });
const hash = (key: string): string => createHash("sha256").update(key).digest("hex");
const searchTextOf = (values: Record<string, unknown>): string => JSON.stringify(Object.values(values)).toLowerCase().slice(0, 4000);
/** A path inside a repeat counts as one question however many rows it has ("rows[3].who" → "rows[].who"). */
const questionPath = (path: string): string => path.replace(/\[\d+\]/g, "[]");

type ListRow = NonNullable<Awaited<ReturnType<PrismaClient["recordList"]["findFirst"]>>>;
type EntryRow = NonNullable<Awaited<ReturnType<PrismaClient["listEntry"]["findFirst"]>>>;

const toList = (r: ListRow): StoredList => {
  const design = JSON.parse(r.designJson) as Omit<StoredList, "id" | "tenantId" | "name" | "version" | "createdById" | "createdAt" | "updatedAt" | "retiredAt">;
  return { ...design, id: r.id, tenantId: TenantId.create(r.tenantId), name: r.name, version: r.version, createdById: r.createdById, createdAt: r.createdAt, updatedAt: r.updatedAt, retiredAt: r.retiredAt ?? undefined };
};
const designOf = (l: StoredList): string => JSON.stringify({ noun: l.noun, definition: l.definition, noRepeats: l.noRepeats, displayFields: l.displayFields, restricted: l.restricted, review: l.review });
const toEntry = (r: EntryRow): StoredEntry => ({
  id: r.id, tenantId: TenantId.create(r.tenantId), listId: r.listId, values: JSON.parse(r.valuesJson) as Record<string, unknown>, state: r.state as StoredEntry["state"],
  ...(r.reviewState ? { reviewState: r.reviewState as StoredEntry["reviewState"] } : {}),
  version: r.version, createdById: r.createdById, createdAt: r.createdAt, updatedAt: r.updatedAt,
});

/** Lists: one adapter behind the reader and the writer ports. */
export class PrismaListStore implements IListReader, IListWriter {
  constructor(private readonly prisma: PrismaClient) {}
  async findById(tenantId: TenantId, id: string): Promise<Result<StoredList | null, DomainError>> {
    try { const r = await this.prisma.recordList.findFirst({ where: { id, tenantId: tenantId.toString() } }); return okv(r ? toList(r) : null); } catch (e) { return fail(e); }
  }
  async listAll(tenantId: TenantId): Promise<Result<StoredList[], DomainError>> {
    try { return okv((await this.prisma.recordList.findMany({ where: { tenantId: tenantId.toString() }, orderBy: { name: "asc" } })).map(toList)); } catch (e) { return fail(e); }
  }
  async create(l: StoredList): Promise<Result<void, DomainError>> {
    try {
      await this.prisma.recordList.create({ data: { id: l.id, tenantId: l.tenantId.toString(), name: l.name, designJson: designOf(l), version: l.version, createdById: l.createdById, createdAt: l.createdAt, updatedAt: l.updatedAt } });
      return okv(undefined);
    } catch (e) { return fail(e); }
  }
  async update(l: StoredList, expectedVersion: number): Promise<Result<void, DomainError>> {
    try {
      const done = await this.prisma.recordList.updateMany({ where: { id: l.id, tenantId: l.tenantId.toString(), version: expectedVersion }, data: { name: l.name, designJson: designOf(l), version: l.version, updatedAt: l.updatedAt, retiredAt: l.retiredAt ?? null } });
      return done.count ? okv(undefined) : { ok: false, error: DomainError.conflict("Someone else changed this list since you opened it. Open it again to see their change.") };
    } catch (e) { return fail(e); }
  }
}

/** Entries, their "no repeats" keys, links and history. A save is one transaction: everything, or nothing. */
export class PrismaEntryStore implements IEntryReader, IEntryWriter, IEntryHistory {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(tenantId: TenantId, id: string): Promise<Result<StoredEntry | null, DomainError>> {
    try { const r = await this.prisma.listEntry.findFirst({ where: { id, tenantId: tenantId.toString() } }); return okv(r ? toEntry(r) : null); } catch (e) { return fail(e); }
  }

  async query(tenantId: TenantId, listId: string, q: EntryQuery): Promise<Result<{ entries: StoredEntry[]; total: number }, DomainError>> {
    try {
      const where: Prisma.ListEntryWhereInput = {
        tenantId: tenantId.toString(), listId,
        ...(q.state && q.state !== "ALL" ? { state: q.state } : {}),
        ...(q.search ? { searchText: { contains: q.search.toLowerCase() } } : {}),
        // The answer is matched in the stored JSON text; a picker narrows on one plain answer, so this stays exact.
        ...(q.where ? { valuesJson: { contains: `${JSON.stringify(q.where.field)}:${JSON.stringify(q.where.equals)}` } } : {}),
        // Who may see which entries: an entry matching any clause is shown (the answer is matched in the stored JSON, as above).
        ...(q.restrict ? { OR: q.restrict.map((c) => ("createdById" in c ? { createdById: c.createdById } : { valuesJson: { contains: `${JSON.stringify(c.field)}:${JSON.stringify(c.equals)}` } })) } : {}),
      };
      if (q.restrict && q.restrict.length === 0) return okv({ entries: [], total: 0 });
      const [rows, total] = await Promise.all([
        this.prisma.listEntry.findMany({ where, orderBy: [{ createdAt: "asc" }, { id: "asc" }], take: q.limit, skip: q.offset }),
        this.prisma.listEntry.count({ where }),
      ]);
      return okv({ entries: rows.map(toEntry), total });
    } catch (e) { return fail(e); }
  }

  async existing(tenantId: TenantId, listId: string, ids: ReadonlyArray<string>): Promise<Result<Set<string>, DomainError>> {
    try {
      const rows = await this.prisma.listEntry.findMany({ where: { tenantId: tenantId.toString(), listId, id: { in: [...ids] } }, select: { id: true } });
      return okv(new Set(rows.map((r) => r.id)));
    } catch (e) { return fail(e); }
  }

  async referencing(tenantId: TenantId, entryId: string): Promise<Result<StoredEntry[], DomainError>> {
    try {
      const links = await this.prisma.listLink.findMany({ where: { tenantId: tenantId.toString(), toEntry: entryId }, select: { fromEntry: true } });
      const rows = await this.prisma.listEntry.findMany({ where: { id: { in: [...new Set(links.map((l) => l.fromEntry))] }, state: "LIVE" } });
      return okv(rows.map(toEntry));
    } catch (e) { return fail(e); }
  }

  async linkedCounts(tenantId: TenantId, entryId: string): Promise<Result<Array<{ listId: string; path: string; count: number }>, DomainError>> {
    try {
      const links = await this.prisma.listLink.findMany({ where: { tenantId: tenantId.toString(), toEntry: entryId } });
      const live = new Set((await this.prisma.listEntry.findMany({ where: { id: { in: [...new Set(links.map((l) => l.fromEntry))] }, state: "LIVE" }, select: { id: true } })).map((r) => r.id));
      const counts = new Map<string, number>();
      for (const l of links) if (live.has(l.fromEntry)) { const k = `${l.fromListId}|${questionPath(l.path)}`; counts.set(k, (counts.get(k) ?? 0) + 1); }
      return okv([...counts].map(([k, count]) => { const [listId, path] = k.split("|") as [string, string]; return { listId, path, count }; }));
    } catch (e) { return fail(e); }
  }

  async save(w: EntryWrite): Promise<Result<{ conflict?: EntrySaveConflict }, DomainError>> {
    const t = w.entry.tenantId.toString();
    try {
      return okv(await this.prisma.$transaction(async (tx) => {
        const cur = await tx.listEntry.findFirst({ where: { id: w.entry.id } });
        // An id belongs to one organisation for ever; another organisation's entry is never touched or named.
        if (cur && cur.tenantId !== t) throw new Error("This entry could not be saved. Try again.");
        if (w.expectedVersion === undefined ? cur : !cur || cur.version !== w.expectedVersion || cur.tenantId !== t) return { conflict: { kind: "STALE" } as const };
        const stateOnly = !!cur && w.repeatKeys.length === 0 && w.links.length === 0 && cur.valuesJson === JSON.stringify(w.entry.values);
        if (!stateOnly) {
          for (const k of w.repeatKeys) {
            const held = await tx.listUniqueKey.findUnique({ where: { tenantId_listId_ruleId_keyHash: { tenantId: t, listId: w.entry.listId, ruleId: k.ruleId, keyHash: hash(k.key) } } });
            if (!held || held.entryId === w.entry.id) continue;
            const holder = await tx.listEntry.findFirst({ where: { id: held.entryId }, select: { state: true } });
            if (holder?.state === "LIVE") return { conflict: { kind: "REPEAT", ruleId: k.ruleId, otherEntryId: held.entryId } as const };
            // A retired entry's key is given up the moment a live entry needs it.
            await tx.listUniqueKey.delete({ where: { tenantId_listId_ruleId_keyHash: { tenantId: t, listId: w.entry.listId, ruleId: k.ruleId, keyHash: hash(k.key) } } });
          }
          await tx.listUniqueKey.deleteMany({ where: { entryId: w.entry.id } });
          if (w.repeatKeys.length) await tx.listUniqueKey.createMany({ data: w.repeatKeys.map((k) => ({ tenantId: t, listId: w.entry.listId, ruleId: k.ruleId, keyHash: hash(k.key), entryId: w.entry.id })) });
          await tx.listLink.deleteMany({ where: { fromEntry: w.entry.id } });
          if (w.links.length) await tx.listLink.createMany({ data: w.links.map((l) => ({ tenantId: t, fromEntry: w.entry.id, fromListId: w.entry.listId, path: l.path, toListId: l.list, toEntry: l.entryId })), skipDuplicates: true });
        }
        const data = { valuesJson: JSON.stringify(w.entry.values), searchText: searchTextOf(w.entry.values), state: w.entry.state, reviewState: w.entry.reviewState ?? null, version: w.entry.version, updatedAt: w.entry.updatedAt };
        if (cur) await tx.listEntry.update({ where: { id: w.entry.id }, data });
        else await tx.listEntry.create({ data: { ...data, id: w.entry.id, tenantId: t, listId: w.entry.listId, createdById: w.entry.createdById, createdAt: w.entry.createdAt } });
        const h = w.history;
        await tx.listEntryHistory.create({ data: { id: randomUUID(), tenantId: t, entryId: h.entryId, version: h.version, actorId: h.actorId, via: h.via, at: h.at, changesJson: JSON.stringify(h.changes), note: h.note ?? null } });
        return {};
      }));
    } catch (e) {
      // Two writers raced for the same key or the same new id: the database's own constraint decided, and nothing was written.
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
        const k = w.repeatKeys[0];
        if (!k) return okv({ conflict: { kind: "STALE" } });
        const held = await this.prisma.listUniqueKey.findFirst({ where: { tenantId: t, listId: w.entry.listId, keyHash: { in: w.repeatKeys.map((x) => hash(x.key)) } } });
        return okv({ conflict: held ? { kind: "REPEAT", ruleId: held.ruleId, otherEntryId: held.entryId } : { kind: "STALE" } });
      }
      return fail(e);
    }
  }

  async forEntry(tenantId: TenantId, entryId: string): Promise<Result<EntryHistoryRow[], DomainError>> {
    try {
      const rows = await this.prisma.listEntryHistory.findMany({ where: { tenantId: tenantId.toString(), entryId }, orderBy: [{ version: "asc" }, { at: "asc" }] });
      return okv(rows.map((r) => ({ entryId: r.entryId, version: r.version, actorId: r.actorId, via: r.via as EntryHistoryRow["via"], at: r.at, changes: JSON.parse(r.changesJson) as EntryHistoryRow["changes"], note: r.note ?? undefined })));
    } catch (e) { return fail(e); }
  }
}
