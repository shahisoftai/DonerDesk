import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { TenantId } from "@donordesk/domain";
import { PrismaEntryStore, PrismaListStore } from "../dist/repositories/records.js";
import { recordStoreContract } from "../../application/test/support/record-store-contract.mjs";

/** Phase 72: the Prisma stores pass the same contract as the in-memory ones. Opt-in: needs a migrated scratch database. */
const url = process.env.UOW_VERIFY_DATABASE_URL;
const t = url ? test : test.skip;
const prisma = url ? new PrismaClient({ datasources: { db: { url } } }) : null;
test.after(async () => { await prisma?.$disconnect(); });

const make = async () => {
  const lists = new PrismaListStore(prisma);
  const entries = new PrismaEntryStore(prisma);
  // A fresh tenant per test; ids are made unique per run by the contract's fixed ids living under that tenant only.
  const tenantId = TenantId.create(randomUUID());
  await prisma.listEntry.deleteMany({ where: { id: { startsWith: "ent_" } } });
  await prisma.listUniqueKey.deleteMany({ where: { entryId: { startsWith: "ent_" } } });
  await prisma.listLink.deleteMany({ where: { fromEntry: { startsWith: "ent_" } } });
  await prisma.recordList.deleteMany({ where: { id: { startsWith: "lst_contract" } } });
  return { listReader: lists, listWriter: lists, entryReader: entries, writer: entries, historyReader: entries, tenantId };
};

if (url) recordStoreContract(test, make);

t("two writers racing for the same answer: exactly one is stored, the other is told which entry holds it", async () => {
  const s = await make();
  const now = new Date();
  await s.listWriter.create({ id: "lst_contract01", tenantId: s.tenantId, name: "Facilities", definition: { fields: [{ key: "name", label: "Name", type: "TEXT" }] }, version: 1, createdById: "u", createdAt: now, updatedAt: now });
  const write = (id) => s.writer.save({
    entry: { id, tenantId: s.tenantId, listId: "lst_contract01", values: { name: "Mardan" }, state: "LIVE", version: 1, createdById: "u", createdAt: now, updatedAt: now },
    repeatKeys: [{ ruleId: "r", key: "mardan" }], links: [], history: { entryId: id, version: 1, actorId: "u", via: "FORM", at: now, changes: [] },
  });
  const results = await Promise.all(Array.from({ length: 6 }, (_, i) => write(`ent_race000${i}`)));
  const stored = results.filter((r) => r.ok && !r.value.conflict);
  assert.equal(stored.length, 1);
  for (const r of results.filter((x) => x.value?.conflict)) assert.equal(r.value.conflict.kind, "REPEAT");
  assert.equal(await prisma.listEntry.count({ where: { tenantId: s.tenantId.toString(), listId: "lst_contract01" } }), 1);
});

/* ---------- Phase 72.2-72.10 ---------- */
import { PrismaAutomationStore, PrismaEntryLinkStore, PrismaListSettings } from "../dist/repositories/records-extras.js";
import { createRecordsModule } from "../dist/container/records-module.js";

const entryOf = (t, id, listId, values, extra = {}) => ({ id, tenantId: t, listId, values, state: "LIVE", version: 1, createdById: "u1", createdAt: new Date(), updatedAt: new Date(), ...extra });
const hist = (id) => ({ entryId: id, version: 1, actorId: "u", via: "FORM", at: new Date(), changes: [] });

t("review state, who-can-see-what clauses and what-points-at-an-entry work on real tables", async () => {
  const s = await make();
  const now = new Date();
  await s.listWriter.create({ id: "lst_contract01", tenantId: s.tenantId, name: "A", definition: { fields: [] }, version: 1, createdById: "u", createdAt: now, updatedAt: now });
  await s.listWriter.create({ id: "lst_contract02", tenantId: s.tenantId, name: "B", definition: { fields: [] }, version: 1, createdById: "u", createdAt: now, updatedAt: now });
  const save = (e, links = []) => s.writer.save({ entry: e, repeatKeys: [], links, history: hist(e.id) });
  await save(entryOf(s.tenantId, "ent_r0000001", "lst_contract01", { district: "Mardan" }, { reviewState: "DRAFT", createdById: "amina" }));
  await save(entryOf(s.tenantId, "ent_r0000002", "lst_contract01", { district: "Dir" }, { createdById: "omar" }));
  assert.equal((await s.entryReader.findById(s.tenantId, "ent_r0000001")).value.reviewState, "DRAFT");
  assert.equal((await s.entryReader.findById(s.tenantId, "ent_r0000002")).value.reviewState, undefined);
  const q = (restrict) => s.entryReader.query(s.tenantId, "lst_contract01", { limit: 10, offset: 0, state: "LIVE", restrict });
  assert.equal((await q([{ createdById: "amina" }])).value.total, 1);
  assert.equal((await q([{ field: "district", equals: "Dir" }])).value.entries[0].id, "ent_r0000002");
  assert.equal((await q([{ createdById: "amina" }, { field: "district", equals: "Dir" }])).value.total, 2, "any clause may match");
  assert.deepEqual((await q([])).value, { entries: [], total: 0 });
  assert.equal((await q(undefined)).value.total, 2);
  await save(entryOf(s.tenantId, "ent_p0000001", "lst_contract02", { who: "ent_r0000001" }), [{ path: "who", list: "lst_contract01", entryId: "ent_r0000001" }]);
  assert.deepEqual((await s.entryReader.referencing(s.tenantId, "ent_r0000001")).value.map((e) => e.id), ["ent_p0000001"]);
  assert.deepEqual((await s.entryReader.referencing(s.tenantId, "ent_r0000002")).value, []);
});

t("access rules and closed periods are kept apart per list and replaced whole; automations, their log and public links round-trip", async () => {
  const s = await make();
  const settings = new PrismaListSettings(prisma);
  const rules = settings.accessRules(); const locks = settings.locks();
  assert.deepEqual((await rules.forList(s.tenantId, "lst_contract01")).value, []);
  await rules.replace(s.tenantId, "lst_contract01", [{ id: "r", roles: [], kind: "ALL", ops: ["SEE"] }]);
  await locks.replace(s.tenantId, "lst_contract01", [{ id: "l", kind: "UNTIL_DATE", active: true, dateField: "on", to: "2026-01-31", reason: "closed" }]);
  assert.equal((await rules.forList(s.tenantId, "lst_contract01")).value[0].id, "r");
  assert.equal((await locks.forList(s.tenantId, "lst_contract01")).value[0].id, "l");
  await rules.replace(s.tenantId, "lst_contract01", []);
  assert.deepEqual((await rules.forList(s.tenantId, "lst_contract01")).value, []);
  assert.equal((await locks.forList(s.tenantId, "lst_contract01")).value.length, 1, "replacing one kind leaves the other");

  const autos = new PrismaAutomationStore(prisma);
  const a = { id: "aut_00000001", tenantId: s.tenantId, listId: "lst_contract01", name: "N", active: true, trigger: { kind: "ENTRY_ADDED" }, actions: [{ kind: "NOTIFY", to: "ENTRY_CREATOR", message: "hi" }], createdById: "u", createdAt: new Date() };
  await autos.save(a);
  assert.equal((await autos.forList(s.tenantId, "lst_contract01")).value[0].name, "N");
  assert.equal((await autos.all(s.tenantId)).value.length, 1);
  const at = new Date("2026-12-12T10:00:00Z");
  await autos.log(s.tenantId, { automationId: a.id, entryId: "e1", at, ok: true, note: "Told u" });
  assert.equal((await autos.ranToday(s.tenantId, a.id, "e1", "2026-12-12")).value, true);
  assert.equal((await autos.ranToday(s.tenantId, a.id, "e1", "2026-12-13")).value, false);
  assert.equal((await autos.runs(s.tenantId, a.id, 10)).value[0].note, "Told u");
  assert.ok((await autos.forList(s.tenantId, "lst_contract01")).value[0].lastRunAt);
  await autos.remove(s.tenantId, a.id);
  assert.equal((await autos.all(s.tenantId)).value.length, 0);

  const links = new PrismaEntryLinkStore(prisma);
  const hash = `h-${s.tenantId}`;
  await links.create({ id: `lnk_${Date.now()}`, tenantId: s.tenantId, listId: "lst_contract01", label: "L", tokenHash: hash, createdById: "u", createdAt: new Date(), expiresAt: new Date(Date.now() + 1e7) });
  const found = (await links.findByTokenHash(hash)).value;
  assert.equal(found.label, "L"); assert.equal(found.revokedAt, undefined);
  await links.revoke(s.tenantId, found.id, new Date());
  assert.ok((await links.findByTokenHash(hash)).value.revokedAt);
  assert.equal((await links.findByTokenHash("nope")).value, null);
});

t("the whole module over Postgres: lists, no repeats, access, closed periods, review, import, merge, rules, public link, and a guided change", async () => {
  const sent = [];
  let n = 0;
  const mod = createRecordsModule({ prisma, ids: { generate: () => `db-${Date.now().toString(36)}-${++n}-xxxxxxxx` }, clock: { now: () => new Date() }, audits: { record: async () => {} }, personNotifier: { send: async (x) => { sent.push(x); } } });
  const h = mod.handlers;
  const tenantId = TenantId.create(randomUUID());
  const ctx = (role, userId = role.toLowerCase()) => ({ tenant: { tenantId, userId, role }, requestId: "r" });
  const admin = ctx("ADMIN"); const officer = ctx("FIELD_OFFICER", "amina");
  const fac = (await h.createList.handle(admin, { name: "Facilities", noun: "facility", review: true, definition: { fields: [{ key: "name", label: "Name", type: "TEXT", required: true }, { key: "district", label: "District", type: "TEXT" }, { key: "school", label: "School", type: "TEXT" }] }, noRepeats: [{ id: "r", fields: ["name"] }], displayFields: ["name"] })).value;
  // A field officer reaches a list only when a rule names them (Phase 72 least access).
  await h.saveAccessRules.handle(admin, fac.id, [{ roles: ["FIELD_OFFICER"], kind: "ALL", ops: ["SEE", "ADD", "CHANGE"] }]);
  const a = (await h.saveEntry.handle(officer, fac.id, { answers: { name: "Alpha", district: "Mardan", school: "Alpha School" }, via: "FORM" })).value;
  assert.equal(a.reviewState, "DRAFT");
  assert.match((await h.saveEntry.handle(officer, fac.id, { answers: { name: " alpha " }, via: "LINK" })).error.message, /already has the same Name/);
  assert.equal((await h.moveReview.handle(officer, a.id, "SUBMIT")).value.reviewState, "SUBMITTED");
  await h.saveAccessRules.handle(admin, fac.id, [{ roles: ["FIELD_OFFICER"], kind: "OWN", ops: ["SEE", "ADD", "CHANGE"] }]);
  await h.saveEntry.handle(admin, fac.id, { answers: { name: "Beta" }, via: "FORM" });
  assert.equal((await h.listEntries.handle(officer, fac.id, {})).value.total, 1, "the restriction is applied by the database query");
  assert.equal((await h.listEntries.handle(admin, fac.id, {})).value.total, 2);
  await h.saveLocks.handle(admin, fac.id, [{ kind: "ANSWER_IS", active: true, field: "district", equals: "Mardan", reason: "Mardan is checked" }]);
  assert.match((await h.saveEntry.handle(officer, fac.id, { entryId: a.id, expectedVersion: a.version + 1, answers: { name: "Alpha", district: "Mardan", school: "x" }, via: "FORM" })).error.message, /closed/);
  const impR = await h.applyImport.handle(admin, fac.id, [{ Name: "Gamma", District: "Swat" }, { Name: "beta", District: "Dir" }], "MERGE");
  assert.equal(impR.ok, true, impR.error?.message);
  const imp = impR.value;
  assert.deepEqual([imp.added, imp.merged], [1, 1]);
  const rule = (await h.saveAutomation.handle(admin, fac.id, { name: "New", active: true, trigger: { kind: "ENTRY_ADDED" }, actions: [{ kind: "NOTIFY", to: "ENTRY_CREATOR", message: "{Name} added" }] })).value;
  await h.saveEntry.handle(admin, fac.id, { answers: { name: "Delta" }, via: "FORM" });
  assert.equal(sent.at(-1).message, "Delta added");
  assert.equal((await h.automationRuns.handle(admin, fac.id, rule.id)).value[0].ok, true);
  const link = (await h.createEntryLink.handle(admin, fac.id, { label: "Public", days: 5 })).value;
  const resolved = (await mod.resolveEntryLink.handle(link.token)).value;
  const visitor = { tenant: { tenantId: resolved.tenantId, userId: `link:${resolved.linkId}`, role: "FIELD_OFFICER" }, requestId: "p" };
  assert.equal((await h.publicSubmitEntry.handle(visitor, fac.id, { name: "From the link" })).ok, true);
  const schools = (await h.createList.handle(admin, { name: "Schools", definition: { fields: [{ key: "name", label: "Name", type: "TEXT" }] }, displayFields: ["name"] })).value;
  await h.saveEntry.handle(admin, schools.id, { answers: { name: "Alpha School" }, via: "FORM" });
  const done = (await h.applyMigration.handle(admin, fac.id, { field: "school", kind: "TO_CHOICE_FROM_LIST", targetListId: schools.id })).value;
  assert.equal(done.changed, 1);
  assert.equal((await h.workOut.handle(admin, fac.id, { groupBy: ["school"], measures: [{ kind: "COUNT" }] })).value.rows.find((r) => r.group[0] === "Alpha School").figures[0], 1);
});
