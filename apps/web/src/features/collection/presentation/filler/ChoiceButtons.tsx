"use client";

/**
 * A short list of answers (Yes / No / N/A) as large buttons: one tap instead of opening a list and choosing. Tapping the chosen one again
 * clears it, because an optional question may be left unanswered. Each button is at least 44 px high.
 */
export function ChoiceButtons({ id, name, options, value, onChange, disabled }: {
  id?: string | undefined;
  /** What the group is called for a screen reader (the question, and for a table cell the row too). */
  name: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  value: string;
  onChange(next: string): void;
  disabled?: boolean | undefined;
}) {
  return (
    <div id={id} role="radiogroup" aria-label={name} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value} type="button" role="radio" aria-checked={on} disabled={disabled}
            onClick={() => onChange(on ? "" : o.value)}
            className={`min-h-[44px] min-w-[72px] flex-1 rounded-xl border px-3 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-brand-500/40 disabled:opacity-60 ${on ? "border-brand-700 bg-brand-700 text-white dark:border-brand-400 dark:bg-brand-400 dark:text-slate-900" : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-white/15 dark:bg-slate-900/60 dark:text-slate-100 dark:hover:bg-slate-800"}`}
          >
            {on && <span aria-hidden="true">✓ </span>}{o.label}
          </button>
        );
      })}
    </div>
  );
}
