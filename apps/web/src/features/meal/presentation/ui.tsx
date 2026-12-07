import type { ReactNode } from "react";

/** Small pieces every MEAL screen shares, so a state looks the same everywhere. A state is a word as well as a colour. */
const TONE: Record<string, string> = {
  good: "bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-200",
  warn: "bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-200",
  bad: "bg-danger-50 text-danger-700 dark:bg-danger-500/15 dark:text-danger-200",
  info: "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200",
  neutral: "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200",
};
export function Pill({ tone = "neutral", children }: { tone?: keyof typeof TONE; children: ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${TONE[tone]}`}>{children}</span>;
}
export function ErrorLine({ message }: { message: string | null }) {
  return message ? <p role="alert" className="rounded-md bg-danger-50 px-3 py-2 text-sm text-danger-700 dark:bg-danger-500/15 dark:text-danger-200">{message}</p> : null;
}
export function Note({ children }: { children: ReactNode }) {
  return <p className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-700 dark:bg-white/5 dark:text-slate-200">{children}</p>;
}
