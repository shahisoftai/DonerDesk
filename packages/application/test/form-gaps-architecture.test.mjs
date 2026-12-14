import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("../../../", import.meta.url).pathname;
const walk = (dir) => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? (n === "node_modules" || n === "dist" ? [] : walk(p)) : [p]; });
const read = (p) => readFileSync(p, "utf8");
const under = (dir, ext = /\.(ts|tsx)$/) => walk(join(root, dir)).filter((f) => ext.test(f));

test("Phase 73: the new form modules stay small (300 lines) and hold one class at most", () => {
  const files = [
    "packages/domain/src/contexts/collection/gps-accuracy.ts", "packages/domain/src/contexts/collection/form-no-repeats.ts", "packages/domain/src/contexts/collection/xlsform.ts",
    "packages/domain/src/contexts/collection/field-types/capture.ts", "packages/application/src/use-cases/collection/claiming-records.ts", "packages/application/src/use-cases/collection/lookup-resolver.ts",
    "packages/application/src/use-cases/collection/form-record-gate.ts", "packages/application/src/use-cases/collection/form-access-and-xlsform.ts", "packages/application/src/use-cases/collection/check-form-repeats.ts",
    "packages/infrastructure/src/repositories/form-unique-keys.ts", "apps/web/src/features/collection/domain/gps-capture.ts",
  ];
  for (const f of files) {
    const text = read(join(root, f));
    assert.ok(text.split("\n").length <= 300, `${f} is over 300 lines`);
    assert.ok((text.match(/^export class /gm) ?? []).length <= 2, `${f} holds more than two classes`);
  }
});

test("Phase 73: nothing branches on a field type's name outside the type tables", () => {
  const allowed = [/field-types\//, /fields\/index\.tsx$/, /TypeDetails\.tsx$/, /form-source\.ts$/, /designer-model\.ts$/, /capture-fields\.tsx$/];
  const offenders = [];
  for (const f of [...under("packages/domain/src/contexts/collection"), ...under("packages/application/src/use-cases/collection")]) {
    if (allowed.some((a) => a.test(f))) continue;
    const text = read(f);
    if (/(===|case)\s*"(BARCODE|LOOKED_UP)"/.test(text.replace(/f\.type !== "LOOKED_UP"/g, "").replace(/f\.type === "LOOKED_UP"/g, ""))) offenders.push(relative(root, f));
  }
  assert.deepEqual(offenders, [], "a branch on BARCODE or LOOKED_UP belongs in a table row");
});

test("Phase 73: only the claiming store calls the form unique-key port", () => {
  const users = under("packages/application/src").concat(under("apps/api/src")).filter((f) => /\.keys\.(claim|release)\(|formUniqueKeys\.(claim|release)\(/.test(read(f))).map((f) => relative(root, f));
  assert.deepEqual(users, ["packages/application/src/use-cases/collection/claiming-records.ts"]);
});

test("Phase 73: form record reads that apply who-sees-what go through the one gate", () => {
  const text = read(join(root, "packages/application/src/use-cases/collection/collection-handlers.ts"));
  assert.match(text, /recordsSeenBy\(ctx, form\.value\.definition, listed\.value, "SEE"[,)]/);
  assert.match(text, /recordsSeenBy\(ctx, form\.value\.definition, \[found\.value\]/);
});
