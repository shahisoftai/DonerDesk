/**
 * The verified-nonprofit welcome price lasts one year from the subscription's start; after that the standard price applies.
 * The organisation is told 30 days ahead, and the subscription is moved to the standard product just before its first renewal on
 * or after the anniversary, so that renewal (and every one after it) is charged at the standard price. Pure: the time is passed in.
 */
export const NONPROFIT_NOTICE_DAYS = 30;
/** The switch is made in the last days before the anniversary renewal, so a run that is a little late still lands before it. */
export const NONPROFIT_SWITCH_WINDOW_DAYS = 3;

export type NonprofitStepUpAction = "NONE" | "NOTICE" | "SWITCH";

const DAY = 86_400_000;

/** One year after the start (same calendar day, UTC). */
export function nonprofitAnniversary(startedAt: Date): Date {
  const d = new Date(startedAt.getTime());
  d.setUTCFullYear(d.getUTCFullYear() + 1);
  return d;
}

export function nonprofitStepUp(input: {
  startedAt: Date;
  now: Date;
  /** The subscription is on a nonprofit welcome product. */
  onNonprofitProduct: boolean;
  /** ACTIVE only: a cancelled, paused, past-due or scheduled-to-cancel subscription is left alone. */
  status: string;
  cancelAtPeriodEnd: boolean;
  noticeSent: boolean;
}): { action: NonprofitStepUpAction; effectiveOn: Date } {
  const effectiveOn = nonprofitAnniversary(input.startedAt);
  const none = { action: "NONE" as const, effectiveOn };
  if (!input.onNonprofitProduct || input.status !== "ACTIVE" || input.cancelAtPeriodEnd) return none;
  const left = effectiveOn.getTime() - input.now.getTime();
  // The switch needs the notice to have gone out first, so nobody is charged more without having been told.
  if (left <= NONPROFIT_SWITCH_WINDOW_DAYS * DAY && input.noticeSent) return { action: "SWITCH", effectiveOn };
  if (left <= NONPROFIT_NOTICE_DAYS * DAY && !input.noticeSent) return { action: "NOTICE", effectiveOn };
  return none;
}

export function nonprofitNoticeText(input: { plan: string; interval: "MONTH" | "YEAR"; effectiveOn: Date; fromMinor: number; toMinor: number; currency: string }): { title: string; message: string } {
  const money = (minor: number) => `${(minor / 100).toLocaleString("en-US", { minimumFractionDigits: minor % 100 === 0 ? 0 : 2, maximumFractionDigits: 2 })} ${input.currency}`;
  const per = input.interval === "YEAR" ? "year" : "month";
  const day = input.effectiveOn.toISOString().slice(0, 10);
  return {
    title: "Your nonprofit welcome price ends soon",
    message: `Your first year at the nonprofit welcome price ends on ${day}. From the renewal on or after that date, your ${input.plan} plan is ${money(input.toMinor)} per ${per} instead of ${money(input.fromMinor)}. Nothing else changes, and you can cancel or change plan any time in Settings → Plan & billing before then.`,
  };
}
