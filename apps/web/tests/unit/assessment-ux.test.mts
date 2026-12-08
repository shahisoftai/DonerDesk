import assert from "node:assert/strict";
import test from "node:test";
import { sectionDone, columnsToShow, fitsAsButtons, gatesLater, overallProgress, prefersOneLine, sectionGateKeys, sectionHue } from "../../src/features/collection/domain/filler-state.ts";

test("sections that share a printed number share a colour; the colour wraps after eight", () => {
  assert.equal(sectionHue("Section 7: Wards: Medical ward", 5), sectionHue("Section 7: Wards: Surgical ward", 6));
  assert.equal(sectionHue("Section 1: General overview", 1), 1);
  assert.equal(sectionHue("Section 9: Labour room", 3), 1);
  assert.equal(sectionHue("Sign-off", 30), ((30) % 8) + 1);
  for (let i = 0; i < 50; i++) { const h = sectionHue("Anything", i); assert.ok(h >= 1 && h <= 8); }
});

test("a name, a place or a number to ring is one line; a description stays a box", () => {
  for (const l of ["Name of Medical Superintendent (MS) / Facility In-Charge (optional)", "District (optional)", "Tehsil / UC (optional)", "Contact number of the DHO", "Nearest referral facility (name) (optional)"]) assert.equal(prefersOneLine(l), true, l);
  for (const l of ["Non-related people within the hospital premises: occupied areas and description of the people living there", "Remarks (what is missing)", "Describe the road"]) assert.equal(prefersOneLine(l), false, l);
});

test("a question with two to four short options is shown as buttons", () => {
  assert.equal(fitsAsButtons([{ label: "Yes" }, { label: "No" }, { label: "N/A" }]), true);
  assert.equal(fitsAsButtons([{ label: "Yes" }]), false);
  assert.equal(fitsAsButtons([{ label: "A" }, { label: "B" }, { label: "C" }, { label: "D" }, { label: "E" }]), false);
  assert.equal(fitsAsButtons([{ label: "Asphalt road in good order" }, { label: "Kacha" }]), false);
  assert.equal(fitsAsButtons(undefined), false);
});

const answer = { key: "answer", label: "Answer", type: "SELECT" as const, options: [{ value: "y", label: "Yes" }, { value: "n", label: "No" }, { value: "na", label: "N/A" }] };
const number = { key: "number", label: "Number, where applicable", type: "NUMBER" as const };
const remark = { key: "remark", label: "Remarks", type: "TEXT" as const };

test("a checklist number is asked only after Yes, or when it already holds a value; remarks always stay", () => {
  const keys = (cells?: Record<string, unknown>, cols = [answer, number, remark]) => columnsToShow(cols, cells).map((c) => c.key);
  assert.deepEqual(keys(undefined), ["answer", "remark"]);
  assert.deepEqual(keys({ answer: "n" }), ["answer", "remark"]);
  assert.deepEqual(keys({ answer: { na: true } }), ["answer", "remark"]);
  assert.deepEqual(keys({ answer: "y" }), ["answer", "number", "remark"]);
  assert.deepEqual(keys({ answer: "n", number: "4" }), ["answer", "number", "remark"], "a value already typed is never hidden");
  assert.deepEqual(keys({ answer: "n" }, [number, remark]), ["number", "remark"], "a table that does not start with an answer is left alone");
});

test("a section that decides later sections says so", () => {
  const form = { fields: [
    { key: "has_lab", label: "Lab?", type: "YES_NO" as const },
    { key: "lab", label: "Section 5: Lab", type: "SECTION" as const, relevantWhen: { field: "has_lab", op: "EQ" as const, value: "yes" } },
  ] };
  const keys = sectionGateKeys(form);
  assert.equal(gatesLater({ key: "s", title: "Departments", fields: [form.fields[0]!] }, keys), true);
  assert.equal(gatesLater({ key: "t", title: "Other", fields: [{ key: "x", label: "x", type: "TEXT" }] }, keys), false);
});

test("overall progress counts finished sections only", () => {
  assert.deepEqual(overallProgress([{ asked: 3, answered: 3, problems: 0 }, { asked: 3, answered: 2, problems: 0 }, { asked: 2, answered: 2, problems: 1 }]), { done: 1, total: 3 });
});

test("a section the person has been through is done even when optional questions stay blank, but never while a problem remains", () => {
  assert.equal(sectionDone({ asked: 5, answered: 2, problems: 0 }), false);
  assert.equal(sectionDone({ asked: 5, answered: 2, problems: 0, reviewed: true }), true);
  assert.equal(sectionDone({ asked: 5, answered: 2, problems: 1, reviewed: true }), false);
  assert.equal(sectionDone({ asked: 5, answered: 5, problems: 0 }), true);
  assert.deepEqual(overallProgress([{ asked: 5, answered: 2, problems: 0, reviewed: true }, { asked: 5, answered: 2, problems: 0 }]), { done: 1, total: 2 });
});
