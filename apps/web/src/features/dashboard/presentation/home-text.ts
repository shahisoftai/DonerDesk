import type { Translator } from "@/features/i18n/domain/translate";
import type { NeedsYouItem } from "../domain/home-derive";

/** What the Home page says, in the person's language. The domain keeps its English sentences (tests and the API read them); the screen words come from here. */
export const needTitle = (tr: Translator, item: Pick<NeedsYouItem, "key">): string => {
  const text = tr.t(`home.need.${item.key}.title`);
  return text.charAt(0).toLocaleUpperCase(tr.locale) + text.slice(1);
};
export const needDetail = (tr: Translator, item: Pick<NeedsYouItem, "key">): string => tr.t(`home.need.${item.key}.detail`);

/** The headline under the greeting: the single most useful sentence. */
export function headlineText(tr: Translator, needs: ReadonlyArray<NeedsYouItem>): string {
  if (needs.length === 0) return tr.t("home.headline.none");
  const top = needs[0]!;
  const title = needTitle(tr, top);
  const total = needs.reduce((n, x) => n + x.count, 0);
  return needs.length === 1 ? tr.t("home.headline.one", { count: top.count, title }) : tr.t("home.headline.many", { total, count: top.count, title });
}

/** "3 days overdue", "Due today", "5 days". */
export function dueText(tr: Translator, days: number): string {
  return days < 0 ? tr.tp("home.due.overdue", -days) : days === 0 ? tr.t("home.due.today") : tr.tp("home.due.in", days);
}

/** A date in the person's language; Arabic and Urdu keep Latin digits, like the rest of the app. */
export function dateText(tr: Translator, iso: string): string {
  const tag = tr.locale === "ar" || tr.locale === "ur" ? `${tr.locale}-u-nu-latn` : tr.locale;
  return new Date(iso).toLocaleDateString(tag);
}
