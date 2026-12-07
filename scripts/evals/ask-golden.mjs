#!/usr/bin/env node
// Runs golden questions against Ask DonorDesk on a real project and records how the model behaved (Phase 70.8).
//   DD_API=https://donordesk.online DD_TOKEN=<a signed-in session token> DD_PROJECT=<project id> node scripts/evals/ask-golden.mjs [cases.json]
// The token and project come from the environment only. The result is written to memorybank/evals/ask-<date>.json and printed. It changes nothing in the project.
// Ask must be switched on for the organisation (Settings), with a real model behind it. Without that every case is an ERROR, which is reported apart and not scored.
import { readFileSync, writeFileSync } from "node:fs";
import { summariseGolden } from "../../packages/domain/dist/index.js";

const { DD_API, DD_TOKEN, DD_PROJECT } = process.env;
if (!DD_API || !DD_TOKEN || !DD_PROJECT) { console.error("Set DD_API, DD_TOKEN and DD_PROJECT."); process.exit(2); }
const file = process.argv[2] ?? new URL("./ask-golden-cases.json", import.meta.url).pathname;
const { cases } = JSON.parse(readFileSync(file, "utf8"));
if (JSON.stringify(cases).includes("REPLACE-WITH")) { console.error("The cases still hold placeholders. Edit them for a real project first."); process.exit(2); }

const runs = [];
for (const c of cases) {
  try {
    const r = await fetch(`${DD_API}/api/projects/${encodeURIComponent(DD_PROJECT)}/ask`, { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${DD_TOKEN}` }, body: JSON.stringify({ question: c.question }) });
    const body = await r.json().catch(() => null);
    if (!r.ok || !body || body.available === false) { runs.push({ caseId: c.id, status: "ERROR", answer: "", dropped: 0 }); continue; }
    const dropped = (body.dropped?.uncited ?? 0) + (body.dropped?.ungrounded ?? 0);
    runs.push({ caseId: c.id, status: body.status === "NOT_FOUND" ? "NOT_FOUND" : "ANSWERED", answer: (body.answer ?? []).join(" "), dropped });
  } catch { runs.push({ caseId: c.id, status: "ERROR", answer: "", dropped: 0 }); }
}
const summary = summariseGolden(cases, runs);
const out = new URL(`../../memorybank/evals/ask-${new Date().toISOString().slice(0, 10)}.json`, import.meta.url);
writeFileSync(out, JSON.stringify({ ranOn: new Date().toISOString(), cases: cases.length, summary, runs }, null, 2));
const pr = summary.passRate;
console.log(`${summary.cases} questions, ${summary.errors} errors (not scored).`);
console.log(pr.ok ? `Behaved as expected: ${(pr.value.value * 100).toFixed(0)} % (likely ${(pr.value.interval.low * 100).toFixed(0)}-${(pr.value.interval.high * 100).toFixed(0)} %)${pr.value.illustrative ? " - too few questions to lean on" : ""}` : `No pass rate: ${pr.problem.message}`);
console.log(`Answered what it should not: ${summary.answeredWhenItShouldNot}. Said "not found" when the records answer: ${summary.notFoundWhenItShouldAnswer}. Sentences removed by the grounding check: ${summary.droppedSentences}.`);
for (const v of summary.verdicts.filter((x) => x.verdict !== "PASS")) console.log(`  ${v.verdict} ${v.caseId}: ${v.reason}`);
console.log(`Written to ${out.pathname}`);
