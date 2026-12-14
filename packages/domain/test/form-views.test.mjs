import test from "node:test";
import assert from "node:assert/strict";
import { viewProblems, canSeeView, canChangeView, applyFormView, SORT_SENT_ON } from "../dist/index.js";

const keys = new Set(["name", "kids", "district"]);
const rows = [
  { id: "a", submittedOn: "2026-12-02", answers: { name: "Amina", kids: 12, district: "Mardan" } },
  { id: "b", submittedOn: "2026-12-01", answers: { name: "Bilal", kids: 3, district: "Swat" } },
  { id: "c", submittedOn: "2026-12-03", answers: { name: "Carol", district: "Mardan" } },
  { id: "d", submittedOn: "2026-12-04", answers: { name: "Dina", kids: 100, district: "Dir" } },
];
const shown = ["name", "kids", "district"];

test("a view is checked when saved: a name, real questions, a short search", () => {
  assert.deepEqual(viewProblems("Mardan visits", { columns: ["name"], sort: { key: "kids", dir: "DESC" } }, keys), []);
  assert.ok(viewProblems("", {}, keys).length > 0);
  assert.match(viewProblems("x", { columns: ["nope"] }, keys)[0], /not on the form/);
  assert.match(viewProblems("x", { sort: { key: "nope", dir: "ASC" } }, keys)[0], /sorts by/);
  assert.deepEqual(viewProblems("x", { sort: { key: SORT_SENT_ON, dir: "ASC" } }, keys), []);
});

test("personal views are their owner's; a shared view is seen by all and changed only by who may change the project", () => {
  const mine = { ownerId: "u1", shared: false }, shared = { ownerId: "u1", shared: true };
  assert.equal(canSeeView(mine, "u2"), false);
  assert.equal(canSeeView(shared, "u2"), true);
  assert.equal(canChangeView(mine, "u1", false), true);
  assert.equal(canChangeView(mine, "u2", true), false, "even a manager does not change someone's personal view");
  assert.equal(canChangeView(shared, "u1", false), false, "an owner who may no longer change the project cannot change a shared view");
  assert.equal(canChangeView(shared, "u2", true), true);
});

test("search and sort: words must all appear in what is shown; numbers sort as numbers; a missing answer sorts last, never as 0", () => {
  const ids = (cfg) => applyFormView(rows, cfg, shown).map((r) => r.id).join("");
  assert.equal(ids({ search: "mardan" }), "ac");
  assert.equal(ids({ search: "mardan amina" }), "a");
  assert.equal(ids({ sort: { key: "kids", dir: "ASC" } }), "badc", "3, 12, 100 as numbers; the record with no answer last");
  assert.equal(ids({ sort: { key: "kids", dir: "DESC" } }), "dabc", "still last when descending");
  assert.equal(ids({ sort: { key: SORT_SENT_ON, dir: "DESC" } }), "dcab");
  assert.equal(ids({ search: "swat", columns: ["name"] }), "", "a word in a question the view does not show does not match");
});
