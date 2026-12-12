import test from "node:test";
import assert from "node:assert/strict";
import * as app from "../dist/index.js";
import { recordsEnv, twoLists } from "./support/records-env.mjs";

const cases = async (env) => (await env.h.create.handle(env.ctx(), { name: "Cases", noun: "case", definition: { fields: [
  { key: "name", label: "Name", type: "TEXT" }, { key: "status", label: "Status", type: "TEXT" }, { key: "due", label: "Due", type: "DATE" }, { key: "ping", label: "Ping", type: "TEXT" }, { key: "note", label: "Note", type: "TEXT" },
] } })).value;

test("a when-then rule tells the right person with the entry's own words, and its run is listed", async () => {
  const env = recordsEnv();
  const list = await cases(env);
  const saved = await env.h.saveAutomation.handle(env.ctx(), list.id, { name: "Urgent", active: true, trigger: { kind: "ANSWER_BECAME", field: "status", equals: "urgent" }, actions: [{ kind: "NOTIFY", to: "ENTRY_CREATOR", message: "{Name} is urgent" }] });
  assert.equal(saved.ok, true);
  const officer = env.ctx("GRANTS_OFFICER", "u1");
  const e = (await env.h.save.handle(officer, list.id, { answers: { name: "Case 7", status: "open" }, via: "FORM" })).value;
  assert.equal(env.sent.length, 0);
  await env.h.save.handle(officer, list.id, { entryId: e.id, expectedVersion: 1, answers: { name: "Case 7", status: "urgent" }, via: "FORM" });
  assert.deepEqual(env.sent.map((n) => [n.recipientId, n.message, n.relatedEntityId]), [["u1", "Case 7 is urgent", e.id]]);
  const runs = (await env.h.automationRuns.handle(env.ctx(), list.id, saved.value.id)).value;
  assert.deepEqual(runs.map((r) => [r.ok, r.note]), [[true, "Told u1"]]);
  assert.equal((await env.h.saveAutomation.handle(officer, list.id, { name: "x", active: true, trigger: { kind: "ENTRY_ADDED" }, actions: [{ kind: "NOTIFY", to: "u", message: "m" }] })).ok, false, "only designers make rules");
  assert.ok((await env.h.saveAutomation.handle(env.ctx(), list.id, { name: "", active: true, trigger: { kind: "ANSWER_BECAME" }, actions: [{ kind: "SET_ANSWER", field: "nope", value: "x" }] })).error.message.includes("Give the rule a name"));
});

test("a rule's action is held to the same checks, and two rules answering each other stop at the chain limit", async () => {
  const env = recordsEnv();
  const list = await cases(env);
  const a = (id, becomes, sets) => env.h.saveAutomation.handle(env.ctx(), list.id, { name: id, active: true, trigger: { kind: "ANSWER_BECAME", field: "ping", equals: becomes }, actions: [{ kind: "SET_ANSWER", field: "ping", value: sets }] });
  await a("A", "1", "2"); await a("B", "2", "1");
  const e = (await env.h.save.handle(env.ctx(), list.id, { answers: { name: "x", ping: "1" }, via: "FORM" })).value;
  const now = (await env.s.entryReader.findById("t1", e.id)).value;
  assert.equal(now.version, 1 + 3, "the chain stopped; it did not run for ever");
  const history = (await env.s.historyReader.forEntry("t1", e.id)).value;
  assert.deepEqual(history.map((h) => h.via), ["FORM", "AUTOMATION", "AUTOMATION", "AUTOMATION"]);
});

test("a rule whose action cannot be done is logged against the rule and never fails the change that set it off", async () => {
  const env = recordsEnv();
  const list = await cases(env);
  const strict = (await env.h.create.handle(env.ctx(), { name: "Strict", definition: { fields: [{ key: "must", label: "Must", type: "TEXT", required: true }] } })).value;
  const rule = (await env.h.saveAutomation.handle(env.ctx(), list.id, { name: "Copy", active: true, trigger: { kind: "ENTRY_ADDED" }, actions: [{ kind: "ADD_ENTRY", listId: strict.id, answers: { must: "" } }] })).value;
  const added = await env.h.save.handle(env.ctx(), list.id, { answers: { name: "x" }, via: "FORM" });
  assert.equal(added.ok, true, "the person's change went through");
  const runs = (await env.h.automationRuns.handle(env.ctx(), list.id, rule.id)).value;
  assert.equal(runs[0].ok, false); assert.match(runs[0].note, /Must/);
});

test("a date rule runs once per entry per day and only for the right day", async () => {
  const env = recordsEnv();
  const list = await cases(env);
  await env.h.saveAutomation.handle(env.ctx(), list.id, { name: "Soon", active: true, trigger: { kind: "DATE_APPROACHES", dateField: "due", daysBefore: 2 }, actions: [{ kind: "NOTIFY", to: "ENTRY_CREATOR", message: "{Name} is due" }] });
  await env.h.save.handle(env.ctx("GRANTS_OFFICER", "u1"), list.id, { answers: { name: "Soon one", due: "2026-12-14" }, via: "FORM" });
  await env.h.save.handle(env.ctx("GRANTS_OFFICER", "u1"), list.id, { answers: { name: "Later one", due: "2026-12-30" }, via: "FORM" });
  assert.equal((await env.h.runDate.handle(env.ctx(), "2026-12-12")).ran, 1);
  assert.equal((await env.h.runDate.handle(env.ctx(), "2026-12-12")).ran, 0, "not twice the same day");
  assert.deepEqual(env.sent.map((n) => n.message), ["Soon one is due"]);
});

test("work out groups by a chosen entry's name and combine stacks lists the person may see", async () => {
  const env = recordsEnv();
  const { fac, vis } = await twoLists(env, { visitFields: [{ key: "n", label: "People", type: "NUMBER" }] });
  const pm = env.ctx("PROJECT_MANAGER");
  const a = (await env.h.save.handle(pm, fac.id, { answers: { name: "Alpha" }, via: "FORM" })).value;
  const b = (await env.h.save.handle(pm, fac.id, { answers: { name: "Beta" }, via: "FORM" })).value;
  for (const [f, n] of [[a, 10], [a, 5], [b, undefined]]) await env.h.save.handle(pm, vis.id, { answers: { facility: f.id, on: "2026-01-01", ...(n === undefined ? {} : { n }) }, via: "FORM" });
  const r = (await env.h.workOut.handle(pm, vis.id, { groupBy: ["facility"], measures: [{ kind: "COUNT" }, { kind: "SUM", field: "n" }] })).value;
  assert.deepEqual(r.rows.map((x) => [x.group[0], ...x.figures]), [["Alpha", 2, 15], ["Beta", 1, null]]);
  assert.match((await env.h.workOut.handle(pm, vis.id, { groupBy: [], measures: [{ kind: "SUM", field: "status" }] })).error.message, /not a number/);
  assert.equal((await env.h.workOut.handle(env.ctx("GRANTS_OFFICER"), vis.id, { groupBy: [], measures: [{ kind: "COUNT" }] })).ok, true, "the handler reads what the person may see (the route asks for results.view)");
  assert.equal((await env.h.workOut.handle(env.ctx("FIELD_OFFICER"), vis.id, { groupBy: [], measures: [{ kind: "COUNT" }] })).ok, false, "a field officer has no list without a rule");
  const c = (await env.h.combine.handle(pm, [{ listId: fac.id, columns: { Name: "name" } }, { listId: vis.id, columns: { Name: "status" } }])).value;
  assert.deepEqual(c.columns, ["Source", "Name"]); assert.equal(c.rows.length, 5);
  assert.equal((await env.h.combine.handle(pm, [{ listId: fac.id, columns: {} }])).ok, false);
});

test("a starter set makes its lists in order with the choosing between them set up, and a sheet becomes a proposal", async () => {
  const env = recordsEnv();
  const made = (await env.h.applyTemplate.handle(env.ctx(), "site-visits")).value;
  assert.deepEqual(made.map((l) => l.name), ["Sites", "Visits"]);
  assert.equal(made[1].definition.fields.find((f) => f.key === "site").list, made[0].id);
  assert.equal((await env.h.applyTemplate.handle(env.ctx("FIELD_OFFICER"), "site-visits")).ok, false);
  assert.equal((await env.h.applyTemplate.handle(env.ctx(), "nope")).error.code, "NOT_FOUND");
  const p = env.h.proposeSheet.handle(env.ctx(), "Schools", "Name\tPupils\nAlpha\t10\nBeta\t12").value;
  assert.deepEqual(p.fields.map((f) => f.type), ["TEXT", "NUMBER"]);
  assert.equal(env.h.proposeSheet.handle(env.ctx(), "x", "Only a heading").ok, false);
});

test("a guided change checks every entry first, never guesses, and moves a set-once answer", async () => {
  const env = recordsEnv();
  const admin = env.ctx();
  const schools = (await env.h.create.handle(admin, { name: "Schools", noun: "school", definition: { fields: [{ key: "name", label: "Name", type: "TEXT" }] }, displayFields: ["name"] })).value;
  const people = (await env.h.create.handle(admin, { name: "People", noun: "person", definition: { fields: [{ key: "who", label: "Who", type: "TEXT" }, { key: "school", label: "School", type: "TEXT", setOnce: true }] } })).value;
  const alpha = (await env.h.save.handle(admin, schools.id, { answers: { name: "Alpha School" }, via: "FORM" })).value;
  await env.h.save.handle(admin, schools.id, { answers: { name: "Beta School" }, via: "FORM" });
  const p1 = (await env.h.save.handle(admin, people.id, { answers: { who: "Amina", school: "alpha school" }, via: "FORM" })).value;
  const p2 = (await env.h.save.handle(admin, people.id, { answers: { who: "Omar", school: "Nowhere" }, via: "FORM" })).value;
  const input = { field: "school", kind: "TO_CHOICE_FROM_LIST", targetListId: schools.id };
  const plan = (await env.h.planMigration.handle(admin, people.id, input)).value;
  assert.deepEqual([plan.changes.length, plan.unmatched.length, plan.words], [1, 1, "Change this question into a choice from a list"]);
  assert.equal((await env.h.planMigration.handle(env.ctx("FIELD_OFFICER"), people.id, input)).ok, false);
  assert.equal((await env.h.planMigration.handle(admin, people.id, { field: "who", kind: "TEXT_TO_NUMBER" })).value.unmatched.length, 2);
  const done = (await env.h.applyMigration.handle(admin, people.id, input)).value;
  assert.deepEqual(done, { changed: 1, cleared: 1 });
  assert.equal((await env.s.entryReader.findById("t1", p1.id)).value.values.school, alpha.id, "the answer is now the entry, and a set-once answer could move");
  assert.equal((await env.s.entryReader.findById("t1", p2.id)).value.values.school, undefined, "what could not be converted is left blank, not guessed");
  const list = (await env.s.listReader.findById("t1", people.id)).value;
  assert.deepEqual([list.definition.fields[1].type, list.definition.fields[1].list, list.version], ["REFERENCE", schools.id, 2]);
  assert.match((await env.h.applyMigration.handle(admin, people.id, input)).error.message, /Only a text question/, "run twice, it does not do it twice");
});

test("a guided change refuses an ambiguous answer, and a required answer it cannot convert", async () => {
  const env = recordsEnv();
  const admin = env.ctx();
  const twin = (await env.h.create.handle(admin, { name: "Twins", definition: { fields: [{ key: "name", label: "Name", type: "TEXT" }] }, displayFields: ["name"] })).value;
  await env.h.save.handle(admin, twin.id, { answers: { name: "Twin" }, via: "FORM" }); await env.h.save.handle(admin, twin.id, { answers: { name: "TWIN" }, via: "FORM" });
  const holder = (await env.h.create.handle(admin, { name: "Holders", definition: { fields: [{ key: "t", label: "T", type: "TEXT", required: true }] } })).value;
  await env.h.save.handle(admin, holder.id, { answers: { t: "twin" }, via: "FORM" });
  assert.match((await env.h.applyMigration.handle(admin, holder.id, { field: "t", kind: "TO_CHOICE_FROM_LIST", targetListId: twin.id })).error.message, /more than one entry/);
  const nums = (await env.h.create.handle(admin, { name: "Nums", definition: { fields: [{ key: "q", label: "Q", type: "TEXT", required: true }] } })).value;
  await env.h.save.handle(admin, nums.id, { answers: { q: "lots" }, via: "FORM" });
  assert.match((await env.h.applyMigration.handle(admin, nums.id, { field: "q", kind: "TEXT_TO_NUMBER" })).error.message, /must be answered/);
  assert.equal((await env.s.listReader.findById("t1", nums.id)).value.definition.fields[0].type, "TEXT", "nothing changed");
});

test("the facility register becomes a list by plan first; running it again stores nothing twice", async () => {
  const env = recordsEnv();
  const places = { list: async () => ({ ok: true, value: [{ id: "place-0001", name: "Mardan BHU", facility: true, archived: false, code: "F1", attributes: { beds: 12 } }, { id: "place-0002", name: "Dir RHC", facility: true, archived: false }, { id: "place-0003", name: "A district", facility: false, archived: false }] }) };
  const fields = { find: async () => ({ ok: true, value: [{ key: "beds", label: "Beds", kind: "NUMBER" }] }) };
  const conv = { places, fields, lists: env.d.lists };
  const admin = env.ctx();
  const plan = (await new app.PlanFacilityConvergenceHandler(conv).handle(admin)).value;
  assert.deepEqual([plan.facilities, plan.alreadyMade], [2, false]);
  assert.equal((await new app.PlanFacilityConvergenceHandler(conv).handle(env.ctx("PROJECT_MANAGER"))).ok, false, "administrators only");
  const apply = new app.ApplyFacilityConvergenceHandler(conv, env.h.create, env.path);
  const first = (await apply.handle(admin)).value;
  assert.equal(first.added, 2);
  const second = (await apply.handle(admin)).value;
  assert.equal(second.list, first.list);
  assert.equal((await env.h.list.handle(admin, first.list, {})).value.total, 2, "entry id = place id: a second run stores nothing twice");
  const mardan = (await env.s.entryReader.findById("t1", "place-0001")).value;
  assert.deepEqual(mardan.values, { name: "Mardan BHU", code: "F1", beds: 12 });
});

test("a public link shows only what can be asked in public, stores only a hash, stops when revoked or expired, and is not held to the add rule", async () => {
  const env = recordsEnv();
  const list = (await env.h.create.handle(env.ctx(), { name: "Reports", noun: "report", definition: { fields: [{ key: "what", label: "What happened", type: "TEXT", required: true }, { key: "decision", label: "Decision", type: "TEXT", reviewerOnly: true }, { key: "photo", label: "Photo", type: "FILE" }] } })).value;
  const link = (await env.h.createLink.handle(env.ctx(), list.id, { label: "Community", days: 7 })).value;
  assert.ok(!JSON.stringify([...(await env.s.entryLinks.forList("t1", list.id)).value]).includes(link.token), "only a hash is kept");
  const resolved = (await env.h.resolveLink.handle(link.token)).value;
  assert.equal(resolved.listId, list.id);
  const visitor = { tenant: { tenantId: "t1", userId: `link:${resolved.linkId}`, role: "FIELD_OFFICER" }, requestId: "p" };
  assert.deepEqual((await env.h.publicForm.handle(visitor, list.id)).value.fields.map((f) => f.key), ["what"]);
  await env.h.saveAccess.handle(env.ctx(), list.id, [{ roles: ["PROJECT_MANAGER"], kind: "ALL", ops: ["SEE"] }]);
  const sent = (await env.h.publicSubmit.handle(visitor, list.id, { what: "A flood", decision: "sneaky", extra: "x" }, "send-0001")).value;
  const stored = (await env.s.entryReader.findById("t1", sent.id)).value;
  assert.deepEqual(stored.values, { what: "A flood" }, "answers to questions not shown are dropped");
  assert.equal(stored.createdById, resolved.linkId ? `link:${resolved.linkId}` : "");
  assert.equal((await env.h.publicSubmit.handle(visitor, list.id, { what: "" }, "send-0002")).ok, false, "the list's own checks still apply");
  env.now.value = new Date("2026-12-30T00:00:00Z");
  assert.equal((await env.h.resolveLink.handle(link.token)).error.code, "NOT_FOUND", "expired");
  env.now.value = new Date("2026-12-12T10:00:00Z");
  await env.h.revokeLink.handle(env.ctx(), link.id);
  assert.equal((await env.h.resolveLink.handle(link.token)).error.code, "NOT_FOUND", "revoked");
  assert.equal((await env.h.resolveLink.handle("not-a-token")).error.code, "NOT_FOUND");
  const restricted = (await env.h.create.handle(env.ctx(), { name: "Personal", restricted: true, definition: { fields: [{ key: "n", label: "N", type: "TEXT" }] } })).value;
  assert.match((await env.h.createLink.handle(env.ctx(), restricted.id, { label: "x", days: 3 })).error.message, /personal data/);
  const { fac } = await twoLists(env);
  const needsPick = (await env.h.create.handle(env.ctx(), { name: "Needs", definition: { fields: [{ key: "f", label: "Facility", type: "REFERENCE", list: fac.id, required: true }] } })).value;
  assert.match((await env.h.createLink.handle(env.ctx(), needsPick.id, { label: "x", days: 3 })).error.message, /cannot be asked on a public link/);
});

test("offline entries are saved once, and a clash shows the other version instead of overwriting", async () => {
  const env = recordsEnv();
  const { fac } = await twoLists(env);
  const officer = env.ctx("GRANTS_OFFICER");
  const batch = [{ entryId: "off-0000001", listId: fac.id, answers: { name: "Field one" } }, { entryId: "off-0000002", listId: "nope", answers: { name: "x" } }];
  const r1 = (await env.h.sync.handle(officer, batch)).value;
  assert.deepEqual(r1.map((x) => x.status), ["SAVED", "REFUSED"]);
  assert.deepEqual((await env.h.sync.handle(officer, [batch[0]])).value.map((x) => x.status), ["SAVED"], "sending the same entry again stores it once");
  assert.equal((await env.h.list.handle(env.ctx(), fac.id, {})).value.total, 1);
  await env.h.save.handle(env.ctx(), fac.id, { entryId: "off-0000001", expectedVersion: 1, answers: { name: "Field one", district: "Mardan" }, via: "FORM" });
  const clash = (await env.h.sync.handle(officer, [{ entryId: "off-0000001", listId: fac.id, answers: { name: "Field one edited" }, baseVersion: 1 }])).value[0];
  assert.equal(clash.status, "CONFLICT"); assert.deepEqual(clash.theirs, { name: "Field one", district: "Mardan" }); assert.equal(clash.theirVersion, 2);
  assert.equal((await env.s.entryReader.findById("t1", "off-0000001")).value.values.name, "Field one", "nothing was overwritten");
  const repeat = (await env.h.sync.handle(officer, [{ entryId: "off-0000009", listId: fac.id, answers: { name: "field one" } }])).value[0];
  assert.match(repeat.message, /Another facility already has the same Name/);
  assert.equal((await env.h.sync.handle(officer, [])).ok, false);
});

test("a design change says how many saved entries would need something before it is saved", async () => {
  const env = recordsEnv();
  const { fac } = await twoLists(env);
  for (const n of ["A", "B", "C"]) await env.h.save.handle(env.ctx(), fac.id, { answers: { name: n }, via: "FORM" });
  const after = { fields: [...fac.definition.fields, { key: "phone", label: "Phone", type: "TEXT", required: true }] };
  const preview = new app.PreviewListChangeHandler(env.d);
  const r = (await preview.handle(env.ctx(), fac.id, after)).value;
  assert.deepEqual([r.affected, r.total, r.reasons[0].sentence, r.problems], [3, 3, "Phone would need an answer.", []]);
  assert.equal((await preview.handle(env.ctx("FIELD_OFFICER"), fac.id, after)).ok, false);
  assert.equal((await env.h.update.handle(env.ctx(), fac.id, { ...fac, definition: after, expectedVersion: 1 })).ok, true, "the preview stored nothing; saving is a separate step");
});

test("the OData feed of lists gives a partner key only the lists and entries a rule lets it see", async () => {
  const env = recordsEnv();
  const { fac, vis } = await twoLists(env);
  const pm = env.ctx("PROJECT_MANAGER");
  const a = (await env.h.save.handle(pm, fac.id, { answers: { name: "Alpha" }, via: "FORM" })).value;
  await env.h.save.handle(pm, fac.id, { answers: { name: "Beta" }, via: "FORM" });
  await env.h.save.handle(pm, vis.id, { answers: { facility: a.id, on: "2026-01-02", status: "open" }, via: "FORM" });
  const feed = new app.ListsFeedHandler(env.d);
  const key = { tenant: { tenantId: "t1", userId: "api-key:k1", role: "VIEWER", external: true }, requestId: "r" };
  assert.deepEqual((await feed.handle(key, "Lists")).value, [], "no rule names partners: no lists");
  await env.h.saveAccess.handle(env.ctx(), fac.id, [{ roles: ["PARTNER"], kind: "FIELD_IS_MY_VALUE", ops: ["SEE"], field: "name", userValues: { "api-key:k1": "Alpha" } }]);
  assert.deepEqual((await feed.handle(key, "Lists")).value.map((r) => r.Name), ["Facilities"]);
  assert.deepEqual((await feed.handle(key, "ListEntries")).value.map((r) => r.Label), ["Alpha"], "only the entries the rule allows");
  const answers = (await feed.handle(key, "ListAnswers")).value;
  assert.deepEqual(answers.map((r) => [r.QuestionKey, r.Text]), [["name", "Alpha"]]);
  const all = (await feed.handle(env.ctx(), "ListAnswers")).value;
  assert.ok(all.some((r) => r.QuestionKey === "facility" && r.Text === "Alpha"), "an administrator's feed shows a chosen entry by its name");
});

/* ---------- "Describe what you track" (model-based builder) ---------- */
const WORDS = "I visit about 40 clinics every month. For each visit I note whether the pharmacy had stock. I also keep a list of the clinics with their district. Call Aisha on aisha.bibi@example.org or +254 712 345 678 if a clinic is closed.";
function builder({ reply, plan = "TEAM", askEnabled = true, aiEnabled = true, runs = 0, provider = true, throws = false } = {}) {
  const env = recordsEnv(); const seen = [];
  const llm = provider ? { name: "test", complete: async (req) => { seen.push(req); if (throws) throw new Error("down"); return { text: reply ?? '{"lists":[]}' }; } } : null;
  const handler = new app.ProposeWorkspaceWithModelHandler(
    { findByTenant: async () => ({ ok: true, value: { askEnabled, aiEnabled } }) }, { countRuns: async () => ({ ok: true, value: runs }) }, async () => llm,
    { resolve: async () => ({ ok: true, value: { planCode: plan, limits: { askAssistant: plan !== "STARTER" } } }) }, env.d.audit, env.d.clock,
  );
  return { env, handler, seen };
}
const goodReply = JSON.stringify({ lists: [
  { name: "Clinics", noun: "clinic", quote: "keep a list of the clinics with their district", questions: [{ label: "Name", type: "TEXT", quote: "a list of the clinics" }, { label: "District", type: "TEXT", quote: "their district" }] },
  { name: "Visits", noun: "visit", quote: "For each visit I note", questions: [{ label: "Clinic", type: "REFERENCE", listName: "Clinics", quote: "I visit about 40 clinics" }, { label: "Pharmacy had stock", type: "YES_NO", quote: "whether the pharmacy had stock" }, { label: "Invented", type: "TEXT", quote: "the weather on the day" }] },
] });

test("the model-based builder: closed until an administrator opts in, closed on the Starter plan and for partners, and nothing is sent when closed", async () => {
  for (const [label, o] of [["not turned on", { askEnabled: false }], ["no AI", { aiEnabled: false }], ["starter plan", { plan: "STARTER" }], ["no model", { provider: false }]]) {
    const b = builder(o); const r = (await b.handler.handle(b.env.ctx(), WORDS)).value;
    assert.equal(r.available, false, label); assert.ok(r.reason.length > 10, label); assert.equal(b.seen.length, 0, `${label}: the model was not called`);
  }
  const b = builder({ reply: goodReply });
  assert.equal((await b.handler.handle({ tenant: { ...b.env.ctx().tenant, external: true }, requestId: "r" }, WORDS)).value.available, false, "a partner");
  assert.equal((await b.handler.handle(b.env.ctx("FIELD_OFFICER"), WORDS)).ok, false, "only designers");
  assert.match((await b.handler.handle(b.env.ctx(), "too short")).error.message, /few sentences/);
  assert.equal((await builder({ runs: 20 }).handler.handle(builder().env.ctx(), WORDS)).error.code, "RATE_LIMITED");
  assert.equal((await builder({ throws: true }).handler.handle(b.env.ctx(), WORDS)).value.available, false, "a model that fails is a sentence, not an error");
});

test("the model-based builder: personal details are removed before sending, the answer is checked, and the audit holds counts and never the words", async () => {
  const b = builder({ reply: goodReply });
  const r = (await b.handler.handle(b.env.ctx(), WORDS)).value;
  assert.equal(b.seen.length, 1);
  assert.ok(!b.seen[0].userPrompt.includes("aisha.bibi@example.org") && !b.seen[0].userPrompt.includes("712 345 678"), "email and phone never leave");
  assert.deepEqual(r.lists.map((l) => l.name), ["Clinics", "Visits"]);
  assert.deepEqual(r.lists[1].fields.map((f) => f.label), ["Clinic", "Pharmacy had stock"], "the question with words not in the description is dropped");
  assert.equal(r.dropped.notInText, 1);
  const audit = b.env.audits.find((a) => a.eventType === "list.workspace.proposed");
  assert.ok(audit && !audit.newValue.includes("clinic") && /"lists":2/.test(audit.newValue));
  const made = await b.env.h.applyTemplate.handle(b.env.ctx(), "nope");
  assert.equal(made.ok, false, "nothing was made by asking for a proposal");
  assert.equal((await b.env.s.listReader.listAll("t1")).value.length, 0);
});

test("a form's accepted records become a list by plan first; running it again stores nothing twice; waiting ones stay", async () => {
  const env = recordsEnv();
  const form = { id: "form-1", name: "Wells", definition: { fields: [{ key: "name", label: "Name", type: "TEXT", required: true }, { key: "photo", label: "Photo", type: "FILE" }, { key: "ok", label: "Working", type: "YES_NO" }] } };
  const records = [{ id: "rec-0001", status: "ACCEPTED", answers: { name: "Well A", photo: "f", ok: "yes" } }, { id: "rec-0002", status: "PENDING", answers: { name: "Well B" } }];
  const conv = { forms: { findById: async () => ({ ok: true, value: form }) }, records: { listByForm: async () => ({ ok: true, value: records }) }, lists: env.d.lists };
  const admin = env.ctx();
  const plan = (await new app.PlanFormConvergenceHandler(conv).handle(admin, "form-1")).value;
  assert.deepEqual([plan.records, plan.notAccepted, plan.leftOut.map((q) => q.label), plan.alreadyMade], [1, 1, ["Photo"], false]);
  assert.equal((await new app.PlanFormConvergenceHandler(conv).handle(env.ctx("PROJECT_MANAGER"), "form-1")).ok, false, "administrators only");
  const apply = new app.ApplyFormConvergenceHandler(conv, env.h.create, env.path);
  const first = (await apply.handle(admin, "form-1")).value;
  assert.equal(first.added, 1);
  const second = (await apply.handle(admin, "form-1")).value;
  assert.equal(second.list, first.list);
  assert.equal((await env.h.list.handle(admin, first.list, {})).value.total, 1);
  assert.deepEqual((await env.s.entryReader.findById("t1", "rec-0001")).value.values, { name: "Well A", ok: true });
});
