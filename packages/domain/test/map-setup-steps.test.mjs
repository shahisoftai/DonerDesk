import test from "node:test";
import assert from "node:assert/strict";
import { mapSetupSteps } from "../dist/index.js";
const ind = (o = {}) => ({ id: "i", code: "C", name: "N", recordByPlace: false, hasFigureByPlace: false, ...o });
test("nothing done: places first", () => {
  const s = mapSetupSteps({ placeCount: 0, indicators: [ind()], unconfirmedLocations: 0 });
  assert.deepEqual(s.map((x) => [x.code, x.done, x.current]), [["NO_PLACES", false, true], ["NO_INDICATOR_BY_PLACE", false, false], ["NO_VALUES_YET", false, false]]);
});
test("places done: the next step is choosing indicators", () => {
  const s = mapSetupSteps({ placeCount: 3, indicators: [ind()], unconfirmedLocations: 0 });
  assert.equal(s[0].done, true); assert.equal(s[1].current, true);
});
test("indicators chosen, no figures: the next step is entering them", () => {
  const s = mapSetupSteps({ placeCount: 3, indicators: [ind({ recordByPlace: true })], unconfirmedLocations: 0 });
  assert.deepEqual(s.map((x) => x.done), [true, true, false]); assert.equal(s[2].current, true);
});
test("all done: no step is current", () => {
  const s = mapSetupSteps({ placeCount: 3, indicators: [ind({ recordByPlace: true, hasFigureByPlace: true })], unconfirmedLocations: 0 });
  assert.ok(s.every((x) => x.done && !x.current));
});
