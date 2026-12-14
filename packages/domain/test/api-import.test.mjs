import test from "node:test";
import assert from "node:assert/strict";
import { findItems, flattenItem, matchApiColumns, itemsToSheet, parseRecordSheet, MAX_API_ROWS } from "../dist/index.js";

const form = { fields: [
  { key: "district", label: "District", type: "TEXT", required: true },
  { key: "kids", label: "Children seen", type: "NUMBER" },
  { key: "day", label: "Visit day", type: "DATE" },
  { key: "photo", label: "Photo", type: "FILE" },
] };

test("items are found in the answer or at a path; anything else is a plain sentence", () => {
  assert.equal(findItems([{ a: 1 }]).items.length, 1);
  assert.equal(findItems({ data: { items: [{ a: 1 }] } }, "data.items").items.length, 1);
  assert.match(findItems({ data: {} }, "data.items").problem, /Nothing at "data.items"/);
  assert.match(findItems({ a: 1 }).problem, /did not answer with a list/);
  assert.match(findItems([]).problem, /empty/);
  assert.match(findItems([1, 2]).problem, /must be a record/);
  assert.match(findItems(Array.from({ length: MAX_API_ROWS + 1 }, () => ({ a: 1 }))).problem, /at most/);
});

test("an item becomes flat text: nested names are dotted, lists are joined, a missing value stays missing", () => {
  assert.deepEqual(flattenItem({ id: 7, funder: { name: "UNICEF", tags: ["a", "b"] }, ok: true, gone: null, miss: undefined }), { id: "7", "funder.name": "UNICEF", "funder.tags": "a;b", ok: "yes" });
});

test("columns match questions by key or label ignoring case and punctuation; the person's choice wins; nothing is guessed further", () => {
  const m = matchApiColumns(form, ["District", "children_seen", "visitDay", "other"]);
  assert.deepEqual(m.map, { district: "District", kids: "children_seen", day: "visitDay" });
  assert.deepEqual(m.unused, ["other"]);
  assert.deepEqual(m.missingRequired, []);
  const chosen = matchApiColumns(form, ["a", "b"], { district: "b", kids: "a" });
  assert.deepEqual(chosen.map, { district: "b", kids: "a" });
  const none = matchApiColumns(form, ["x"]);
  assert.deepEqual(none.map, {});
  assert.deepEqual(none.missingRequired, ["District"]);
  assert.equal(Object.keys(matchApiColumns(form, ["photo"]).map).length, 0, "a photo question is filled in the form itself");
});

test("the record sheet is made from the matched columns and read back by the ordinary sheet reader; a gap stays an empty cell", () => {
  const items = [{ District: "Mardan", children_seen: "12", visitDay: "2026-12-01" }, { District: "Swat" }];
  const map = matchApiColumns(form, ["District", "children_seen", "visitDay"]).map;
  const text = itemsToSheet(form, items, map);
  assert.equal(text.split("\n")[0], "District,Children seen,Visit day");
  const read = parseRecordSheet(form, text);
  assert.equal(read.valid, 2);
  assert.equal(read.rows[0].answers.kids, 12);
  assert.equal("kids" in read.rows[1].answers, false, "a missing figure is absent, never 0");
  assert.match(itemsToSheet({ fields: [{ key: "t", label: "Say \"hi\", ok", type: "TEXT" }] }, [{ x: "a,b\n\"c\"" }], { t: "x" }), /"Say ""hi"", ok"\n"a,b\n""c"""/);
});
