import test from "node:test";
import assert from "node:assert/strict";
import { parseSheetText } from "../../src/features/records/domain/sheet-text.ts";

test("comma, tab and semicolon sheets are read by their heading row", () => {
  assert.deepEqual(parseSheetText("Name,District\nAlpha,Mardan\nBeta,Dir").rows, [{ Name: "Alpha", District: "Mardan" }, { Name: "Beta", District: "Dir" }]);
  assert.deepEqual(parseSheetText("Name\tDistrict\nAlpha\tMardan").rows, [{ Name: "Alpha", District: "Mardan" }]);
  assert.deepEqual(parseSheetText("Name;District\nAlpha;Mardan").rows, [{ Name: "Alpha", District: "Mardan" }]);
});

test("quoted cells keep their commas and quotes, and blank lines are ignored", () => {
  const { rows } = parseSheetText('Name,Note\n"Smith, J","said ""hi"""\n\n');
  assert.deepEqual(rows, [{ Name: "Smith, J", Note: 'said "hi"' }]);
});

test("a short row leaves the missing cells empty, and an empty sheet has no rows", () => {
  assert.deepEqual(parseSheetText("A,B\n1").rows, [{ A: "1", B: "" }]);
  assert.deepEqual(parseSheetText("").rows, []);
});
