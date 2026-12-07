// Phase 70 on the real stack: feedback and complaints (with a public link and an anonymous code), evaluation, qualitative coding, a quality assessment and a
// cohort, through the container's real handlers and a real Postgres. A second organisation proves nothing leaks across tenants.
// Opt-in: UOW_VERIFY_DATABASE_URL=postgresql://... (a migrated scratch database)
import assert from "node:assert/strict";
import test from "node:test";
import { TenantId } from "@donordesk/domain";

const url = process.env.UOW_VERIFY_DATABASE_URL;
const skip = url ? false : "set UOW_VERIFY_DATABASE_URL to a migrated scratch database";
process.env.JWT_SECRET ??= "test-secret-that-is-at-least-32-characters";
if (url) { process.env.DATABASE_URL = url; process.env.DATABASE_ADMIN_URL = url; }
const must = (r, what) => { assert.equal(r.ok, true, `${what}: ${r.ok ? "" : JSON.stringify(r.error?.details ?? r.error?.message)}`); return r.value; };

async function org(c, label, stamp) {
  const h = c.handlers;
  const signedUp = must(await h.signUp.handle({ name: `${label} Admin`, email: `${label}-${stamp}@example.org`, password: "Correct-Horse-9-Battery", organization: { name: `${label} Org ${stamp}`, organizationType: "LOCAL_NGO", country: "Kenya", primarySector: "HEALTH" }, acceptTerms: true }), `${label} sign up`);
  const tenantId = TenantId.create(signedUp.tenantId);
  const as = (userId, role) => ({ tenant: { tenantId, userId, role }, requestId: `meal-${label}` });
  const ctx = as(signedUp.userId, "ADMIN");
  const project = must(await h.createProject.handle(ctx, { title: `${label} project`, projectCode: `${label}-${stamp}`, donorName: "Donor", implementingOrganization: "Org", country: "Kenya", sector: "HEALTH", startDate: "2026-01-01T00:00:00.000Z", endDate: "2027-12-31T00:00:00.000Z", reportingFrequency: "MONTHLY" }), "project");
  return { signedUp, tenantId, ctx, as, project };
}

test("journey: the MEAL modules on a real database", { skip }, async (t) => {
  const { createContainer } = await import("../../dist/container.js");
  const c = createContainer({ useAdminConnection: true });
  t.after(async () => { await c.settleBackgroundWork(); await c.prisma.$disconnect(); });
  const h = c.handlers, stamp = Date.now();
  const A = await org(c, "ma", stamp), B = await org(c, "mb", stamp);
  const pid = A.project.id;

  // Feedback: a case, a public link, an anonymous sender.
  const logged = must(await h.logFeedback.handle(A.ctx, pid, { channel: "HOTLINE", category: "SERVICE_QUALITY", summary: "The water point is broken", receivedOn: "2026-12-05" }), "log");
  const link = must(await h.createFeedbackLink.handle(A.ctx, pid, { label: "Camp board", expiresInDays: 30 }), "link");
  const resolved = must(await c.resolveFeedbackLink.handle(link.token), "resolve link");
  assert.equal(resolved.projectId, pid);
  const tenantA = createContainer({ tenantId: A.tenantId.toString() });
  const sent = must(await tenantA.handlers.publicSubmitFeedback.handle(resolved, { category: "SUGGESTION", summary: "More lights please", anonymous: true }), "public submit");
  assert.ok(sent.followUpCode);
  assert.equal(must(await c.publicFeedbackStatus.handle(sent.followUpCode), "status").state, "RECEIVED");
  const rawRows = await c.prisma.mealRecord.findMany({ where: { tenantId: A.tenantId.toString(), kind: "FEEDBACK" } });
  assert.ok(!JSON.stringify(rawRows).includes(sent.followUpCode), "the code itself is never stored");
  assert.equal(rawRows.find((r) => r.refKey !== null)?.refKey?.length, 64, "a hash is kept");

  // A case walks the loop on the real table.
  const moved = must(await h.moveFeedback.handle(A.ctx, pid, logged.id, { move: "ACKNOWLEDGE" }), "acknowledge");
  assert.equal(moved.state, "ACKNOWLEDGED");
  must(await h.moveFeedback.handle(A.ctx, pid, logged.id, { move: "START", handlerId: A.signedUp.userId }), "start");
  must(await h.moveFeedback.handle(A.ctx, pid, logged.id, { move: "RESOLVE", outcome: "The pump was repaired on site." }), "resolve");
  assert.equal(must(await h.moveFeedback.handle(A.ctx, pid, logged.id, { move: "CLOSE", loopNote: "Told by phone." }), "close").state, "CLOSED");
  assert.equal(must(await h.listFeedback.handle(A.ctx, pid), "list").cases.length, 2);

  // Another organisation sees nothing and cannot reach the project.
  assert.equal((await h.listFeedback.handle(B.ctx, pid)).ok, false);
  assert.equal(must(await h.listFeedback.handle(B.ctx, B.project.id), "B list").cases.length, 0);
  assert.equal((await h.moveFeedback.handle(B.ctx, B.project.id, logged.id, { move: "ACKNOWLEDGE" })).ok, false, "a case id from another organisation is not found");

  // Evaluation and learning.
  const ev = must(await h.saveEvaluation.handle(A.ctx, pid, { type: "MIDTERM", title: "Mid-term", purpose: "To decide whether to extend the project.", evaluator: "A. Firm", startOn: "2027-01-01", endOn: "2027-02-01", reportOn: "2027-03-01", questions: ["a", "b", "c"].map((x) => ({ text: `${x}?`, criterion: "RELEVANCE" })) }), "evaluation");
  assert.equal(ev.tor.ready, true);
  const withRec = must(await h.addRecommendation.handle(A.ctx, pid, ev.evaluation.id, { text: "Train more staff" }), "recommendation");
  must(await h.respondToRecommendation.handle(A.ctx, pid, ev.evaluation.id, { recommendationId: withRec.evaluation.recommendations[0].id, decision: "ACCEPTED", reason: "" }), "respond");
  must(await h.addLearning.handle(A.ctx, pid, { on: "2026-12-01", happened: "Distribution was late", learned: "Roads close in rain" }), "learning");
  assert.equal(must(await h.listLearning.handle(A.ctx, pid), "learning list").learnedWithoutChange, 1);

  // Qualitative coding: the quote is cut from the real source text.
  must(await h.saveCodebook.handle(A.ctx, pid, { codes: [{ id: "c1", name: "Distance", parentId: null, keywords: ["far"] }] }), "codebook");
  const src = must(await h.addSource.handle(A.ctx, pid, { title: "KII 1", kind: "INTERVIEW", text: "The clinic is too far. We walk two hours.", consent: true }), "source");
  const got = must(await h.getSource.handle(A.ctx, pid, src.id), "get source");
  must(await h.addCoding.handle(A.ctx, pid, src.id, { codeId: "c1", start: got.suggestions[0].excerpt.start, end: got.suggestions[0].excerpt.end, fromSuggestion: true }), "coding");
  assert.equal(must(await h.getThemes.handle(A.ctx, pid), "themes").themes[0].quotes[0].quote, "The clinic is too far.");

  // A quality assessment, scored.
  const candidates = Array.from({ length: 6 }, (_, i) => ({ siteKey: `site-${i}`, indicatorId: "i1", periodId: "p1", reported: 100 }));
  const cyc = must(await h.createDqaCycle.handle(A.ctx, pid, { title: "Q4", sampleSize: 3, seed: 5, candidates }), "dqa");
  must(await h.advanceDqaCycle.handle(A.ctx, pid, cyc.cycle.id, {}), "start fieldwork");
  must(await h.recordObservation.handle(A.ctx, pid, cyc.cycle.id, { observationId: cyc.cycle.observations[0].id, recounted: 40 }), "observe");
  const scored = must(await h.advanceDqaCycle.handle(A.ctx, pid, cyc.cycle.id, {}), "score");
  assert.equal(scored.scores.find((s) => s.siteKey === cyc.cycle.observations[0].siteKey).score, 0);

  // A cohort, followed by code, with the people never named.
  const cohort = must(await h.saveCohort.handle(A.ctx, pid, { name: "Nutrition", protection: { lawfulBasis: "CONSENT", purpose: "Follow nutrition status over the programme", retainUntil: "2099-01-01", viewerIds: [] }, notSeenAfterDays: 14, rounds: [{ key: "base", label: "Baseline", fromDay: 0, toDay: 7 }, { key: "end", label: "End", fromDay: 60, toDay: 90 }] }), "cohort");
  const person = must(await h.enrolPerson.handle(A.ctx, pid, cohort.id, { code: "KP-001", enrolledOn: "2026-09-01", consent: true }), "enrol");
  must(await h.recordVisit.handle(A.ctx, pid, person.id, { roundKey: "base", on: "2026-09-03", value: 10 }), "visit");
  assert.equal((await h.recordVisit.handle(A.ctx, pid, person.id, { roundKey: "base", on: "2026-09-04", value: 11 })).ok, false);
  const rep = must(await h.getCohort.handle(A.ctx, pid, cohort.id), "cohort report");
  assert.equal(rep.retention.find((r) => r.roundKey === "base").seen, 1);

  // Isolation holds at the table: the second organisation's rows are separate.
  assert.equal(await c.prisma.mealRecord.count({ where: { tenantId: B.tenantId.toString() } }), 0);

  // Who can see what, on the real tables. Three people with different roles are members of the project; they open the same board.
  const mk = async (userId, role) => { await c.prisma.projectMember.create({ data: { id: `m-${userId}-${stamp}`, tenantId: A.tenantId.toString(), projectId: pid, userId, role, status: "ACTIVE", assignedById: A.signedUp.userId, assignedAt: new Date() } }); return A.as(userId, role); };
  const field = await mk(`u-field-${stamp}`, "FIELD_OFFICER"), manager = await mk(`u-manager-${stamp}`, "PROJECT_MANAGER"), focal = await mk(`u-focal-${stamp}`, "COMPLIANCE_OFFICER");
  const sensitive = must(await h.logFeedback.handle(field, pid, { channel: "IN_PERSON", category: "FRAUD_CORRUPTION", summary: "A driver asked for a payment before letting a family use the tap.", receivedOn: "2026-12-05" }), "field officer logs a sensitive case");
  const ordinary = must(await h.logFeedback.handle(field, pid, { channel: "IN_PERSON", category: "SERVICE_QUALITY", summary: "The tap is dripping.", receivedOn: "2026-12-05" }), "field officer logs an ordinary case");
  const seen = async (who) => (must(await h.listFeedback.handle(who, pid), "list")).cases.map((x) => x.id);
  assert.deepEqual((await seen(field)).sort(), [ordinary.id], "the person who heard it can no longer read the sensitive case back, only their ordinary one");
  assert.ok(!(await seen(manager)).includes(sensitive.id), "a project manager handles ordinary cases and does not see sensitive ones");
  assert.ok((await seen(manager)).includes(ordinary.id));
  assert.ok((await seen(focal)).includes(sensitive.id), "someone named for sensitive cases sees it");
  assert.ok((await seen(A.ctx)).includes(sensitive.id), "an administrator is named for sensitive cases");
  assert.equal((await h.moveFeedback.handle(manager, pid, sensitive.id, { move: "ACKNOWLEDGE" })).error?.code, "NOT_FOUND", "to a manager it does not exist");
  assert.equal((await h.moveFeedback.handle(field, pid, ordinary.id, { move: "ACKNOWLEDGE" })).ok, false, "a field officer logs, they do not work cases");
  const trends = must(await h.feedbackTrends.handle(manager, pid), "trends");
  assert.equal(trends.byCategory.find((x) => x.key === "FRAUD_CORRUPTION")?.count ?? null, null, "the manager's counts hide the small sensitive number");
  // The sensitive case the field officer logged told the administrator (the one person named for it here), with no words from the case.
  const told = await c.prisma.notification.findMany({ where: { tenantId: A.tenantId.toString(), relatedEntityType: "feedback_case", relatedEntityId: sensitive.id } });
  assert.deepEqual(told.map((x) => x.recipientId), [A.signedUp.userId], "only the person named for sensitive cases is told");
  assert.doesNotMatch(told[0].title + told[0].message, /driver|payment|tap|fraud/i);
  // The hourly run works on real tables and is quiet the second time.
  const run1 = must(await h.runFeedbackReminders.handle(A.tenantId), "reminders run");
  assert.ok(run1.checked >= 3);
  assert.equal(must(await h.runFeedbackReminders.handle(A.tenantId), "reminders run again").reminders, 0, "nothing more to say");
  // A test case is set aside, kept with its reason, and out of the open count.
  const before = must(await h.feedbackTrends.handle(A.ctx, pid), "trends before").open;
  must(await h.moveFeedback.handle(A.ctx, pid, ordinary.id, { move: "SET_ASIDE", reason: "A test message entered while checking the board." }), "set aside");
  assert.equal(must(await h.feedbackTrends.handle(A.ctx, pid), "trends after").open, before - 1);
  assert.equal((await c.prisma.mealRecord.count({ where: { id: ordinary.id } })), 1, "kept, never deleted");
  // A dismissed suggestion survives a round trip through the database.
  must(await h.saveCodebook.handle(A.ctx, pid, { codes: [{ id: "c1", name: "Distance", parentId: null, keywords: ["far"] }, { id: "c2", name: "Fees", parentId: null, keywords: ["fee"] }] }), "codebook with fees");
  const src2 = must(await h.addSource.handle(A.ctx, pid, { title: "KII 2", kind: "INTERVIEW", text: "We feed the animals. The fee is high.", consent: true }), "source 2");
  const sug = must(await h.getSource.handle(A.ctx, pid, src2.id), "suggestions").suggestions;
  assert.equal(sug.length, 1, "fee is not feed");
  must(await h.dismissSuggestion.handle(A.ctx, pid, src2.id, { codeId: sug[0].codeId, start: sug[0].excerpt.start, end: sug[0].excerpt.end }), "dismiss");
  const afterDismiss = must(await h.getSource.handle(A.ctx, pid, src2.id), "after dismiss");
  assert.deepEqual([afterDismiss.suggestions.length, afterDismiss.dismissedCount], [0, 1]);
  must(await h.restoreDismissed.handle(A.ctx, pid, src2.id), "restore");
  assert.equal(must(await h.getSource.handle(A.ctx, pid, src2.id), "restored").suggestions.length, 1);
});
