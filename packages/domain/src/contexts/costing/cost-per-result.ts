import { costPerResult } from "../finance/finance-views.js";

export interface CostInput {
  /** Approved spending shared to this indicator, per currency, in minor units. */
  spentByCurrency: Readonly<Record<string, number>>;
  /** The recorded result. Null = nothing recorded. */
  result: number | null;
  /** Counts and amounts add up; rates, averages and scores do not. */
  additive: boolean;
}
export interface CostLine { currency: string; /** Minor units per one result. */ perResultMinor: number }
export type CostOutcome = { ok: true; lines: CostLine[] } | { ok: false; reason: string };

/** One line per currency (currencies are never mixed), each worked out by the finance rule `costPerResult`. */
export function costPerResultByCurrency(i: CostInput): CostOutcome {
  const entries = Object.entries(i.spentByCurrency).filter(([, minor]) => minor > 0).sort(([a], [b]) => a.localeCompare(b));
  const lines: CostLine[] = [];
  let reason = "No approved spending is shared to this indicator.";
  for (const [currency, minor] of entries) {
    const r = costPerResult({ spent: { currency, minor }, achievement: i.result, additive: i.additive });
    if (r.computed) lines.push({ currency, perResultMinor: r.perUnitMinor }); else { reason = r.reason; break; }
  }
  return lines.length > 0 && lines.length === entries.length ? { ok: true, lines } : { ok: false, reason };
}
