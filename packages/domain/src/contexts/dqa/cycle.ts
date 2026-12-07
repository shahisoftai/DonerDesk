import type { DqaObservation, DqaSettings } from "./checks.js";
import type { DqaAction } from "./score.js";

export const DQA_STATUSES = ["PLANNED", "FIELDWORK", "SCORED", "CLOSED"] as const;
export type DqaStatus = (typeof DQA_STATUSES)[number];
/** A cycle: sample, check, score, act, then check again in the next cycle. */
export interface DqaCycle { id: string; projectId: string; title: string; status: DqaStatus; seed: number; settings: DqaSettings; observations: DqaObservation[]; actions: DqaAction[]; previousCycleId: string | null }

const NEXT: Record<DqaStatus, DqaStatus | null> = { PLANNED: "FIELDWORK", FIELDWORK: "SCORED", SCORED: "CLOSED", CLOSED: null };
export function advance(c: DqaCycle): { ok: true; value: DqaCycle } | { ok: false; reason: string } {
  const to = NEXT[c.status];
  if (!to) return { ok: false, reason: "This assessment is closed." };
  if (to === "FIELDWORK" && c.observations.length === 0) return { ok: false, reason: "Choose what to assess first." };
  if (to === "SCORED" && !c.observations.some((o) => o.recounted !== null || o.hasSourceDocument !== null || o.impossibleValue !== null || (o.reportedOn !== null && o.dueOn !== null))) return { ok: false, reason: "Record at least one check before scoring." };
  if (to === "CLOSED" && c.actions.some((a) => !a.done && a.ownerId === null)) return { ok: false, reason: "Give every open action an owner before closing." };
  return { ok: true, value: { ...c, status: to } };
}

/** Change since the previous cycle for sites in both. A site not in the earlier cycle is "new", never a change from 0. */
export function sinceLast(now: ReadonlyArray<{ siteKey: string; score: number | null }>, before: ReadonlyArray<{ siteKey: string; score: number | null }>) {
  const prev = new Map(before.map((s) => [s.siteKey, s.score]));
  return now.map((s) => { const p = prev.get(s.siteKey); return { siteKey: s.siteKey, score: s.score, change: s.score !== null && p !== undefined && p !== null ? s.score - p : null, isNew: !prev.has(s.siteKey) }; });
}
