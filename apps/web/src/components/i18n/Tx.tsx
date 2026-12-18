"use client";

import { useI18n } from "@/features/i18n/presentation/I18nProvider";

/**
 * A piece of screen text in the person's language. The English sentence is its own key: `<Tx s="Showing {shown} of {total}" v={{ shown, total }} />`.
 * A language with no translation for it shows the English sentence, so a gap never breaks a screen. The words live in `features/i18n/ui-strings/`.
 */
export function Tx({ s, v }: { s: string; v?: Readonly<Record<string, string | number | null | undefined>> }) {
  const { t } = useI18n();
  const params = v ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x ?? ""])) : undefined;
  return <>{t(s, params)}</>;
}
