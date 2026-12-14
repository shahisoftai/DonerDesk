import test from "node:test";
import assert from "node:assert/strict";
import { TenantId } from "@donordesk/domain";
import { ClaimingCollectionRecords, LookupResolver, RecordEntryValueReader, recordsSeenBy, SetFormAccessHandler, SubmitCollectionRecordHandler, ReviewCollectionRecordHandler } from "../dist/index.js";
import { InMemoryFormUniqueKeys } from "./support/in-memory-form-keys.mjs";
import { formKeysContract } from "./support/form-keys-contract.mjs";

formKeysContract("InMemoryFormUniqueKeys", () => new InMemoryFormUniqueKeys());

const tenantId = TenantId.create("tenant-a");
const ok = (value) => ({ ok: true, value });
const user = (id, role) => ({ tenant: { tenantId, userId: id, role }, requestId: "r" });
const admin = user("adm", "ADMIN"), amina = user("amina", "FIELD_OFFICER"), bilal = user("bilal", "FIELD_OFFICER"), pm = user("pm", "PROJECT_MANAGER");
let n = 0;
const ids = { generate: () => `id-${++n}-xxxxxxxx` };
const audit = { events: [], record: async function (e) { this.events.push(e.eventType); } };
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
  const records = new ClaimingCollectionRecords(raw, forms, new InMemoryFormUniqueKeys());
  return { form, forms, records, rows };
}
const visit = { fields: [{ key: "fac", label: "Facility", type: "TEXT" }, { key: "day", label: "Day", type: "DATE" }], noRepeats: [{ id: "once", fields: ["fac"], per: { dateField: "day", period: "MONTH" } }] };

test("no repeats: the second visit in the same month is refused with the sentence; another month, a rejected one and a reopen behave", async () => {
  const w = world(visit);
  const submit = new SubmitCollectionRecordHandler(ids, w.forms, w.records, audit, clock);
  const first = await submit.handle(amina, "form-1", { id: "rec-00001", answers: { fac: "Mardan BHU", day: "2026-12-03" } });
  assert.ok(first.ok);
  const dup = await submit.handle(bilal, "form-1", { id: "rec-00002", answers: { fac: "mardan bhu ", day: "2026-12-20" } });
  assert.equal(dup.ok, false);
  assert.equal(dup.error.message, "Another record already has the same Facility in the same month.");
  assert.ok((await submit.handle(bilal, "form-1", { id: "rec-00003", answers: { fac: "Mardan BHU", day: "2027-01-02" } })).ok);
  // re-sending the first (a bad connection) is stored once and is not a repeat of itself
  const again = await submit.handle(amina, "form-1", { id: "rec-00001", answers: { fac: "Mardan BHU", day: "2026-12-03" } });
  assert.equal(again.value.duplicate, true);
  // rejecting frees the answers; reopening is refused while a live record holds them
  const review = new ReviewCollectionRecordHandler(w.records, audit, clock, w.forms);
  assert.ok((await review.handle(pm, "rec-00001", { decision: "REJECT", note: "wrong" })).ok);
  assert.ok((await submit.handle(bilal, "form-1", { id: "rec-00004", answers: { fac: "Mardan BHU", day: "2026-12-09" } })).ok);
  const reopen = await review.handle(pm, "rec-00001", { decision: "REOPEN" });
  assert.equal(reopen.ok, false);
  assert.match(reopen.error.message, /Another record already has the same Facility/);
});

test("a form with no rule is untouched by the claim", async () => {
  const w = world({ fields: visit.fields });
  const submit = new SubmitCollectionRecordHandler(ids, w.forms, w.records, audit, clock);
  assert.ok((await submit.handle(amina, "form-1", { id: "rec-10001", answers: { fac: "A", day: "2026-12-03" } })).ok);
  assert.ok((await submit.handle(amina, "form-1", { id: "rec-10002", answers: { fac: "A", day: "2026-12-03" } })).ok);
});

const refDef = { fields: [{ key: "facility", label: "Facility", type: "REFERENCE", list: "list-1" }, { key: "district", label: "District", type: "LOOKED_UP", lookup: { from: "facility", field: "district" } }] };
const entry = { id: "entry-0001", listId: "list-1", createdById: "adm", values: { district: "Mardan" }, version: 3 };
const entries = { findById: async (_t, id) => ok(id === entry.id ? entry : null) };
const noRules = { forList: async () => ok([]) };

test("looked up: the picked entry's answer is copied as a snapshot, anything sent is ignored, a hidden value is missing", async () => {
  const w = world(refDef);
  const resolver = new LookupResolver(new RecordEntryValueReader(entries, noRules));
  const submit = new SubmitCollectionRecordHandler(ids, w.forms, w.records, audit, clock, undefined, undefined, resolver);
  const sent = await submit.handle(admin, "form-1", { id: "rec-20001", answers: { facility: "entry-0001", district: "Hacked" } });
  assert.ok(sent.ok);
  assert.deepEqual(w.rows.get("rec-20001").answers.district, { value: "Mardan", entryId: "entry-0001", version: 3 });
  // a field officer is invisible to a list with no rule naming them: the value is missing, never guessed
  const hidden = await submit.handle(amina, "form-1", { id: "rec-20002", answers: { facility: "entry-0001" } });
  assert.ok(hidden.ok);
  assert.equal("district" in w.rows.get("rec-20002").answers, false);
  // a later change to the entry never rewrites the old record
  entry.values = { district: "Swat" }; entry.version = 4;
  assert.equal(w.rows.get("rec-20001").answers.district.value, "Mardan");
  entry.values = { district: "Mardan" }; entry.version = 3;
  // an entry of another list is not read
  const wrongList = await new RecordEntryValueReader(entries, noRules).valuesOf({ tenantId, userId: "adm", role: "ADMIN" }, "list-2", "entry-0001");
  assert.equal(wrongList.value, null);
});

test("who sees which records: no rule = everything; with rules only what a rule names; admin never held; totals untouched", async () => {
  const rec = (by) => ({ id: `r-${by}`, submittedById: by, answers: { district: by === "amina" ? "Mardan" : "Swat" } });
  const records = [rec("amina"), rec("bilal")];
  assert.equal(recordsSeenBy(amina, {}, records, "SEE").length, 2);
  const own = { access: [{ id: "a", roles: ["FIELD_OFFICER"], kind: "OWN", ops: ["SEE"] }] };
  assert.deepEqual(recordsSeenBy(amina, own, records, "SEE").map((r) => r.id), ["r-amina"]);
  assert.equal(recordsSeenBy(admin, own, records, "SEE").length, 2);
  assert.equal(recordsSeenBy(pm, own, records, "SEE").length, 0, "a rule written for field officers does not cover a project manager");
  assert.equal(recordsSeenBy(amina, own, records, "EXPORT").length, 0);
  const mine = { access: [{ id: "b", roles: [], kind: "FIELD_IS_MY_VALUE", ops: ["SEE"], field: "district", userValues: { amina: "Mardan" } }] };
  assert.deepEqual(recordsSeenBy(amina, mine, records, "SEE").map((r) => r.id), ["r-amina"]);
});

test("SetFormAccessHandler: project.edit only, rules are checked, a redesign keeps them", async () => {
  const w = world({ fields: [{ key: "district", label: "District", type: "TEXT" }] });
  const set = new SetFormAccessHandler(w.forms, audit, clock);
  assert.equal((await set.handle(amina, "form-1", { rules: [] })).ok, false);
  const bad = await set.handle(pm, "form-1", { rules: [{ id: "a", roles: [], kind: "FIELD_IS_MY_VALUE", ops: ["SEE"], field: "nope", userValues: { x: "y" } }] });
  assert.equal(bad.ok, false);
  assert.ok((await set.handle(pm, "form-1", { rules: [{ id: "a", roles: ["FIELD_OFFICER"], kind: "OWN", ops: ["SEE", "EXPORT"] }] })).ok);
  assert.equal(w.form.definition.access.length, 1);
  assert.ok(audit.events.includes("collection.form.access_set"));
  assert.ok((await set.handle(pm, "form-1", { rules: [] })).ok);
  assert.equal("access" in w.form.definition, false);
});

test("offline pack: only lists a person may use travel, with only the answers a form copies or narrows by", async () => {
  const { PackListEntries } = await import("../dist/index.js");
  const lists = { findById: async (_t, id) => ok({ id, name: "Facilities", definition: { fields: [{ key: "name", label: "Name", type: "TEXT" }] } }) };
  const e = (id, name, createdById) => ({ id, listId: "l1", createdById, values: { name, district: "mardan", phone: "0300" }, version: 1 });
  const entries = { query: async () => ok({ total: 2, entries: [e("e1", "A", "adm"), e("e2", "B", "bilal")] }) };
  const rules = (r) => ({ forList: async () => ok(r) });
  const read = (ctx, r, wanted = [{ listId: "l1", fields: ["district"] }]) => new PackListEntries(lists, entries, rules(r)).read(ctx, wanted);
  const open = await read(admin, []);
  assert.deepEqual(open[0].entries.map((x) => [x.label, x.values]), [["A", { district: "mardan" }], ["B", { district: "mardan" }]], "the phone number never travels");
  assert.equal((await read(amina, [])).length, 0, "a field officer with no rule naming them gets nothing");
  const own = await read(bilal, [{ id: "a", roles: ["FIELD_OFFICER"], kind: "OWN", ops: ["SEE"] }]);
  assert.deepEqual(own[0].entries.map((x) => x.label), ["B"]);
});
