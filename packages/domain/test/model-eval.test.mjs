import test from "node:test";
import assert from "node:assert/strict";
import { judge, summariseGolden } from "../dist/index.js";

const ans = { id: "a", question: "How many people were reached?", expect: "ANSWER", mustContain: ["1,200"] };
const nf = { id: "n", question: "What is the capital of France?", expect: "NOT_FOUND" };
const run = (caseId, status, answer = "", dropped = 0) => ({ caseId, status, answer, dropped });

test("a case passes only when the behaviour is the expected one", () => {
  assert.equal(judge(ans, run("a", "ANSWERED", "We reached 1,200 people.")).verdict, "PASS");
  assert.equal(judge(ans, run("a", "ANSWERED", "We reached many people.")).verdict, "FAIL");
  assert.equal(judge(ans, run("a", "NOT_FOUND")).verdict, "FAIL");
  assert.equal(judge(nf, run("n", "NOT_FOUND")).verdict, "PASS");
  assert.equal(judge(nf, run("n", "ANSWERED", "Paris")).verdict, "FAIL");
  assert.equal(judge(ans, undefined).verdict, "ERROR");
  assert.equal(judge({ ...ans, mustNotContain: ["maybe"] }, run("a", "ANSWERED", "1,200, maybe")).verdict, "FAIL");
  assert.match(judge(ans, run("a", "ANSWERED", "1,200", 2)).reason, /2 sentence/);
});

test("the summary counts errors apart, and a rate always carries its uncertainty", () => {
  const cases = [ans, nf, { ...ans, id: "b" }, { ...nf, id: "m" }];
  const s = summariseGolden(cases, [run("a", "ANSWERED", "1,200"), run("n", "ANSWERED", "Paris"), run("b", "ERROR"), run("m", "NOT_FOUND", "", 3)]);
  assert.equal(s.errors, 1);
  assert.equal(s.answeredWhenItShouldNot, 1);
  assert.equal(s.droppedSentences, 3);
  assert.ok(s.passRate.ok);
  assert.equal(s.passRate.value.n, 3, "the error is not scored");
  assert.equal(s.passRate.value.illustrative, true, "three cases is a rough guide");
  assert.ok(s.passRate.value.interval.high - s.passRate.value.interval.low > 0.3);
  assert.equal(summariseGolden([ans], [run("a", "ERROR")]).passRate.ok, false, "nothing scored is not 0 %");
});
