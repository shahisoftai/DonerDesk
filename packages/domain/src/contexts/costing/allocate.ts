/** Shares an expense across the indicators an activity serves. Amounts are whole minor units and always add back to the expense. */
export interface Share { indicatorId: string; weight?: number }
export type AllocResult = { ok: true; value: Array<{ indicatorId: string; amountMinor: number }> } | { ok: false; reason: string };

export function allocateExpense(amountMinor: number, shares: ReadonlyArray<Share>): AllocResult {
  if (!Number.isInteger(amountMinor) || amountMinor < 0) return { ok: false, reason: "The amount must be a whole number of minor units, zero or more." };
  if (shares.length === 0) return { ok: false, reason: "This activity serves no indicator, so its cost cannot be shared out." };
  const ids = new Set(shares.map((s) => s.indicatorId));
  if (ids.size !== shares.length) return { ok: false, reason: "An indicator is listed twice." };
  const anyWeight = shares.some((s) => s.weight !== undefined);
  if (anyWeight && shares.some((s) => s.weight === undefined)) return { ok: false, reason: "Give every indicator a weight, or none (then the cost is shared equally)." };
  const weights = shares.map((s) => s.weight ?? 1);
  if (weights.some((w) => !(w > 0) || !Number.isFinite(w))) return { ok: false, reason: "Every weight must be above 0." };
  const total = weights.reduce((a, b) => a + b, 0);
  const raw = weights.map((w) => (amountMinor * w) / total);
  const floor = raw.map(Math.floor);
  let left = amountMinor - floor.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => ({ i, frac: r - Math.floor(r) })).sort((a, b) => b.frac - a.frac || a.i - b.i);
  for (const o of order) { if (left <= 0) break; floor[o.i]!++; left--; }
  return { ok: true, value: shares.map((s, i) => ({ indicatorId: s.indicatorId, amountMinor: floor[i]! })) };
}
