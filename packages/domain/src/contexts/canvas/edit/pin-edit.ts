/**
 * Pinning a block to its own filter (Phase 70), for one block or every selected block at once. One call is one undo step; a locked block is left
 * as it is and named; a pin that is wrong in shape is refused, never saved. `null` removes the pin.
 */
import type { BlockInstance, Canvas } from "../canvas.js";
import { normalizePin, pinProblems, type BlockPin } from "../pin.js";
import type { ArrangeResult } from "./arrange.js";

const mapBlocks = (canvas: Canvas, f: (b: BlockInstance) => BlockInstance): Canvas => ({ ...canvas, pages: canvas.pages.map((p) => ({ ...p, blocks: p.blocks.map(f) })) });

export function setBlockPin(canvas: Canvas, ids: readonly string[], pin: BlockPin | null): ArrangeResult {
  const wanted = new Set(ids);
  const all = canvas.pages.flatMap((p) => p.blocks).filter((b) => wanted.has(b.id));
  if (all.length === 0) return { ok: false, reason: "Select a block first." };
  const next = normalizePin(pin);
  const problems = pinProblems(next);
  if (problems.length) return { ok: false, reason: problems[0]! };
  const skipped = all.filter((b) => b.style?.locked).map((b) => b.id);
  const changing = all.filter((b) => !b.style?.locked);
  if (changing.length === 0) return { ok: false, reason: "The selected blocks are locked." };
  if (changing.every((b) => JSON.stringify(normalizePin(b.pin) ?? null) === JSON.stringify(next ?? null))) return { ok: false, reason: "Nothing changed." };
  const ok = new Set(changing.map((b) => b.id));
  return { ok: true, canvas: mapBlocks(canvas, (b) => (ok.has(b.id) ? { ...b, pin: next } : b)), skipped };
}
