import test from "node:test";
import assert from "node:assert/strict";
import { recordsEnv, twoLists } from "./support/records-env.mjs";

test("set once, filled by the reviewer and defaults hold on the one write path", async () => {
  const env = recordsEnv();
  const list = (await env.h.create.handle(env.ctx(), { name: "Assets", noun: "asset", definition: { fields: [
    { key: "tag", label: "Tag", type: "TEXT", setOnce: true }, { key: "note", label: "Note", type: "TEXT" }, { key: "decision", label: "Decision", type: "TEXT", reviewerOnly: true }, { key: "state", label: "State", type: "TEXT", defaultValue: "new" },
  ] } })).value;
  const officer = env.ctx("GRANTS_OFFICER");
  const a = (await env.h.save.handle(officer, list.id, { answers: { tag: "A1" }, via: "FORM" })).value;
  assert.equal(a.values.state, "new", "a new entry starts with its default");
  const changed = await env.h.save.handle(officer, list.id, { entryId: a.id, expectedVersion: 1, answers: { ...a.values, tag: "A2" }, via: "FORM" });
  assert.match(changed.error.message, /Tag is set once/);
  const decide = await env.h.save.handle(officer, list.id, { entryId: a.id, expectedVersion: 1, answers: { ...a.values, decision: "yes" }, via: "FORM" });
  assert.match(decide.error.message, /filled by the reviewer/);
  const pm = env.ctx("PROJECT_MANAGER");
  assert.equal((await env.h.save.handle(pm, list.id, { entryId: a.id, expectedVersion: 1, answers: { ...a.values, decision: "yes" }, via: "FORM" })).ok, true, "a reviewer may");
});

test("a closed period refuses an ordinary person and a reviewer may still change it", async () => {
  const env = recordsEnv();
  const { vis, fac } = await twoLists(env);
  const f = (await env.h.save.handle(env.ctx(), fac.id, { answers: { name: "A" }, via: "FORM" })).value;
  const officer = env.ctx("GRANTS_OFFICER");
  const v = (await env.h.save.handle(officer, vis.id, { answers: { facility: f.id, on: "2026-03-10", status: "open" }, via: "FORM" })).value;
  const bad = await env.h.saveLocks.handle(env.ctx(), vis.id, [{ kind: "DATE_RANGE", active: true, dateField: "on", from: "2026-03-01", to: "2026-03-31", reason: "" }]);
  assert.match(bad.error.message, /Say why/);
  assert.equal((await env.h.saveLocks.handle(env.ctx(), vis.id, [{ kind: "DATE_RANGE", active: true, dateField: "on", from: "2026-03-01", to: "2026-03-31", reason: "March has been checked" }])).ok, true);
  const refused = await env.h.save.handle(officer, vis.id, { entryId: v.id, expectedVersion: 1, answers: { ...v.values, status: "closed" }, via: "FORM" });
  assert.match(refused.error.message, /closed: March has been checked/);
  assert.equal((await env.h.retire.handle(officer, v.id, true)).ok, false, "retiring is held to the closing too");
  assert.equal((await env.h.save.handle(officer, vis.id, { answers: { facility: f.id, on: "2026-03-20" }, via: "FORM" })).ok, false, "a new entry inside the period too");
  assert.equal((await env.h.save.handle(env.ctx("PROJECT_MANAGER"), vis.id, { entryId: v.id, expectedVersion: 1, answers: { ...v.values, status: "closed" }, via: "FORM" })).ok, true, "a reviewer can");
  assert.equal((await env.h.save.handle(officer, vis.id, { answers: { facility: f.id, on: "2026-04-02" }, via: "FORM" })).ok, true, "April is open");
});

test("access rules decide who sees, changes and is counted; an administrator is never locked out; a field officer needs a rule at all", async () => {
  const env = recordsEnv();
  const { fac } = await twoLists(env);
  const amina = env.ctx("FIELD_OFFICER", "amina"); const omar = env.ctx("FIELD_OFFICER", "omar"); const pm = env.ctx("PROJECT_MANAGER");
  assert.equal((await env.h.save.handle(amina, fac.id, { answers: { name: "Too early" }, via: "FORM" })).error.code, "NOT_FOUND", "no rule: a field officer has no list");
  assert.equal((await env.h.save.handle(pm, fac.id, { answers: { name: "Manager's" }, via: "FORM" })).ok, true, "no rule: everyone else uses it as before");
  const set = await env.h.saveAccess.handle(env.ctx(), fac.id, [{ roles: ["FIELD_OFFICER"], kind: "OWN", ops: ["SEE", "ADD", "CHANGE"] }]);
  assert.equal(set.ok, true);
  const mine = (await env.h.save.handle(amina, fac.id, { answers: { name: "Amina's" }, via: "FORM" })).value;
  await env.h.save.handle(omar, fac.id, { answers: { name: "Omar's" }, via: "FORM" });
  assert.deepEqual((await env.h.list.handle(amina, fac.id, {})).value.entries.map((e) => e.label), ["Amina's"]);
  assert.equal((await env.h.list.handle(env.ctx(), fac.id, {})).value.total, 3, "an administrator sees all three");
  assert.equal((await env.h.list.handle(pm, fac.id, {})).ok, false, "a project manager is not named by the rule, so the list is no longer theirs: say so in the rule if it should be");
  const others = (await env.h.list.handle(env.ctx(), fac.id, {})).value.entries.find((e) => e.label === "Omar's");
  assert.equal((await env.h.get.handle(amina, others.id)).error.code, "NOT_FOUND", "an entry she may not see does not exist for her");
  assert.equal((await env.h.save.handle(amina, fac.id, { entryId: others.id, expectedVersion: 1, answers: { name: "Hijack" }, via: "FORM" })).ok, false);
  assert.equal((await env.h.retire.handle(amina, mine.id, true)).ok, false, "retire was not given");
  const visits = await twoLists2(env);
  await env.h.saveAccess.handle(env.ctx(), visits.id, [{ roles: ["FIELD_OFFICER"], kind: "ALL", ops: ["SEE"] }]);
  assert.deepEqual((await env.h.choices.handle(amina, { listId: visits.id, field: "facility" })).value.map((c) => c.label), ["Amina's"], "pickers follow the same rules");
  assert.equal((await env.h.saveAccess.handle(amina, fac.id, [])).ok, false, "only a designer changes the rules");
  assert.equal((await env.h.saveAccess.handle(env.ctx(), fac.id, [{ roles: [], kind: "FIELD_IS_MY_VALUE", ops: ["SEE"] }])).ok, false, "an incomplete rule is refused");
});

test("a list is listed for a field officer or an outside partner only when a rule names them", async () => {
  const env = recordsEnv();
  const { fac, vis } = await twoLists(env);
  const officer = env.ctx("FIELD_OFFICER", "amina");
  const partner = { tenant: { tenantId: "t1", userId: "api-key:k1", role: "VIEWER", external: true }, requestId: "r" };
  const names = async (c) => (await new (await import("../dist/index.js")).ListListsHandler(env.d).handle(c)).value.map((l) => l.name).sort();
  assert.deepEqual(await names(officer), []); assert.deepEqual(await names(partner), []);
  assert.deepEqual(await names(env.ctx("PROJECT_MANAGER")), ["Facilities", "Visits"]);
  await env.h.saveAccess.handle(env.ctx(), fac.id, [{ roles: ["FIELD_OFFICER"], kind: "ALL", ops: ["SEE", "ADD"] }, { roles: ["PARTNER"], kind: "ALL", ops: ["SEE"] }]);
  assert.deepEqual(await names(officer), ["Facilities"]); assert.deepEqual(await names(partner), ["Facilities"]);
  assert.equal((await env.h.save.handle(partner, fac.id, { answers: { name: "Nope" }, via: "API" })).ok, false, "the partner may see, not add");
  assert.equal((await env.h.save.handle(officer, fac.id, { answers: { name: "Yes" }, via: "FORM" })).ok, true);
  assert.deepEqual((await env.h.list.handle(partner, fac.id, {})).value.entries.map((e) => e.label), ["Yes"]);
  await env.h.saveAccess.handle(env.ctx(), vis.id, [{ roles: [], kind: "ALL", ops: ["SEE"] }]);
  assert.deepEqual(await names(partner), ["Facilities", "Visits"], "a rule for everyone includes partners");
  assert.deepEqual(await names(env.ctx()), ["Facilities", "Visits"], "an administrator is never locked out");
});
async function twoLists2(env) { const all = (await env.s.listReader.listAll("t1")).value; return all.find((l) => l.name === "Visits"); }

test("a list with review starts entries as drafts, approves, sends back with a reason, and any change after approval returns to draft", async () => {
  const env = recordsEnv();
  const list = (await env.h.create.handle(env.ctx(), { name: "Reports", noun: "report", review: true, definition: { fields: [{ key: "title", label: "Title", type: "TEXT" }] } })).value;
  const officer = env.ctx("GRANTS_OFFICER"); const pm = env.ctx("PROJECT_MANAGER");
  const e = (await env.h.save.handle(officer, list.id, { answers: { title: "March" }, via: "FORM" })).value;
  assert.equal(e.reviewState, "DRAFT");
  assert.equal((await env.h.review.handle(officer, e.id, "APPROVE")).ok, false);
  const handed = (await env.h.review.handle(officer, e.id, "SUBMIT")).value; assert.equal(handed.reviewState, "SUBMITTED");
  assert.match((await env.h.review.handle(pm, e.id, "RETURN")).error.message, /Say why/);
  assert.equal((await env.h.review.handle(pm, e.id, "RETURN", "Please check the date")).value.reviewState, "RETURNED");
  await env.h.review.handle(officer, e.id, "SUBMIT");
  const approved = (await env.h.review.handle(pm, e.id, "APPROVE")).value; assert.equal(approved.reviewState, "APPROVED");
  const after = (await env.h.save.handle(pm, list.id, { entryId: e.id, expectedVersion: approved.version, answers: { title: "March (fixed)" }, via: "FORM" })).value;
  assert.equal(after.reviewState, "DRAFT", "a change after approval sends it back to draft");
  const plain = (await env.h.create.handle(env.ctx(), { name: "Notes", definition: { fields: [{ key: "t", label: "T", type: "TEXT" }] } })).value;
  assert.equal((await env.h.review.handle(pm, (await env.h.save.handle(pm, plain.id, { answers: { t: "x" }, via: "FORM" })).value.id, "SUBMIT")).error.message, "This list is not reviewed.");
});

test("an older version can be put back as a new version; the history downloads as a file", async () => {
  const env = recordsEnv();
  const { fac } = await twoLists(env);
  const pm = env.ctx("PROJECT_MANAGER");
  const a = (await env.h.save.handle(pm, fac.id, { answers: { name: "Mardan", district: "Mardan" }, via: "FORM" })).value;
  const b = (await env.h.save.handle(pm, fac.id, { entryId: a.id, expectedVersion: 1, answers: { name: "Mardan BHU", district: "Dir" }, via: "TABLE" })).value;
  const back = (await env.h.restore.handle(pm, a.id, 1)).value;
  assert.deepEqual(back.values, { name: "Mardan", district: "Mardan" });
  assert.equal(back.version, b.version + 1, "going back is a new version, nothing is rewritten");
  assert.match((await env.h.restore.handle(pm, a.id, 9)).error.message, /earlier version/);
  const csv = (await env.h.exportHistory.handle(env.ctx(), a.id)).value;
  assert.match(csv, /^Version,When,Who,How,Question,Was,Became,Note/);
  assert.equal(csv.split("\r\n").length > 3, true);
  assert.equal((await env.h.exportHistory.handle(env.ctx("FIELD_OFFICER"), a.id)).ok, false);
});

test("a sheet is checked first, a bad row blocks the whole sheet, duplicates are skipped or merged, and applying twice stores it once", async () => {
  const env = recordsEnv();
  const { fac, vis } = await twoLists(env);
  await env.h.save.handle(env.ctx(), fac.id, { answers: { name: "Alpha" }, via: "FORM" });
  const sheet = [{ Name: "Alpha", District: "Mardan" }, { Name: "Beta", District: "Dir" }, { Name: "beta ", District: "Swat" }, { Name: "Gamma", Extra: "x" }];
  const preview = (await env.h.previewImport.handle(env.ctx(), fac.id, sheet)).value;
  assert.deepEqual(preview.rows.map((r) => r.status), ["DUPLICATE", "NEW", "DUPLICATE", "NEW"]);
  assert.deepEqual(preview.unknownColumns, ["Extra"]);
  const broken = [{ Name: "" }, { Name: "Ok" }];
  const blocked = await env.h.applyImport.handle(env.ctx(), fac.id, broken, "SKIP");
  assert.match(blocked.error.message, /Nothing was added\. Row 2/);
  assert.equal((await env.h.list.handle(env.ctx(), fac.id, {})).value.total, 1);
  const done = (await env.h.applyImport.handle(env.ctx(), fac.id, sheet, "MERGE")).value;
  assert.deepEqual(done, { added: 2, merged: 1, skipped: 1 });
  const alpha = (await env.h.list.handle(env.ctx(), fac.id, { search: "alpha" })).value.entries[0];
  assert.equal(alpha.values.district, "Mardan", "a duplicate gains what it lacked");
  const again = (await env.h.applyImport.handle(env.ctx(), fac.id, sheet, "SKIP")).value;
  assert.equal(again.added, 0); assert.equal((await env.h.list.handle(env.ctx(), fac.id, {})).value.total, 3, "the same sheet twice stores it once");
  const visits = [{ Facility: "alpha", "Visited on": "2026-03-01", Status: "ok" }, { Facility: "Nowhere", "Visited on": "2026-03-02" }];
  const pv = (await env.h.previewImport.handle(env.ctx(), vis.id, visits)).value;
  assert.match(pv.rows[1].problems[0], /"Nowhere" is not in the list/);
  assert.equal((await env.h.applyImport.handle(env.ctx(), vis.id, [visits[0]], "SKIP")).value.added, 1, "a choose-from-a-list column is read by the entry's name");
  assert.equal((await env.h.applyImport.handle(env.ctx("VIEWER"), fac.id, sheet, "SKIP")).ok, false);
});

test("merging keeps one entry, fills its gaps, moves what pointed at the other and retires the other", async () => {
  const env = recordsEnv();
  const { fac, vis } = await twoLists(env, { facility: { noRepeats: [] } });
  const pm = env.ctx("PROJECT_MANAGER");
  const keep = (await env.h.save.handle(pm, fac.id, { answers: { name: "Mardan BHU" }, via: "FORM" })).value;
  const other = (await env.h.save.handle(pm, fac.id, { answers: { name: "mardan bhu", district: "Mardan" }, via: "FORM" })).value;
  const visit = (await env.h.save.handle(pm, vis.id, { answers: { facility: other.id, on: "2026-05-01" }, via: "FORM" })).value;
  const groups = (await env.h.scan.handle(env.ctx(), fac.id, ["name"])).value;
  assert.equal(groups.length, 1);
  const r = (await env.h.merge.handle(env.ctx(), fac.id, keep.id, other.id)).value;
  assert.deepEqual([r.filled, r.repointed], [["district"], 1]);
  assert.equal((await env.s.entryReader.findById("t1", visit.id)).value.values.facility, keep.id);
  assert.equal((await env.s.entryReader.findById("t1", other.id)).value.state, "RETIRED");
  assert.equal((await env.h.get.handle(pm, keep.id)).value.linked[0].count, 1);
  assert.equal((await env.h.scan.handle(env.ctx(), fac.id, ["name"])).value.length, 0);
  assert.equal((await env.h.merge.handle(env.ctx("FIELD_OFFICER"), fac.id, keep.id, other.id)).ok, false, "only a designer merges");
});
