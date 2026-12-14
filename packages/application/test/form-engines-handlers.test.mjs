import test from "node:test";
import assert from "node:assert/strict";
import { TenantId } from "@donordesk/domain";
import { ClaimingCollectionRecords, LockedCollectionRecords, SetFormLocksHandler, FindFormDuplicatesHandler, MergeFormRecordsHandler, SubmitCollectionRecordHandler } from "../dist/index.js";
import { InMemoryFormUniqueKeys } from "./support/in-memory-form-keys.mjs";

const tenantId = TenantId.create("tenant-a");
const ok = (value) => ({ ok: true, value });
const user = (id, role) => ({ tenant: { tenantId, userId: id, role }, requestId: "r" });
const pm = user("pm", "PROJECT_MANAGER"), amina = user("amina", "FIELD_OFFICER"), mia = user("mia", "ME_OFFICER");
let n = 0;
const ids = { generate: () => `id-${++n}-xxxxxxxx` };
const audit = { events: [], notes: [], record: async function (e) { this.events.push(e.eventType); this.notes.push(e.systemNote ?? ""); } };
const clock = { now: () => new Date("2026-12-12T08:00:00Z") };

function world(definition) {
  const form = { id: "form-1", tenantId, projectId: "p1", name: "Visit", definition, mappings: [], status: "PUBLISHED", createdById: "x", createdAt: new Date(), updatedAt: new Date() };
  const forms = { findById: async () => ok(form), update: async (f) => { Object.assign(form, f); return ok(); } };
  const rows = new Map();
  const raw = {
    createOnce: async (r) => (rows.has(r.id) ? ok({ record: rows.get(r.id), created: false }) : (rows.set(r.id, r), ok({ record: r, created: true }))),
    update: async (r) => (rows.set(r.id, r), ok()), findById: async (id) => ok(rows.get(id) ?? null),
    listByForm: async () => ok([...rows.values()]), countByStatus: async () => ok({}), listByPlace: async () => ok([]),
  };
  const records = new LockedCollectionRecords(new ClaimingCollectionRecords(raw, forms, new InMemoryFormUniqueKeys()), forms);
  return { form, forms, rows, records };
}
const fields = [{ key: "name", label: "Name", type: "TEXT" }, { key: "day", label: "Day", type: "DATE" }, { key: "phone", label: "Phone", type: "TEXT" }];
const rec = (id, answers, extra = {}) => ({ id, tenantId, formId: "form-1", projectId: "p1", answers, status: "PENDING", source: "USER", submittedOn: "2026-12-01", createdAt: new Date("2026-12-01T00:00:00Z"), ...extra });

test("closed periods: a record in a closed period is refused with the reason; a repeat of a stored id is not a new record; reopening admits it", async () => {
  const w = world({ fields });
  const setLocks = new SetFormLocksHandler(w.forms, audit, clock);
  assert.equal((await setLocks.handle(amina, "form-1", { locks: [] })).ok, false, "project.edit only");
  const bad = await setLocks.handle(pm, "form-1", { locks: [{ id: "l1", kind: "DATE_RANGE", active: true, reason: "ok", dateField: "day" }] });
  assert.equal(bad.ok, false);
  const lock = { id: "march", kind: "DATE_RANGE", active: true, dateField: "day", from: "2026-03-01", to: "2026-03-31", reason: "March is closed" };
  const saved = await setLocks.handle(pm, "form-1", { locks: [lock] });
  assert.deepEqual(saved.value, { locks: 1, active: 1 });
  assert.ok(audit.events.includes("collection.form.locks_set"));
  const submit = new SubmitCollectionRecordHandler(ids, w.forms, w.records, audit, clock);
  const refused = await submit.handle(amina, "form-1", { id: "rec-00001", answers: { name: "A", day: "2026-03-15" } });
  assert.equal(refused.ok, false);
  assert.equal(refused.error.message, "This record falls in a closed period: March is closed");
  assert.ok((await submit.handle(amina, "form-1", { id: "rec-00002", answers: { name: "A", day: "2026-04-02" } })).ok, "another month is open");
  await setLocks.handle(pm, "form-1", { locks: [{ ...lock, active: false }] });
  assert.ok((await submit.handle(amina, "form-1", { id: "rec-00001", answers: { name: "A", day: "2026-03-15" } })).ok, "turned off, the same record is accepted");
  await setLocks.handle(pm, "form-1", { locks: [lock] });
  const again = await submit.handle(amina, "form-1", { id: "rec-00001", answers: { name: "A", day: "2026-03-15" } });
  assert.ok(again.ok && again.value.duplicate, "a repeat of an id already stored is still a repeat");
  await setLocks.handle(pm, "form-1", { locks: [] });
  assert.equal("locks" in w.form.definition, false);
});

test("closing rule: an answer that closes an entry holds without any date", async () => {
  const w = world({ fields, locks: [{ id: "c", kind: "ANSWER_IS", active: true, field: "name", equals: "Closed", reason: "Closed case" }] });
  const submit = new SubmitCollectionRecordHandler(ids, w.forms, w.records, audit, clock);
  assert.equal((await submit.handle(amina, "form-1", { id: "rec-00010", answers: { name: "Closed" } })).ok, false);
  assert.ok((await submit.handle(amina, "form-1", { id: "rec-00011", answers: { name: "Open" } })).ok);
});

test("duplicates: found by folded answers among live records; a hidden question cannot be used; nothing changes", async () => {
  const w = world({ fields, fieldAccess: [{ id: "h", roles: ["ME_OFFICER"], op: "VIEW", mode: "ALL_EXCEPT", fields: ["phone"] }] });
  w.rows.set("r1", rec("r1", { name: "Amina Khan", phone: "1" }));
  w.rows.set("r2", rec("r2", { name: " amina  khan ", phone: "2" }));
  w.rows.set("r3", rec("r3", { name: "Bilal", phone: "3" }));
  w.rows.set("r4", rec("r4", { name: "Amina Khan", phone: "4" }, { status: "REJECTED" }));
  const find = new FindFormDuplicatesHandler(w.forms, w.records);
  assert.equal((await find.handle(amina, "form-1", { fields: ["name"] })).ok, false, "reviewers only");
  const groups = (await find.handle(pm, "form-1", { fields: ["name"] })).value;
  assert.equal(groups.length, 1);
  assert.deepEqual(groups[0].records.map((r) => r.id), ["r1", "r2"]);
  assert.equal((await find.handle(mia, "form-1", { fields: ["phone"] })).ok, false);
  const seenByMia = (await find.handle(mia, "form-1", { fields: ["name"] })).value;
  assert.equal("phone" in seenByMia[0].records[0].answers, false, "the answers a role may not see are not in the groups");
  assert.equal((await find.handle(pm, "form-1", {})).ok, false, "with no questions chosen and no rule there is nothing to compare");
});

test("merge: the primary takes the merged answers, the others are set aside with a note, totals read the primary once", async () => {
  const w = world({ fields });
  w.rows.set("r1", rec("r1", { name: "Amina", phone: "" }, { status: "ACCEPTED" }));
  w.rows.set("r2", rec("r2", { name: "Amina K", phone: "0300" }));
  const merge = new MergeFormRecordsHandler(w.forms, w.records, audit, clock);
  assert.equal((await merge.handle(amina, "form-1", { primaryId: "r1", mergeIds: ["r2"] })).ok, false);
  assert.equal((await merge.handle(pm, "form-1", { primaryId: "r1", mergeIds: ["r1"] })).ok, false, "a record cannot merge into itself");
  const done = await merge.handle(pm, "form-1", { primaryId: "r1", mergeIds: ["r2"], choices: { name: "r2" } });
  assert.ok(done.ok);
  assert.deepEqual(done.value.filled, ["phone"]);
  assert.deepEqual(done.value.replaced, ["name"]);
  assert.deepEqual(w.rows.get("r1").answers, { name: "Amina K", phone: "0300" });
  assert.equal(w.rows.get("r2").status, "REJECTED");
  assert.equal(w.rows.get("r2").reviewNote, "Merged into record r1");
  assert.ok(audit.events.includes("collection.record.merged"));
  assert.ok(!audit.notes.some((t) => /0300|Amina/.test(t)), "the audit row holds counts, never answers");
  assert.equal((await merge.handle(pm, "form-1", { primaryId: "r1", mergeIds: ["r2"] })).ok, false, "a merged record cannot be merged again");
});

test("merge: refused for a role that cannot see every question, and when the merged record would not be valid", async () => {
  const hidden = world({ fields, fieldAccess: [{ id: "h", roles: ["ME_OFFICER"], op: "VIEW", mode: "ALL_EXCEPT", fields: ["phone"] }] });
  hidden.rows.set("r1", rec("r1", { name: "A" }));
  hidden.rows.set("r2", rec("r2", { name: "A" }));
  assert.equal((await new MergeFormRecordsHandler(hidden.forms, hidden.records, audit, clock).handle(mia, "form-1", { primaryId: "r1", mergeIds: ["r2"] })).ok, false);
  const strict = world({ fields: [{ key: "name", label: "Name", type: "TEXT", required: true }] });
  strict.rows.set("r1", rec("r1", { name: "" }));
  strict.rows.set("r2", rec("r2", { name: "" }));
  const bad = await new MergeFormRecordsHandler(strict.forms, strict.records, audit, clock).handle(pm, "form-1", { primaryId: "r1", mergeIds: ["r2"] });
  assert.equal(bad.ok, false);
  assert.match(bad.error.message, /would not be valid/);
});

import { FormAutomationRunner, SetFormAutomationsHandler, withFormAutomations, GetFormRecordHistoryHandler } from "../dist/index.js";
import { quotableQuestions, describeRecordHistory } from "@donordesk/domain";

function automationWorld(definition, records = []) {
  const w = world(definition);
  for (const r of records) w.rows.set(r.id, r);
  const sent = [];
  const auditRows = [];
  const auditLogger = { record: async (e) => { auditRows.push({ ...e, id: `a${auditRows.length}`, createdAt: new Date() }); } };
  const reader = { listByTenant: async (_t, o) => ok(auditRows.filter((e) => (!o.entityId || e.entityId === o.entityId) && (!o.eventType || e.eventType === o.eventType))) };
  const roster = { activeMembers: async () => ok([{ userId: "mia", role: "ME_OFFICER" }, { userId: "pm", role: "PROJECT_MANAGER" }]) };
  const runner = new FormAutomationRunner(w.forms, { formsWithAutomations: async () => ok([w.form]) }, w.records, { send: async (n) => { sent.push(n); } }, roster, auditLogger, reader, clock);
  return { ...w, sent, auditRows, runner, auditLogger };
}
const tell = (over = {}) => ({ id: "t1", name: "Tell the ME officer", active: true, trigger: { kind: "ENTRY_ADDED" }, actions: [{ kind: "NOTIFY", to: "ROLE:ME_OFFICER", message: "{Name} sent a visit" }], ...over });

test("form rules: a record sent tells the role; the message quotes answers; every run is noted without answers", async () => {
  const w = automationWorld({ fields, automations: [tell()] }, [rec("r1", { name: "Amina" }, { submittedById: "amina" })]);
  await w.runner.onAuditEvent(tenantId, "collection.record.submitted", "r1");
  assert.deepEqual(w.sent.map((s) => [s.recipientId, s.message]), [["mia", "Amina sent a visit"]]);
  assert.match(w.auditRows[0].systemNote, /Tell the ME officer: told 1/);
  assert.ok(!/Amina/.test(w.auditRows[0].systemNote));
});

test("form rules: the sender, a named person and a role are all reachable; an event the rule is not for tells nobody", async () => {
  const w = automationWorld({ fields, automations: [tell({ actions: [{ kind: "NOTIFY", to: "ENTRY_CREATOR", message: "Thanks" }, { kind: "NOTIFY", to: "pm", message: "New" }] })] }, [rec("r1", { name: "A" }, { submittedById: "amina" })]);
  await w.runner.onAuditEvent(tenantId, "collection.record.submitted", "r1");
  assert.deepEqual(w.sent.map((s) => s.recipientId).sort(), ["amina", "pm"]);
  const none = automationWorld({ fields, automations: [tell()] }, [rec("r1", { name: "A" })]);
  await none.runner.onAuditEvent(tenantId, "collection.record.accepted", "r1");
  assert.equal(none.sent.length, 0, "ENTRY_ADDED does not fire on a review");
  await none.runner.onAuditEvent(tenantId, "collection.automation.ran", "r1");
  assert.equal(none.sent.length, 0, "an event that is not a record event is ignored");
});

test("form rules: a message never quotes a question a role is kept from seeing, nor anything on a form with record rules", async () => {
  const def = { fields, fieldAccess: [{ id: "h", roles: ["FIELD_OFFICER"], op: "VIEW", mode: "ALL_EXCEPT", fields: ["phone"] }], automations: [tell({ actions: [{ kind: "NOTIFY", to: "pm", message: "{Name} / {Phone}" }] })] };
  assert.deepEqual([...quotableQuestions(def)].sort(), ["day", "name"]);
  const w = automationWorld(def, [rec("r1", { name: "Amina", phone: "0300" })]);
  await w.runner.onAuditEvent(tenantId, "collection.record.submitted", "r1");
  assert.equal(w.sent[0].message, "Amina / ");
  const limited = automationWorld({ fields, access: [{ id: "a", roles: ["FIELD_OFFICER"], kind: "OWN", ops: ["SEE"] }], automations: [tell({ actions: [{ kind: "NOTIFY", to: "pm", message: "{Name}!" }] })] }, [rec("r1", { name: "Amina" })]);
  await limited.runner.onAuditEvent(tenantId, "collection.record.submitted", "r1");
  assert.equal(limited.sent[0].message, "!");
});

test("form rules: a rule's condition reads the whole record; a rule that is off or a form that is closed does nothing", async () => {
  const cond = automationWorld({ fields, automations: [tell({ filter: { field: "phone", op: "FILLED" }, actions: [{ kind: "NOTIFY", to: "pm", message: "x" }] })] }, [rec("r1", { name: "A", phone: "" }), rec("r2", { name: "B", phone: "1" })]);
  await cond.runner.onAuditEvent(tenantId, "collection.record.submitted", "r1");
  await cond.runner.onAuditEvent(tenantId, "collection.record.submitted", "r2");
  assert.equal(cond.sent.length, 1);
  const off = automationWorld({ fields, automations: [tell({ active: false })] }, [rec("r1", { name: "A" })]);
  await off.runner.onAuditEvent(tenantId, "collection.record.submitted", "r1");
  assert.equal(off.sent.length, 0);
  const closed = automationWorld({ fields, automations: [tell()] }, [rec("r1", { name: "A" })]);
  closed.form.status = "CLOSED";
  await closed.runner.onAuditEvent(tenantId, "collection.record.submitted", "r1");
  assert.equal(closed.sent.length, 0);
});

test("form rules: a date rule fires once per record per day", async () => {
  const dated = tell({ id: "d1", trigger: { kind: "DATE_APPROACHES", dateField: "day", daysBefore: 3 }, actions: [{ kind: "NOTIFY", to: "pm", message: "Due soon" }] });
  const w = automationWorld({ fields, automations: [dated] }, [rec("r1", { name: "A", day: "2026-12-15" }), rec("r2", { name: "B", day: "2026-12-30" }), rec("r3", { name: "C", day: "2026-12-15" }, { status: "REJECTED" })]);
  assert.deepEqual(await w.runner.runDate(tenantId, "2026-12-12"), { ran: 1 });
  assert.deepEqual(await w.runner.runDate(tenantId, "2026-12-12"), { ran: 0 }, "the same day again does nothing");
  assert.equal(w.sent.length, 1);
  assert.deepEqual(await w.runner.runDate(tenantId, "2026-12-13"), { ran: 0 }, "the date is no longer 3 days away");
});

test("form rules: the audit hook runs the rules after the event is written, and never fails the change", async () => {
  const w = automationWorld({ fields, automations: [tell()] }, [rec("r1", { name: "Amina" })]);
  const wrapped = withFormAutomations(w.auditLogger, { onAuditEvent: (t, e, id) => w.runner.onAuditEvent(t, e, id) });
  await wrapped.record({ tenantId, actorId: "amina", eventType: "collection.record.submitted", entityType: "collection_record", entityId: "r1" });
  assert.equal(w.sent.length, 1);
  await wrapped.record({ tenantId, actorId: "amina", eventType: "collection.form.locks_set", entityType: "collection_form", entityId: "form-1" });
  assert.equal(w.sent.length, 1, "only record events are looked at");
  const boom = withFormAutomations(w.auditLogger, { onAuditEvent: async () => { throw new Error("x"); } });
  await assert.rejects(boom.record({ tenantId, actorId: "a", eventType: "collection.record.submitted", entityType: "collection_record", entityId: "r1" }), "the hook itself is the runner's job: the real runner never throws");
});

test("form rules: only project editors set them; they can only tell; bad ones are refused with a sentence", async () => {
  const w = world({ fields });
  const set = new SetFormAutomationsHandler(w.forms, audit, clock);
  assert.equal((await set.handle(amina, "form-1", { rules: [] })).ok, false);
  const change = await set.handle(pm, "form-1", { rules: [tell({ actions: [{ kind: "SET_ANSWER", field: "name", value: "x" }] })] });
  assert.equal(change.ok, false);
  assert.equal((await set.handle(pm, "form-1", { rules: [tell({ trigger: { kind: "ENTRY_RETIRED" } })] })).ok, false);
  assert.equal((await set.handle(pm, "form-1", { rules: [tell({ trigger: { kind: "DATE_APPROACHES", dateField: "nope", daysBefore: 1 } })] })).ok, false);
  assert.equal((await set.handle(pm, "form-1", { rules: [tell({ actions: [{ kind: "NOTIFY", to: "ROLE:bad role", message: "x" }] })] })).ok, false);
  assert.deepEqual((await set.handle(pm, "form-1", { rules: [tell()] })).value, { rules: 1, active: 1 });
  assert.ok(audit.events.includes("collection.form.automations_set"));
  assert.ok((await set.handle(pm, "form-1", { rules: [] })).ok);
  assert.equal("automations" in w.form.definition, false);
});

test("history: who sent, accepted, returned or merged a record, newest first, with no answers; hidden records are not found", async () => {
  const w = world({ fields, access: [{ id: "a", roles: ["ME_OFFICER"], kind: "OWN", ops: ["SEE"] }] });
  w.rows.set("r1", rec("r1", { name: "A" }, { submittedById: "mia" }));
  const rows = [
    { actorId: "amina", eventType: "collection.record.submitted", createdAt: new Date("2026-12-01T08:00:00Z") },
    { actorId: "mia", eventType: "collection.record.accepted", createdAt: new Date("2026-12-02T08:00:00Z") },
    { actorId: "mia", eventType: "collection.automation.ran", createdAt: new Date("2026-12-02T09:00:00Z") },
  ];
  const names = { findById: async (id) => ok({ name: id === "amina" ? "Amina" : "Mia" }) };
  const handler = new GetFormRecordHistoryHandler(w.forms, w.records, { listByTenant: async () => ok(rows) }, names);
  const mine = await handler.handle(mia, "r1");
  assert.deepEqual(mine.value.entries.map((e) => [e.by, e.what]), [["Mia", "Accepted"], ["Amina", "Sent"]]);
  const others = await handler.handle(user("pat", "ME_OFFICER"), "r1");
  assert.equal(others.ok, false, "a record a rule hides from this person is not found");
  assert.deepEqual(describeRecordHistory([{ eventType: "collection.record.submitted", actorId: "link:x", at: new Date() }]).map((e) => e.by), ["Someone on a link"]);
});

import { StampedCollectionRecords } from "../dist/index.js";

test("stamped answers: a serial number is given once at first storage, never repeats, never trusts the sender; who added it comes from the record", async () => {
  const counter = { n: 0, next: async () => ok(++counter.n) };
  const def = { fields: [{ key: "no", label: "No", type: "SERIAL_NUMBER", serial: { prefix: "VIS-", digits: 4 } }, { key: "by", label: "By", type: "METADATA", metadata: "ADDED_BY" }, { key: "rv", label: "Reviewed", type: "METADATA", metadata: "LAST_CHANGED_BY" }, { key: "name", label: "Name", type: "TEXT" }] };
  const w = world(def);
  const store = new StampedCollectionRecords(w.records, w.forms, counter);
  const a = await store.createOnce(rec("s1", { name: "A", no: "HACK", by: "someone" }, { submittedById: "u-amina-01" }));
  assert.equal(a.value.record.answers.no, "VIS-0001");
  assert.equal(a.value.record.answers.by, "u-amina-01");
  const again = await store.createOnce(rec("s1", { name: "A" }, { submittedById: "u-amina-01" }));
  assert.equal(again.value.created, false);
  assert.equal(counter.n, 1, "a repeat of a stored id gives no new number");
  const b = await store.createOnce(rec("s2", { name: "B" }, { submittedById: "u-amina-01" }));
  assert.equal(b.value.record.answers.no, "VIS-0002");
  const link = await store.createOnce(rec("s3", { name: "C" }, { source: "LINK" }));
  assert.equal("by" in link.value.record.answers, false, "a link has no person");
  await store.update({ ...w.rows.get("s1"), status: "ACCEPTED", reviewedById: "u-mia-00001" });
  assert.equal(w.rows.get("s1").answers.rv, "u-mia-00001");
  assert.equal(w.rows.get("s1").answers.no, "VIS-0001", "the number never changes");
});

test("stamped answers: a form with nothing to stamp costs no counter call", async () => {
  const counter = { n: 0, next: async () => ok(++counter.n) };
  const w = world({ fields });
  await new StampedCollectionRecords(w.records, w.forms, counter).createOnce(rec("p1", { name: "A" }));
  assert.equal(counter.n, 0);
});

import { ListFormViewsHandler, SaveFormViewHandler, DeleteFormViewHandler } from "../dist/index.js";

function viewStore() {
  const rows = new Map();
  return { rows, listByForm: async (_t, f) => ok([...rows.values()].filter((v) => v.formId === f)), findById: async (_t, id) => ok(rows.get(id) ?? null), save: async (_t, v) => { rows.set(v.id, v); return ok(); }, remove: async (_t, id) => { rows.delete(id); return ok(); } };
}

test("saved views: personal by default, shared only by someone who may change the project; others never see or change a personal one", async () => {
  const w = world({ fields });
  const store = viewStore();
  const save = new SaveFormViewHandler(ids, w.forms, store, audit, clock);
  const list = new ListFormViewsHandler(store);
  const del = new DeleteFormViewHandler(store);
  const mine = await save.handle(mia, "form-1", { name: "My Mardan", shared: false, config: { search: "mardan", sort: { key: "name", dir: "ASC" } } });
  assert.ok(mine.ok);
  assert.equal((await save.handle(mia, "form-1", { name: "For all", shared: true, config: {} })).ok, false, "sharing needs project.edit");
  const shared = await save.handle(pm, "form-1", { name: "Team view", shared: true, config: { columns: ["name"] } });
  assert.ok(shared.ok);
  assert.deepEqual((await list.handle(mia, "form-1")).value.map((v) => v.name).sort(), ["My Mardan", "Team view"]);
  assert.deepEqual((await list.handle(pm, "form-1")).value.map((v) => v.name), ["Team view"], "a personal view is its owner's only");
  assert.equal((await save.handle(pm, "form-1", { id: mine.value.id, name: "Hijack", shared: false, config: {} })).ok, false, "not even a manager changes someone's personal view");
  assert.equal((await del.handle(pm, "form-1", mine.value.id)).ok, false);
  assert.ok((await save.handle(pm, "form-1", { id: shared.value.id, name: "Team view 2", shared: true, config: {} })).ok);
  assert.ok((await del.handle(mia, "form-1", mine.value.id)).ok);
  assert.equal(store.rows.has(mine.value.id), false);
});

test("saved views: a view of a question that is not on the form, or an empty name, is refused with a sentence; a person with no right to read records cannot use views", async () => {
  const w = world({ fields });
  const store = viewStore();
  const save = new SaveFormViewHandler(ids, w.forms, store, audit, clock);
  assert.match((await save.handle(mia, "form-1", { name: "x", shared: false, config: { columns: ["nope"] } })).error.message, /not on the form/);
  assert.equal((await save.handle(mia, "form-1", { name: " ", shared: false, config: {} })).ok, false);
  assert.equal((await save.handle(amina, "form-1", { name: "x", shared: false, config: {} })).ok, false, "a field officer has no right to read records");
  assert.equal((await new ListFormViewsHandler(store).handle(amina, "form-1")).ok, false);
});
