"use client";
import { useI18n } from "@/features/i18n/presentation/I18nProvider";
import { dayLabel, shareLabel } from "../domain/format";

/**
 * The words and number shapes of the MEAL screens in the person's language. `label` looks a server-written name up by its key and keeps the server's
 * own wording when the catalogue has none, so a name added on the server shows up before it is translated.
 */
export function useMealText() {
  const { t, tp, locale } = useI18n();
  const label = (key: string, fallback: string) => { const v = t(key); return v === key ? fallback : v; };
  return { t, tp, locale, label, day: (d: string | null) => (d ? dayLabel(d, locale) : t("meal.common.notSet")), pct: (v: number) => shareLabel(v) };
}
