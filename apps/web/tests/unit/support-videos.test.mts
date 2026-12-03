import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { SUPPORT_VIDEOS, VIDEO_GROUPS, posterUrl } from "../../src/features/support-videos/domain/videos.ts";

test("every video has a unique id and file, a known group, a summary and a picture", () => {
  assert.equal(new Set(SUPPORT_VIDEOS.map((v) => v.id)).size, SUPPORT_VIDEOS.length);
  assert.equal(new Set(SUPPORT_VIDEOS.map((v) => v.file)).size, SUPPORT_VIDEOS.length);
  for (const v of SUPPORT_VIDEOS) {
    assert.ok(v.group in VIDEO_GROUPS, v.id);
    assert.ok(v.summary.length > 20 && v.seconds > 0, v.id);
    assert.ok(existsSync(new URL(`../../public${posterUrl(v)}`, import.meta.url)), `${v.id} picture`);
  }
});
