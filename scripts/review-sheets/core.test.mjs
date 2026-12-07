import test from "node:test";
import assert from "node:assert/strict";
import { SHEET_HEADER, buildSheet, flattenText, hashOf, mergeRecord, parseCsv, readSheet, statusOf, toCsv } from "./core.mjs";

const entries = [{ key: "a.title", text: "Save", draft: "Enregistrer" }, { key: "b.note", text: "Said \"hello\", twice\nnext", draft: "" }];
const today = "2026-12-07";
const row = (key, extra) => [key, "", "", ...extra];

test("flattening finds every string with its path, and skips what is not text", () => {
  const got = flattenText({ title: "T", n: 3, f: () => 1, list: [{ label: "A" }, "B", ""], deep: { x: " " } });
  assert.deepEqual(got, [{ key: "title", text: "T" }, { key: "list[0].label", text: "A" }, { key: "list[1]", text: "B" }]);
});

test("a sheet survives CSV: quotes, commas and line breaks inside a cell, and a formula cell is defused then restored", () => {
  const sheet = buildSheet([{ key: "k", text: "=SUM(A1)", draft: "a, \"b\"\nc" }]);
  const csv = toCsv(sheet);
  assert.ok(csv.includes("'=SUM(A1)"), "defused for a spreadsheet");
  assert.deepEqual(parseCsv(csv), sheet.map((r, i) => (i === 1 ? ["k", "=SUM(A1)", "a, \"b\"\nc", "", "", "", ""] : r)));
});

test("a returned sheet records a yes or a no with a correction, who and when; a row with no decision is left pending", () => {
  const rows = [SHEET_HEADER, row("a.title", ["", "yes", "Amina K", "2026-12-06"]), row("b.note", ["Better wording", "no", "Amina K", "2026-12-06"])];
  const r = readSheet(rows, entries, today);
  assert.equal(r.ok, true);
  assert.deepEqual(r.signOffs.map((s) => [s.key, s.decision, s.correction ?? null]), [["a.title", "yes", null], ["b.note", "no", "Better wording"]]);
  assert.equal(readSheet([SHEET_HEADER, row("a.title", ["", "", "", ""])], entries, today).signOffs.length, 0, "no decision, no record");
});

test("any bad row blocks the whole sheet and is named", () => {
  const bad = (cells) => readSheet([SHEET_HEADER, row("a.title", ["", "yes", "A", "2026-12-06"]), ...cells], entries, today);
  assert.match(bad([row("zzz", ["", "yes", "A", "2026-12-06"])]).problems[0].message, /zzz.*not an entry/);
  assert.match(bad([row("b.note", ["", "maybe", "A", "2026-12-06"])]).problems[0].message, /yes or no/);
  assert.match(bad([row("b.note", ["", "no", "A", "2026-12-06"])]).problems[0].message, /needs the correct wording/);
  assert.match(bad([row("b.note", ["", "yes", "", "2026-12-06"])]).problems[0].message, /who reviewed/);
  assert.match(bad([row("b.note", ["", "yes", "A", "2030-01-01"])]).problems[0].message, /not in the future/);
  assert.equal(bad([row("b.note", ["", "yes", "A", "2026-12-06"])]).ok, true);
  assert.equal(bad([row("zzz", ["", "yes", "A", "2026-12-06"])]).ok, false);
  assert.equal(readSheet([["Key", "Name"], ["a", "b"]], entries, today).ok, false, "a different sheet is refused");
});

test("a signature covers the exact words read: when the text changes it reads as stale, and a correction is listed to apply", () => {
  const signed = readSheet([SHEET_HEADER, row("a.title", ["", "yes", "A", "2026-12-06"]), row("b.note", ["Better", "no", "A", "2026-12-06"])], entries, today).signOffs;
  const record = mergeRecord({ entries: {} }, signed);
  assert.deepEqual(statusOf(record, entries), { total: 2, signed: 1, corrections: 1, stale: 0, pending: 0, corrected: [{ key: "b.note", correction: "Better" }], staleKeys: [] });
  const changed = [{ key: "a.title", text: "Store" }, entries[1]];
  const s = statusOf(record, changed);
  assert.deepEqual([s.signed, s.stale, s.staleKeys], [0, 1, ["a.title"]]);
  assert.equal(statusOf({ entries: {} }, entries).pending, 2);
  assert.notEqual(hashOf("a"), hashOf("b"));
});

test("a later decision on the same entry replaces the earlier one", () => {
  const first = mergeRecord({ entries: {} }, [{ key: "k", decision: "no", correction: "x", reviewer: "A", on: "2026-12-01", textHash: "h" }]);
  const second = mergeRecord(first, [{ key: "k", decision: "yes", reviewer: "B", on: "2026-12-02", textHash: "h" }]);
  assert.equal(second.entries.k.reviewer, "B");
});
