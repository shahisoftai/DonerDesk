import assert from "node:assert/strict";
import test from "node:test";
import { buildAssessmentDocument, collectFileIds, fileAnswerOf, fileIdsOf, validateSubmission } from "../dist/index.js";

const form = { fields: [
  { key: "s1", label: "Section 1: Wards", type: "SECTION" },
  { key: "photos", label: "Photo evidence", type: "FILE" },
  { key: "ms", label: "Signature of the MS", type: "SIGNATURE", signer: "Medical Superintendent" },
] };
const id = (n) => `file-id-${String(n).padStart(5, "0")}`;

test("a photo answer is one id or a list; one stays plain text and a list is kept, without repeats", () => {
  assert.deepEqual(fileIdsOf("abc12345"), ["abc12345"]);
  assert.deepEqual(fileIdsOf(["a1b2c3d4", "", "e5f6g7h8"]), ["a1b2c3d4", "e5f6g7h8"]);
  assert.equal(fileAnswerOf(["a1b2c3d4"]), "a1b2c3d4");
  assert.deepEqual(fileAnswerOf(["a1b2c3d4", "e5f6g7h8"]), ["a1b2c3d4", "e5f6g7h8"]);
  assert.equal(fileAnswerOf([]), undefined);
  const one = validateSubmission(form, { photos: [id(1)], ms: id(9) }, {});
  assert.deepEqual(one.problems, []);
  assert.equal(one.values.photos, id(1), "a list of one is stored as the plain id");
  const several = validateSubmission(form, { photos: [id(1), id(2), id(2)], ms: id(9) }, {});
  assert.deepEqual(several.values.photos, [id(1), id(2)]);
});

test("more than the limit, or something that is not a file id, is refused with a sentence", () => {
  const twelve = Array.from({ length: 12 }, (_, i) => id(i));
  assert.equal(validateSubmission(form, { photos: twelve }, {}).problems[0].code, "FILE");
  assert.equal(validateSubmission(form, { photos: [id(1), "no good!"] }, {}).problems[0].code, "FILE");
});

test("every file is checked against the form: the first under the question's key, the rest under key#2, key#3", () => {
  const found = collectFileIds(form, { photos: [id(1), id(2), id(3)], ms: id(9) });
  assert.deepEqual(found.map((f) => [f.key, f.id]), [["photos", id(1)], ["photos#2", id(2)], ["photos#3", id(3)], ["ms", id(9)]]);
});

test("a document lists every picture of a question under its own caption", () => {
  const doc = buildAssessmentDocument(form, "Assessment", { photos: [id(1), id(2)], ms: id(9) });
  assert.deepEqual(doc.attachments.map((a) => a.label), ["Photo evidence (1 of 2)", "Photo evidence (2 of 2)", "Medical Superintendent"]);
  assert.equal(doc.sections[0].rows[0].answer, "2 files attached");
});
