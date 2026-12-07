import { isPlainDate, type PlainDate } from "../workplan/plain-date.js";

/** One line in the project's learning log: what happened, what was learned, what changes. */
export interface LearningEntry { id: string; projectId: string; on: PlainDate; happened: string; learned: string; change: string; evaluationId: string | null; adaptationId: string | null; reportId: string | null; byId: string }
export interface LearningInput { on: string; happened: string; learned: string; change?: string; evaluationId?: string | null; adaptationId?: string | null; reportId?: string | null }
export type LearningCheck = { ok: true; value: Omit<LearningEntry, "id" | "projectId" | "byId"> } | { ok: false; message: string };

const clean = (s: string | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
export function checkLearning(i: LearningInput, today: PlainDate): LearningCheck {
  if (!isPlainDate(i.on)) return { ok: false, message: "Give the day this happened." };
  if (i.on > today) return { ok: false, message: "The day cannot be in the future." };
  const happened = clean(i.happened), learned = clean(i.learned), change = clean(i.change);
  if (happened.length < 5) return { ok: false, message: "Say what happened." };
  if (learned.length < 5) return { ok: false, message: "Say what was learned." };
  for (const [v, n] of [[happened, "What happened"], [learned, "What was learned"], [change, "What changes"]] as const) if (v.length > 1000) return { ok: false, message: `${n} is over 1000 characters.` };
  return { ok: true, value: { on: i.on, happened, learned, change, evaluationId: i.evaluationId ?? null, adaptationId: i.adaptationId ?? null, reportId: i.reportId ?? null } };
}
/** Entries that learned something but changed nothing: the log's honest gap, shown to the team, never hidden. */
export const learnedWithoutChange = (entries: ReadonlyArray<LearningEntry>) => entries.filter((e) => e.change === "");
