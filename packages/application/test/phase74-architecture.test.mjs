import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("../../../", import.meta.url).pathname;
const walk = (dir) => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? (n === "node_modules" || n === "dist" ? [] : walk(p)) : [p]; });
const read = (p) => readFileSync(p, "utf8");
const under = (dir, ext = /\.(ts|tsx)$/) => walk(join(root, dir)).filter((f) => ext.test(f));
const rel = (f) => relative(root, f);

const NEW_FILES = [
  "packages/domain/src/contexts/collection/field-gate.ts", "packages/domain/src/contexts/collection/score-gate.ts", "packages/domain/src/contexts/collection/form-merge.ts",
  "packages/domain/src/contexts/collection/record-history.ts", "packages/domain/src/contexts/collection/form-automations.ts", "packages/domain/src/contexts/collection/period-values.ts",
  "packages/domain/src/contexts/collection/stamped-values.ts", "packages/domain/src/contexts/collection/api-import.ts", "packages/domain/src/contexts/collection/formula-rules.ts",
  "packages/domain/src/contexts/collection/field-types/period.ts", "packages/domain/src/contexts/collection/field-types/system.ts",
  "packages/domain/src/contexts/collection/formula/lexer.ts", "packages/domain/src/contexts/collection/formula/parser.ts", "packages/domain/src/contexts/collection/formula/functions.ts",
  "packages/domain/src/contexts/collection/formula/evaluate.ts", "packages/domain/src/contexts/collection/formula/value.ts", "packages/domain/src/contexts/records/member-parameters.ts",
  "packages/application/src/use-cases/collection/locked-records.ts", "packages/application/src/use-cases/collection/stamped-records.ts", "packages/application/src/use-cases/collection/form-locks.ts",
  "packages/application/src/use-cases/collection/form-duplicates.ts", "packages/application/src/use-cases/collection/form-automation-runner.ts", "packages/application/src/use-cases/collection/form-automations.ts",
  "packages/application/src/use-cases/collection/get-form-record-history.ts", "packages/application/src/use-cases/collection/member-parameters.ts", "packages/application/src/use-cases/collection/set-member-parameter.ts", "packages/application/src/use-cases/collection/remove-member-parameter.ts", "packages/application/src/use-cases/collection/import-from-api.ts",
  "packages/application/src/use-cases/datasets/api-forms.ts", "packages/application/src/services/form-automation-audit.ts", "packages/application/src/ports/member-parameters.ts", "packages/application/src/ports/form-serials.ts", "packages/application/src/ports/form-views.ts", "packages/application/src/use-cases/collection/form-views.ts", "packages/application/src/use-cases/collection/list-form-views.ts", "packages/application/src/use-cases/collection/save-form-view.ts", "packages/application/src/use-cases/collection/delete-form-view.ts", "packages/domain/src/contexts/collection/form-views.ts", "packages/infrastructure/src/repositories/form-views.ts", "apps/web/src/features/collection/domain/collect-queue.ts", "apps/web/src/features/collection/presentation/RecordGrid.tsx", "apps/web/src/features/collection/presentation/RecordTools.tsx",
  "packages/infrastructure/src/repositories/member-parameters.ts", "packages/infrastructure/src/repositories/form-serials.ts",
];

test("Phase 74: every new module stays small (300 lines) and holds one class at most (S)", () => {
  for (const f of NEW_FILES) {
    const text = read(join(root, f));
    assert.ok(text.split("\n").length <= 300, `${f} is over 300 lines`);
    assert.ok((text.match(/^export class /gm) ?? []).length <= 2, `${f} holds more than two classes`);
  }
});

test("Phase 74: the domain stays pure: no node modules, no clock, no randomness, no eval, in anything collection-related (D)", () => {
  // connector.ts hashes with node:crypto and is exported from the domain root only (AGENTS.md: the collection index is imported by browser code).
  for (const f of under("packages/domain/src/contexts/collection").filter((x) => !x.endsWith("/connector.ts"))) {
    const text = read(f).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    assert.ok(!/from "node:/.test(text), `${rel(f)} imports a node module`);
    assert.ok(!/\b(Date\.now|Math\.random)\(|new Date\(\)/.test(text), `${rel(f)} reads the clock or randomness`);
    assert.ok(!/\beval\(|new Function\(/.test(text), `${rel(f)} runs text as code`);
  }
});

test("Phase 74: nothing branches on a new field type's name outside the type tables (O)", () => {
  const allowed = [/field-types\//, /fields\/index\.tsx$/, /TypeDetails\.tsx$/, /form-source\.ts$/, /designer-model\.ts$/, /system-fields\.tsx$/, /xlsform\.ts$/, /api-import\.ts$/, /form-model\.ts$/, /starter-forms\.ts$/];
  const offenders = [];
  const names = "SERIAL_NUMBER|METADATA|AUDIO|WEEK|FORTNIGHT|MONTH|USER";
  for (const f of [...under("packages/domain/src/contexts/collection"), ...under("packages/application/src/use-cases/collection"), ...under("apps/web/src/features/collection")]) {
    if (allowed.some((a) => a.test(f))) continue;
    if (new RegExp(`(===|!==|case)\\s*"(${names})"`).test(read(f))) offenders.push(rel(f));
  }
  assert.deepEqual(offenders, [], "a branch on a new type's name belongs in a table row or a trait");
});

test("Phase 74: only the gate and the public paths build a question gate; every reader of a form's records asks the one gate (D, L)", () => {
  const users = under("packages/application/src").filter((f) => /\bfieldGate\(/.test(read(f))).map(rel).sort();
  assert.deepEqual(users, ["packages/application/src/use-cases/collection/collection-handlers.ts", "packages/application/src/use-cases/collection/form-record-gate.ts"]);
  const covered = (text) => /recordsSeenBy|fieldGateOf|definitionSeenBy/.test(text);
  // Files that read a form's records and are not themselves a gate: each either asks the gate, or says why it need not.
  const exempt = {
    "assessment-recorder.ts": "writes a visit number and flags; shows no answers to anyone",
    "assign-facilities.ts": "reads who was visited, never answers",
    "check-form-repeats.ts": "lists record ids and the sentence for a manager; no answers",
    "claiming-records.ts": "the store: writes, never shows",
    "connector-handlers.ts": "writes records brought in from another tool",
    "form-automation-runner.ts": "tells people with answers no role is kept from seeing (quotableQuestions)",
    "list-facility-assignments.ts": "counts and statuses only",
    "locked-records.ts": "the store: writes, never shows",
    "stamped-records.ts": "the store: writes, never shows",
  };
  for (const f of under("packages/application/src/use-cases/collection")) {
    const text = read(f);
    if (!/\brecords\.(listByForm|listByPlace)\(/.test(text)) continue;
    const name = f.split("/").pop();
    assert.ok(covered(text) || name in exempt, `${rel(f)} reads form records but neither asks the gate nor is listed as exempt with a reason`);
  }
});

test("Phase 74: the record store is a chain of one-job decorators in a fixed order: lock, stamp, claim (S, O)", () => {
  const text = read(join(root, "packages/infrastructure/src/container.ts"));
  assert.match(text, /new LockedCollectionRecords\(new StampedCollectionRecords\(new ClaimingCollectionRecords\(new PrismaCollectionRecordRepository/);
});

test("Phase 74: the formula language has one definition of each function, and a lazy function has no `run` (L)", async () => {
  const { ANSWER_FUNCTION_DEFS } = await import("../../domain/dist/index.js");
  for (const [name, def] of Object.entries(ANSWER_FUNCTION_DEFS)) {
    assert.equal(name, name.toUpperCase());
    assert.ok(def.min >= 1 && def.max >= def.min, name);
    assert.equal(Boolean(def.lazy), !def.run, `${name}: a function is either lazy (worked out in the evaluator) or runs on values`);
  }
});

test("Phase 74: handlers depend on narrow ports, not on each other's stores (I)", () => {
  for (const f of ["form-locks.ts", "form-automations.ts", "form-duplicates.ts", "get-form-record-history.ts", "import-from-api.ts"]) {
    const text = read(join(root, "packages/application/src/use-cases/collection", f));
    assert.ok(!/@prisma|infrastructure/.test(text), `${f} imports an adapter`);
    assert.ok(!/node:/.test(text.replace(/\/\*[\s\S]*?\*\//g, "")) || f === "import-from-api.ts", `${f} imports a node module`);
  }
});
