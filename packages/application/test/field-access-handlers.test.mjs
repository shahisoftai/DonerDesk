import test from "node:test";
import assert from "node:assert/strict";
import { TenantId } from "@donordesk/domain";
import { ClaimingCollectionRecords, recordsSeenBy, definitionSeenBy, hasAccessRules, SetFormAccessHandler, SubmitCollectionRecordHandler, PublicCollectionFormHandler } from "../dist/index.js";
import { InMemoryFormUniqueKeys } from "./support/in-memory-form-keys.mjs";

const tenantId = TenantId.create("tenant-a");
const ok = (value) => ({ ok: true, value });
const user = (id, role) => ({ tenant: { tenantId, userId: id, role }, requestId: "r" });
const admin = user("adm", "ADMIN"), amina = user("amina", "FIELD_OFFICER"), pm = user("pm", "PROJECT_MANAGER");
let n = 0;
const ids = { generate: () => `id-${++n}-xxxxxxxx` };
const audit = { events: [], record: async function (e) { this.events.push(e.eventType); } };
const clock = { now: () => new Date("2026-12-12T08:00:00Z") };

const fields = [
  { key: "name", label: "Name", type: "TEXT" },
  { key: "notes", label: "Clinical notes", type: "TEXT" },
  { key: "weight", label: "Weight", type: "NUMBER" },
  { key: "risk", label: "Risk", type: "CALCULATED", formula: "weight * 2" },
];
function world(definition) {
  const form = { id: "form-1", tenantId, projectId: "p1", name: "Visit", definition, mappings: [], status: "PUBLISHED", createdById: "x", createdAt: new Date(), updatedAt: new Date() };
  const forms = { findById: async () => ok(form), update: async (f) => { Object.assign(form, f); return ok(); } };
  const rows = new Map();
  const raw = {
    createOnce: async (r) => (rows.has(r.id) ? ok({ record: rows.get(r.id), created: false }) : (rows.set(r.id, r), ok({ record: r, created: true }))),
    update: async (r) => (rows.set(r.id, r), ok()), findById: async (id) => ok(rows.get(id) ?? null),
    listByForm: async () => ok([...rows.values()]), countByStatus: async () => ok({}), listByPlace: async () => ok([]),
  };
  return { form, forms, rows, records: new ClaimingCollectionRecords(raw, forms, new InMemoryFormUniqueKeys()) };
}
const hideNotes = { id: "f1", roles: ["FIELD_OFFICER"], op: "VIEW", mode: "ALL_EXCEPT", fields: ["notes"] };

test("records come back without the questions a role may not view; others and administrators see all", () => {
  const def = { fields, fieldAccess: [hideNotes] };
  const recs = [{ id: "r1", submittedById: "x", answers: { name: "A", notes: "secret", weight: 4, risk: 8 } }];
  const seen = recordsSeenBy(amina, def, recs, "SEE")[0].answers;
  assert.deepEqual(seen, { name: "A", weight: 4, risk: 8 }, "notes hidden; risk is kept because the weight it is built from is visible");
  assert.equal("notes" in seen, false);
  assert.equal(recordsSeenBy(admin, def, recs, "SEE")[0].answers.notes, "secret");
  assert.equal(recordsSeenBy(pm, def, recs, "SEE")[0].answers.notes, "secret", "a rule for field officers does not cover a project manager");
  assert.equal(recs[0].answers.notes, "secret", "the stored record is never changed");
});

test("a calculated question built from a hidden one is removed from the answers and the form's columns", () => {
  const def = { fields, fieldAccess: [{ ...hideNotes, fields: ["weight"] }] };
  const recs = [{ id: "r1", answers: { name: "A", weight: 4, risk: 8 } }];
  assert.deepEqual(recordsSeenBy(amina, def, recs, "SEE")[0].answers, { name: "A" });
  assert.deepEqual(definitionSeenBy(amina, def).fields.map((f) => f.key), ["name", "notes"]);
  assert.equal(definitionSeenBy(admin, def), def);
});

test("a form with question rules is never served row by row to a link", () => {
  assert.equal(hasAccessRules({ fieldAccess: [hideNotes] }), true);
  assert.equal(hasAccessRules({}), false);
});

test("adding: answers to questions the person may not change are ignored and named; the others are stored", async () => {
  const w = world({ fields, fieldAccess: [{ id: "e1", roles: ["FIELD_OFFICER"], op: "EDIT", mode: "ONLY", fields: ["name", "weight"] }] });
  const submit = new SubmitCollectionRecordHandler(ids, w.forms, w.records, audit, clock);
  const r = await submit.handle(amina, "form-1", { id: "rec-00001", answers: { name: "A", notes: "tampered", weight: 3 } });
  assert.ok(r.ok);
  assert.deepEqual(r.value.ignored.includes("notes"), true);
  assert.equal("notes" in w.rows.get("rec-00001").answers, false);
  assert.equal(w.rows.get("rec-00001").answers.weight, 3);
});

test("a question the person may not change starts at its starting answer", async () => {
  const withDefault = fields.map((f) => (f.key === "notes" ? { ...f, defaultValue: "none" } : f));
  const w = world({ fields: withDefault, fieldAccess: [{ id: "e1", roles: ["FIELD_OFFICER"], op: "EDIT", mode: "ONLY", fields: ["name"] }] });
  const submit = new SubmitCollectionRecordHandler(ids, w.forms, w.records, audit, clock);
  assert.ok((await submit.handle(amina, "form-1", { id: "rec-00002", answers: { name: "A" } })).ok);
  assert.equal(w.rows.get("rec-00002").answers.notes, "none");
});

test("the public link asks only the questions a rule lets a link change", async () => {
  const w = world({ fields, fieldAccess: [{ id: "e1", roles: ["LINK"], op: "EDIT", mode: "ONLY", fields: ["name"] }] });
  const form = await new PublicCollectionFormHandler(w.forms).handle(tenantId, "form-1");
  assert.deepEqual(form.value.fields.map((f) => f.key), ["name"]);
});

test("SetFormAccessHandler stores question rules, refuses unfillable ones, keeps them when only record rules are sent", async () => {
  const req = fields.map((f) => (f.key === "notes" ? { ...f, required: true } : f));
  const w = world({ fields: req });
  const set = new SetFormAccessHandler(w.forms, audit, clock);
  const bad = await set.handle(pm, "form-1", { rules: [], fieldRules: [hideNotes] });
  assert.equal(bad.ok, false);
  assert.match(bad.error.message, /starting answer/);
  const w2 = world({ fields });
  const set2 = new SetFormAccessHandler(w2.forms, audit, clock);
  assert.ok((await set2.handle(pm, "form-1", { rules: [], fieldRules: [hideNotes] })).ok);
  assert.equal(w2.form.definition.fieldAccess.length, 1);
  assert.ok((await set2.handle(pm, "form-1", { rules: [{ id: "a", roles: [], kind: "ALL", ops: ["SEE"] }] })).ok);
  assert.equal(w2.form.definition.fieldAccess.length, 1, "question rules are kept when the request does not carry them");
  assert.ok((await set2.handle(pm, "form-1", { rules: [], fieldRules: [] })).ok);
  assert.equal("fieldAccess" in w2.form.definition, false);
});

import { SetMemberParameterHandler, RemoveMemberParameterHandler, ListMemberParametersHandler, parametersOf } from "../dist/index.js";

function parameterStore() {
  const rows = new Map(); // `${project}|${user}` -> { key: value }
  const at = (p, u) => rows.get(`${p}|${u}`) ?? {};
  return {
    rows,
    valuesFor: async (_t, p, u) => ok({ ...at(p, u) }),
    listByProject: async (_t, p) => ok([...rows].filter(([k]) => k.startsWith(`${p}|`)).map(([k, v]) => ({ userId: k.split("|")[1], parameters: { ...v } }))),
    set: async (_t, p, u, key, value) => { rows.set(`${p}|${u}`, { ...at(p, u), [key]: value }); return ok(); },
    remove: async (_t, p, u, key) => { const { [key]: _d, ...rest } = at(p, u); rows.set(`${p}|${u}`, rest); return ok(); },
  };
}
const members = { findByUserAndProject: async (_p, u) => ok(u === "ghost" ? null : { userId: u }) };
const partnerRule = { id: "p", roles: ["FIELD_OFFICER"], kind: "FIELD_IS_MY_PARAMETER", ops: ["SEE"], field: "partner", parameter: "partner" };

test("parameters: each person sees only their own partner's records, from one value set once", async () => {
  const store = parameterStore();
  const set = new SetMemberParameterHandler(store, members, audit);
  assert.ok((await set.handle(pm, "p1", "amina", "partner", "care")).ok);
  assert.ok((await set.handle(pm, "p1", "bilal", "partner", "irc")).ok);
  const def = { fields: [{ key: "partner", label: "Partner", type: "TEXT" }], access: [partnerRule] };
  const recs = [{ id: "r1", answers: { partner: "care" } }, { id: "r2", answers: { partner: "irc" } }];
  const seen = async (ctx) => recordsSeenBy(ctx, def, recs, "SEE", await parametersOf(store, ctx, "p1")).map((r) => r.id);
  assert.deepEqual(await seen(amina), ["r1"]);
  assert.deepEqual(await seen(user("bilal", "FIELD_OFFICER")), ["r2"]);
  assert.deepEqual(await seen(user("carol", "FIELD_OFFICER")), [], "a person with no value sees nothing, not everything");
  assert.deepEqual(await seen(admin), ["r1", "r2"]);
});

test("parameters: a partner's records are filed under their own partner, whatever they send", async () => {
  const store = parameterStore();
  await store.set(tenantId, "p1", "amina", "partner", "care");
  const w = world({ fields: [{ key: "partner", label: "Partner", type: "TEXT" }, { key: "name", label: "Name", type: "TEXT" }], access: [partnerRule] });
  const submit = new SubmitCollectionRecordHandler(ids, w.forms, w.records, audit, clock, undefined, undefined, undefined, store);
  assert.ok((await submit.handle(amina, "form-1", { id: "rec-00009", answers: { partner: "irc", name: "X" } })).ok);
  assert.equal(w.rows.get("rec-00009").answers.partner, "care");
});

test("parameters: only project editors set or remove values, only for members, keys and values are checked, audit never holds the value", async () => {
  const store = parameterStore();
  const set = new SetMemberParameterHandler(store, members, audit);
  assert.equal((await set.handle(amina, "p1", "amina", "partner", "care")).ok, false);
  assert.equal((await set.handle(pm, "p1", "ghost", "partner", "care")).ok, false);
  assert.equal((await set.handle(pm, "p1", "amina", "Bad Key", "care")).ok, false);
  assert.equal((await set.handle(pm, "p1", "amina", "partner", "   ")).ok, false);
  const before = audit.events.length;
  assert.ok((await set.handle(pm, "p1", "amina", "partner", "care")).ok);
  assert.equal(audit.events.at(-1), "project.member_parameter_set");
  assert.ok(audit.events.length > before);
  assert.equal((await new ListMemberParametersHandler(store).handle(amina, "p1")).ok, false);
  assert.deepEqual((await new ListMemberParametersHandler(store).handle(pm, "p1")).value, [{ userId: "amina", parameters: { partner: "care" } }]);
  assert.ok((await new RemoveMemberParameterHandler(store, audit).handle(pm, "p1", "amina", "partner")).ok);
  assert.deepEqual(store.rows.get("p1|amina"), {});
});

test("question rules: a score built from a hidden question is not shown", async () => {
  const { GetRecordScoreHandler } = await import("../dist/index.js");
  const def = {
    fields: [{ key: "a", label: "A", type: "YES_NO" }, { key: "b", label: "B", type: "YES_NO" }],
    score: { sections: [{ key: "s", title: "S", items: [{ path: "a", points: { yes: 1, no: 0 } }, { path: "b", points: { yes: 1, no: 0 } }] }], bands: [{ min: 0, label: "Low", tone: "POOR" }] },
    fieldAccess: [{ id: "h", roles: ["ME_OFFICER"], op: "VIEW", mode: "ALL_EXCEPT", fields: ["b"] }],
  };
  const w = world(def);
  w.rows.set("rec-1", { id: "rec-1", formId: "form-1", tenantId, answers: { a: "yes", b: "no" } });
  const handler = new GetRecordScoreHandler(w.forms, w.records);
  const denied = await handler.handle(user("mia", "ME_OFFICER"), "rec-1");
  assert.equal(denied.ok, false);
  assert.match(denied.error.message, /questions your role cannot see/);
  assert.ok((await handler.handle(admin, "rec-1")).ok);
});

import { SaveCollectionFormHandler } from "../dist/index.js";

test("a redesign of a draft keeps who sees what, question rules, closed periods and rules", async () => {
  const kept = { access: [{ id: "a", roles: [], kind: "ALL", ops: ["SEE"] }], fieldAccess: [hideNotes], locks: [{ id: "l", kind: "UNTIL_DATE", active: true, dateField: "name", to: "2026-01-01", reason: "Closed" }], automations: [{ id: "t", name: "Tell", active: true, trigger: { kind: "ENTRY_ADDED" }, actions: [{ kind: "NOTIFY", to: "pm", message: "x" }] }] };
  const w = world({ fields, ...kept });
  w.form.status = "DRAFT";
  const save = new SaveCollectionFormHandler(ids, w.forms, { findByProject: async () => ok([]) }, audit, clock);
  const done = await save.handle(pm, { projectId: "p1", name: "Visit", fields: [{ key: "name", label: "Name", type: "TEXT" }], mappings: [] }, "form-1");
  assert.ok(done.ok, done.ok ? "" : done.error.message);
  for (const k of Object.keys(kept)) assert.equal(w.form.definition[k].length, 1, `${k} is kept`);
});
