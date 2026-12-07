import type { BlockInstance } from "./canvas.js";
import type { FilterChoices } from "./cross-filter.js";

/**
 * A block's own filter (Phase 70): the author fixes a period, places, a group, a status, a level or an indicator for ONE block, and that block
 * keeps it whatever the viewer picks in the page's filter bar. Every other block still follows the page. A dimension left out is not pinned, so
 * the page's value (or none) still applies to it. Pure: the resolver applies it, the editor sets it, the block shows it in words.
 */
export interface BlockPin { periodId?: string | undefined; placeKeys?: string[] | undefined; group?: string | undefined; status?: string | undefined; level?: string | undefined; indicator?: string | undefined }

export const PIN_LIMITS = { places: 20, text: 120 } as const;
const TEXT_FIELDS = ["periodId", "group", "status", "level", "indicator"] as const;

const clean = (v: unknown): string => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "");

/** The pin as stored: trimmed, empty dimensions dropped, places in order without repeats. Nothing left means no pin. */
export function normalizePin(pin: BlockPin | null | undefined): BlockPin | undefined {
  if (!pin) return undefined;
  const out: BlockPin = {};
  for (const k of TEXT_FIELDS) { const v = clean(pin[k]); if (v) out[k] = v.slice(0, PIN_LIMITS.text); }
  const places = [...new Set((pin.placeKeys ?? []).map(clean).filter(Boolean))].slice(0, PIN_LIMITS.places);
  if (places.length) out.placeKeys = places;
  return Object.keys(out).length ? out : undefined;
}

/** What is wrong with a pin's shape, as sentences. */
export function pinProblems(pin: BlockPin | undefined): string[] {
  if (!pin) return [];
  const out: string[] = [];
  for (const k of TEXT_FIELDS) { const v = pin[k]; if (v !== undefined && (typeof v !== "string" || v.length > PIN_LIMITS.text)) out.push(`A pinned ${k === "periodId" ? "period" : k} is text of at most ${PIN_LIMITS.text} characters.`); }
  if (pin.placeKeys !== undefined && (!Array.isArray(pin.placeKeys) || pin.placeKeys.length > PIN_LIMITS.places || pin.placeKeys.some((p) => typeof p !== "string" || p.length > PIN_LIMITS.text))) out.push(`A block can be pinned to at most ${PIN_LIMITS.places} places.`);
  const known = new Set<string>([...TEXT_FIELDS, "placeKeys"]);
  for (const k of Object.keys(pin)) if (!known.has(k)) out.push(`"${k}" cannot be pinned.`);
  return out;
}

export const isPinned = (block: Pick<BlockInstance, "pin">): boolean => normalizePin(block.pin) !== undefined;

/** A stable text for a pin, so blocks with the same pin can be read together. */
export const pinKey = (pin: BlockPin | undefined): string => {
  const p = normalizePin(pin);
  return p ? JSON.stringify([p.periodId ?? "", p.placeKeys ?? [], p.group ?? "", p.status ?? "", p.level ?? "", p.indicator ?? ""]) : "";
};

/** The options a pinned block is read with: the page's, with each pinned dimension replaced by the block's own. An unpinned block gets the page's, unchanged. */
export interface PinTarget { periodId?: string | undefined; placeKeys?: string[] | undefined; group?: string | undefined; status?: string | undefined; level?: string | undefined; indicator?: string | undefined }
export function applyPin<T extends PinTarget>(options: T, pin: BlockPin | undefined): T {
  const p = normalizePin(pin);
  if (!p) return options;
  return { ...options, ...(p.periodId ? { periodId: p.periodId } : {}), ...(p.placeKeys ? { placeKeys: p.placeKeys } : {}), ...(p.group ? { group: p.group } : {}), ...(p.status ? { status: p.status } : {}), ...(p.level ? { level: p.level } : {}), ...(p.indicator ? { indicator: p.indicator } : {}) };
}

/** The pin in the author's words, for the chip on the block ("Q3 2026", "Kainuk", "Group: women"). A period or place the project does not have is named plainly. */
export function describePin(pin: BlockPin | undefined, choices: Pick<FilterChoices, "periods" | "places"> | undefined): string[] {
  const p = normalizePin(pin);
  if (!p) return [];
  const out: string[] = [];
  if (p.periodId) out.push(choices?.periods.find((x) => x.id === p.periodId)?.label ?? "a period this project does not have");
  if (p.placeKeys) out.push(p.placeKeys.map((k) => choices?.places.find((x) => x.key === k)?.label ?? k).join(", "));
  if (p.level) out.push(`Level: ${p.level}`);
  if (p.indicator) out.push(`Indicator: ${p.indicator}`);
  if (p.group) out.push(`Group: ${p.group}`);
  if (p.status) out.push(`Status: ${p.status}`);
  return out;
}
