/** Dates and shares as the MEAL screens show them. Pure. Digits stay Latin in every language (the same rule as the rest of the app). */
export const dayLabel = (d: string, locale: string): string => {
  const tag = `${locale}-u-nu-latn`;
  try { return new Date(`${d}T00:00:00Z`).toLocaleDateString(tag, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }); }
  catch { return d; }
};
export const shareLabel = (v: number): string => `${Math.round(v * 100)} %`;
