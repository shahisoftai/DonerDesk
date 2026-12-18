import test from "node:test";
import assert from "node:assert/strict";
import { buildDomDictionary, translateText } from "../../src/features/i18n/domain/dom-translate.ts";

const dict = buildDomDictionary(
  { "{a} in {b}": "{a} IN {b}", "{n} days left": "{n} D", "Not started": "NS", "{a} of target": "{a} OT" } as never,
  {} as never,
);

test("a catalogue sentence is translated, with its numbers", () => {
  assert.equal(translateText(dict, "Not started"), "NS");
  assert.equal(translateText(dict, "  43 days left "), "43 D");
  assert.equal(translateText(dict, "60% of target"), "60% OT");
});

test("a person's own words are never matched by a loose template", () => {
  assert.equal(translateText(dict, "Hygiene sessions held in 10 villages"), null);
  assert.equal(translateText(dict, "Held a hygiene session in Lodwar on 18 September 2026"), null);
  assert.equal(translateText(dict, "IND1 Boreholes working at the end of each month: 60% of target"), null);
});
