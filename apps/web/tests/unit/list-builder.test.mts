import test from "node:test";
import assert from "node:assert/strict";
import { addQuestion, builderProblems, designOf, newListState, removeQuestion, setQuestion, stateOfList, suggestNoun, toggleNoRepeat } from "../../src/features/records/domain/list-builder.ts";

test("a new list starts with a Name question that may not repeat", () => {
  const s = { ...newListState(), name: "Schools" };
  const d = designOf(s);
  assert.deepEqual(d.definition.fields.map((f) => [f.key, f.type]), [["name", "TEXT"]]);
  assert.deepEqual(d.noRepeats, [{ id: "once_name", fields: ["name"] }]);
  assert.deepEqual(d.displayFields, ["name"]);
});

test("a new question's key follows its wording, and rules follow the key", () => {
  let s = addQuestion({ ...newListState(), name: "Schools" });
  s = setQuestion(s, 1, { ...s.questions[1]!, label: "District" });
  s = toggleNoRepeat(s, "district");
  assert.equal(s.questions[1]!.key, "district");
  s = setQuestion(s, 1, { ...s.questions[1]!, label: "Province" });
  assert.deepEqual(s.noRepeats, ["name", "province"]);
  s = removeQuestion(s, 1);
  assert.deepEqual(s.noRepeats, ["name"]);
});

test("rules the builder cannot show survive a round trip", () => {
  const design = { name: "Visits", definition: { fields: [{ key: "school", label: "School", type: "TEXT" as const }, { key: "on", label: "On", type: "DATE" as const }] }, noRepeats: [{ id: "m", fields: ["school"], per: { dateField: "on", period: "MONTH" } }] };
  assert.deepEqual(designOf(stateOfList(design)).noRepeats, design.noRepeats);
});

test("problems are named in plain words", () => {
  let s = addQuestion(newListState());
  s = setQuestion(s, 1, { ...s.questions[1]!, label: "School", type: "REFERENCE" });
  assert.deepEqual(builderProblems(s), ['Give the list a name, for example "Schools".', '"School": choose the list to choose from.']);
});

test("nouns are suggested from the list's name", () => {
  assert.deepEqual(["Facilities", "Schools", "Staff", "Boxes", "Classes"].map(suggestNoun), ["facility", "school", "staff", "box", "class"]);
});
