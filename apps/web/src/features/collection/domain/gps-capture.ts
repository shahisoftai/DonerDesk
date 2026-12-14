/**
 * Taking a position with a limit on how exact it must be (Phase 73.3). Pure: the filler feeds it the phone's readings and the clock and
 * draws what it says. Accuracy is kept as the phone reported it, never rounded up.
 */
export interface Fix { lat: number; lon: number; accuracyM: number }

export type Capture =
  | { status: "idle" }
  | { status: "watching"; best: Fix | null; startedAt: number }
  | { status: "done"; fix: Fix }
  | { status: "timeout"; best: Fix | null };

export type CaptureEvent = { type: "START"; at: number } | { type: "FIX"; fix: Fix; at: number } | { type: "TICK"; at: number } | { type: "STOP" };

export interface CaptureLimits { maxAccuracyM: number | undefined; budgetMs: number }
export const DEFAULT_BUDGET_MS = 45_000;

export function nextCapture(state: Capture, event: CaptureEvent, limits: CaptureLimits): Capture {
  if (event.type === "STOP") return state.status === "watching" ? { status: "idle" } : state;
  if (event.type === "START") return { status: "watching", best: null, startedAt: event.at };
  if (state.status !== "watching") return state;
  if (event.type === "FIX") {
    const best = state.best && state.best.accuracyM <= event.fix.accuracyM ? state.best : event.fix;
    return limits.maxAccuracyM === undefined || best.accuracyM <= limits.maxAccuracyM ? { status: "done", fix: best } : { ...state, best };
  }
  return event.at - state.startedAt >= limits.budgetMs ? { status: "timeout", best: state.best } : state;
}

/** What the person may do when the time ran out: the best reading so far is offered only when the question allows a weaker fix. */
export function bestFixOffer(state: Capture, allowWeaker: boolean): Fix | null {
  if (!allowWeaker) return null;
  if (state.status === "timeout" || state.status === "watching") return state.best;
  return null;
}

/** "38 m" with the limit beside it, so the person sees how far from good enough the phone is. */
export const metresSentence = (fix: Fix | null, max: number | undefined): string => (fix ? `${Math.round(fix.accuracyM)} m${max !== undefined ? ` (needs ${max} m or better)` : ""}` : "");
