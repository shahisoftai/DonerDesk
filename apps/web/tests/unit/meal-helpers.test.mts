import test from "node:test";
import assert from "node:assert/strict";
import { parseCodebookText, codebookText, piecesOf } from "../../src/features/meal/domain/codebook-text.ts";
import { parseCandidateLines } from "../../src/features/meal/domain/candidate-lines.ts";
import { parseRoundLines, STATE_WORD } from "../../src/features/meal/domain/round-lines.ts";
import { parseQuestionLines, questionLines } from "../../src/features/meal/domain/question-lines.ts";
import { MEAL_OPS, isMealOp, mealPath, mealMethod } from "../../src/lib/server/meal-ops.ts";

test("a codebook is typed as lines, indented lines sit under the code above, and ids stay stable when edited", () => {
  const codes = parseCodebookText("Access to care: far, distance, walk\n  Cost: price, pay\n  Transport\nQuality: rude, wait");
  assert.deepEqual(codes.map((c) => [c.id, c.parentId]), [["access-to-care", null], ["cost", "access-to-care"], ["transport", "access-to-care"], ["quality", null]]);
  assert.deepEqual(codes[0]!.keywords, ["far", "distance", "walk"]);
  const edited = parseCodebookText(codebookText(codes).replace("Quality: rude, wait", "Quality: rude, wait, queue"));
  assert.deepEqual(edited.map((c) => c.id), codes.map((c) => c.id));
  assert.equal(parseCodebookText("Same\nSame").length, 2);
  assert.notEqual(parseCodebookText("Same\nSame")[1]!.id, "same");
  assert.deepEqual(parseCodebookText("  \n\n"), []);
});

test("source text is cut into pieces that join back to the original, with coded passages marked", () => {
  const text = "The clinic is too far. We walk two hours.";
  const ps = piecesOf(text, [{ codeId: "a", excerpt: { start: 0, end: 22 } }, { codeId: "b", excerpt: { start: 4, end: 10 } }]);
  assert.equal(ps.map((p) => p.text).join(""), text);
  assert.deepEqual(ps.map((p) => p.codeIds), [["a"], ["a", "b"], ["a"], []]);
  assert.equal(piecesOf(text, []).length, 1);
});

test("candidate figures are matched to indicators and periods by what the person typed, and unknown ones are named", () => {
  const ind = [{ id: "i1", code: "OP1" }], per = [{ id: "p1", label: "Jan 2026" }];
  const ok = parseCandidateLines("Dir clinic, op1, jan 2026, 1,200\nMardan\tOP1\tJan 2026\t", ind, per);
  assert.deepEqual(ok.problems, []);
  assert.deepEqual(ok.candidates.map((c) => [c.siteKey, c.indicatorId, c.periodId, c.reported]), [["Dir clinic", "i1", "p1", 1200], ["Mardan", "i1", "p1", null]]);
  const bad = parseCandidateLines("A, ZZ9, Jan 2026, 1\nB, OP1, Feb 2030, 1\nC, OP1, Jan 2026, many\n, OP1, Jan 2026, 1", ind, per);
  assert.equal(bad.candidates.length, 0);
  assert.equal(bad.problems.length, 4);
  assert.match(bad.problems[0]!, /Line 1.*ZZ9/);
});

test("cohort rounds are typed as lines, and a bad line says how to write it", () => {
  const ok = parseRoundLines("base, Baseline, 0, 14\nend, Endline, 165, 195");
  assert.equal(ok.rounds.length, 2); assert.deepEqual(ok.rounds[1], { key: "end", label: "Endline", fromDay: 165, toDay: 195 });
  const bad = parseRoundLines("base, Baseline, zero, 14");
  assert.equal(bad.rounds.length, 0); assert.match(bad.problems[0]!, /first day, last day/);
  for (const s of ["DONE", "DUE", "UPCOMING", "OVERDUE", "NOT_SEEN", "EXITED"]) assert.ok(STATE_WORD[s]!.word);
  assert.ok(!Object.values(STATE_WORD).some((s) => /lost|drop/i.test(s.word)), "a missed person is never 'lost' or 'dropped'");
});

test("evaluation questions carry their criterion through a round trip", () => {
  const qs = parseQuestionLines("Relevance: Is it the right thing?\nAre we on time?\nBogus: not a criterion");
  assert.deepEqual(qs.map((q) => q.criterion), ["RELEVANCE", null, null]);
  assert.equal(qs[2]!.text, "Bogus: not a criterion");
  assert.equal(parseQuestionLines(questionLines(qs)).length, 3);
});

test("the MEAL operation table is an allow-list: nothing outside it can be reached, and ids are encoded", () => {
  assert.equal(isMealOp("feedback.list"), true);
  for (const bad of ["", "feedback", "__proto__", "constructor", "/v1/organization", "toString"]) assert.equal(isMealOp(bad), false, bad);
  assert.equal(mealPath("feedback.move", "p/1", { caseId: "a b/../x" }), "/v1/projects/p%2F1/feedback/a%20b%2F..%2Fx/move");
  assert.equal(mealMethod("feedback.link.revoke"), "DELETE");
  for (const [op, def] of Object.entries(MEAL_OPS)) assert.match(def.path("p", { caseId: "c", linkId: "l", evaluationId: "e", recId: "r", sourceId: "s", codingId: "k", cycleId: "y", observationId: "o", actionId: "a", cohortId: "h", personId: "n", indicatorId: "d" }), /^\/v1\/projects\/p\//, op);
});

test("a comma in a figure is a thousands separator only when it clearly is one", () => {
  const ind = [{ id: "i1", code: "OP1" }], per = [{ id: "p1", label: "Jan 2026" }];
  const one = (fig: string) => parseCandidateLines(`A, OP1, Jan 2026, ${fig}`, ind, per);
  assert.equal(one("1,200").candidates[0]!.reported, 1200);
  assert.equal(one("1,200.5").candidates[0]!.reported, 1200.5);
  assert.equal(one("12.5").candidates[0]!.reported, 12.5);
  assert.equal(one("1,5").candidates.length, 0, "1,5 could be one and a half or fifteen: refused, not guessed");
  assert.match(one("1,5").problems[0]!, /not a clear number/);
});

test("a bad typed line is reported as a code the screen translates, with its line and the word that was wrong", () => {
  const ind = [{ id: "i1", code: "OP1" }], per = [{ id: "p1", label: "Jan 2026" }];
  const r = parseCandidateLines("A, ZZ9, Jan 2026, 1\nB, OP1, Feb 2030, 1\nC, OP1, Jan 2026, many\n, OP1, Jan 2026, 1", ind, per);
  assert.deepEqual(r.issues.map((i) => [i.code, i.line, i.value]), [["badIndicator", 1, "ZZ9"], ["badPeriod", 2, "Feb 2030"], ["badNumber", 3, "many"], ["siteMissing", 4, ""]]);
  assert.equal(r.issues.length, r.problems.length, "the English text and the codes agree");
  assert.deepEqual(parseRoundLines("base, Baseline, 0, 14\nbroken line\nend, Endline, 20, 30").badLines, [2]);
});

test("a question's criterion links by its English name, its key, or its name in the person's language", () => {
  const fr = { EFFECTIVENESS: "Efficacité" };
  assert.deepEqual(parseQuestionLines("Efficacité: Les objectifs sont-ils atteints ?", fr).map((q) => q.criterion), ["EFFECTIVENESS"]);
  assert.deepEqual(parseQuestionLines("EFFECTIVENESS: Are they met?").map((q) => q.criterion), ["EFFECTIVENESS"]);
  assert.deepEqual(parseQuestionLines("Efficacité: Are they met?").map((q) => q.criterion), [null], "a word nobody told us about is not guessed");
});

test("dates are written in the person's language with Latin digits, and a share is a rounded percent", async () => {
  const { dayLabel, shareLabel } = await import("../../src/features/meal/domain/format.ts");
  assert.match(dayLabel("2026-12-05", "en"), /Dec.*2026/);
  assert.match(dayLabel("2026-12-05", "ar"), /2026/, "digits stay Latin");
  assert.match(dayLabel("2026-12-05", "fr"), /déc/);
  assert.equal(shareLabel(0.756), "76 %");
});
