import { asNumber } from "./answer-values.js";

/** How a position was obtained. A typed pair or a best-so-far fix is kept as such, never passed off as a good device fix. */
export type GpsSource = "DEVICE" | "TYPED" | "BEST_SO_FAR";
export const GPS_SOURCES: readonly GpsSource[] = ["DEVICE", "TYPED", "BEST_SO_FAR"];

export interface GpsAnswer { lat: number; lon: number; accuracyM?: number; source?: GpsSource }

export type GpsVerdict =
  | { ok: true; value: GpsAnswer }
  | { ok: false; reason: "SHAPE" | "TOO_INEXACT" | "NEEDS_DEVICE_FIX"; accuracyM?: number };

export interface GpsLimits { maxAccuracyM?: number | undefined; allowTyped?: boolean | undefined }

/**
 * Reads a position answer against a question's accuracy limit. Accuracy is kept as read (never rounded up). With no limit the answer is
 * accepted as it always was. With a limit, a fix less exact than the limit is refused; a pair with no accuracy (typed) or a best-so-far
 * fix is accepted only when the question allows it, and is stored as such.
 */
export function checkGps(raw: unknown, limits: GpsLimits): GpsVerdict {
  const g = (raw ?? {}) as { lat?: unknown; lon?: unknown; accuracyM?: unknown; source?: unknown };
  const lat = asNumber(g.lat);
  const lon = asNumber(g.lon);
  if (lat === null || lon === null || lat < -90 || lat > 90 || lon < -180 || lon > 180) return { ok: false, reason: "SHAPE" };
  const acc = g.accuracyM === undefined || g.accuracyM === null || g.accuracyM === "" ? null : asNumber(g.accuracyM);
  if (g.accuracyM !== undefined && g.accuracyM !== null && g.accuracyM !== "" && (acc === null || acc < 0)) return { ok: false, reason: "SHAPE" };
  const claimed = typeof g.source === "string" && (GPS_SOURCES as readonly string[]).includes(g.source) ? (g.source as GpsSource) : undefined;
  const value: GpsAnswer = { lat, lon, ...(acc !== null ? { accuracyM: acc } : {}) };
  const max = limits.maxAccuracyM;
  if (max === undefined) return { ok: true, value: { ...value, ...(claimed && claimed !== "DEVICE" ? { source: claimed } : {}) } };
  if (acc === null) return limits.allowTyped ? { ok: true, value: { ...value, source: "TYPED" } } : { ok: false, reason: "NEEDS_DEVICE_FIX" };
  if (acc <= max) return { ok: true, value: { ...value, source: "DEVICE" } };
  return limits.allowTyped && claimed === "BEST_SO_FAR" ? { ok: true, value: { ...value, source: "BEST_SO_FAR" } } : { ok: false, reason: "TOO_INEXACT", accuracyM: acc };
}

/** The sentence shown for a refused position. */
export function gpsSentence(label: string, verdict: Extract<GpsVerdict, { ok: false }>, maxAccuracyM?: number): string {
  if (verdict.reason === "TOO_INEXACT") return `${label}: the location is accurate to ${verdict.accuracyM} m; this question needs ${maxAccuracyM} m or better.`;
  if (verdict.reason === "NEEDS_DEVICE_FIX") return `${label}: take the position with the phone's location; this question needs it accurate to ${maxAccuracyM} m or better.`;
  return `${label} must be a latitude (−90 to 90) and a longitude (−180 to 180).`;
}

/** Whether a stored position should be listed in a visit's quality flags (a position that is not a good device fix). */
export const isWeakFix = (a: unknown): boolean => {
  const s = (a as { source?: unknown } | null)?.source;
  return s === "TYPED" || s === "BEST_SO_FAR";
};
