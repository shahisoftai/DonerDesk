"use client";

import { useState } from "react";

import { overallProgress, sectionHue, type FillSection, type SectionProgress } from "../../domain/filler-state";
import { bandStyle, dotStyle, edgeStyle } from "./section-style";

/**
 * The contents of a long form: each section with its colour, its step, how much of it is answered and how many problems it holds, and the
 * form's overall progress. A section with problems says so in words, not only in colour. On a phone it is a bar that stays at the top while
 * the questions scroll, and a pull-down for the list.
 */
export function SectionNav({ sections, progress, current, onPick, t }: {
  sections: ReadonlyArray<FillSection>;
  progress: ReadonlyArray<SectionProgress>;
  current: number;
  onPick(index: number): void;
  t(key: string, params?: Record<string, string | number>): string;
}) {
  const [open, setOpen] = useState(false);
  const now = sections[current];
  const nowP = progress[current];
  const all = overallProgress(progress);
  const label = (p: SectionProgress | undefined) => !p ? "" : p.problems > 0 ? t("assess.section.problems", { count: p.problems }) : p.asked > 0 && p.answered === p.asked ? t("assess.section.done") : t("assess.section.progress", { done: p.answered, total: p.asked });
  const hue = (i: number) => sectionHue(sections[i]?.title ?? "", i);
  const percent = all.total === 0 ? 0 : Math.round((all.done / all.total) * 100);
  return (
    <nav aria-label={t("assess.section.contents")} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900 lg:max-h-[70vh] lg:overflow-y-auto">
      {/* On a phone the contents is a pull-down showing the section you are in, so the questions stay on screen. */}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} style={bandStyle(hue(current))}
        className="flex min-h-[48px] w-full items-center justify-between gap-2 px-3 py-1 text-start text-sm font-semibold lg:hidden">
        <span className="min-w-0 break-words">{now?.title}</span>
        <span className="shrink-0 text-xs font-medium">{t("assess.step", { n: current + 1, total: sections.length })} · {label(nowP)} {open ? "▲" : "▼"}</span>
      </button>
      <div className="px-3 py-2">
        <div className="mb-1 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
          <span>{t("assess.progress.overall", { done: all.done, total: all.total })}</span><span aria-hidden="true">{percent}%</span>
        </div>
        <div role="progressbar" aria-label={t("assess.progress.overall", { done: all.done, total: all.total })} aria-valuemin={0} aria-valuemax={all.total} aria-valuenow={all.done} className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div className="h-full rounded-full bg-brand-700 transition-all dark:bg-brand-400" style={{ width: `${percent}%` }} />
        </div>
      </div>
      <ol className={`max-h-[50vh] space-y-1 overflow-y-auto px-2 pb-2 ${open ? "block" : "hidden"} lg:block lg:max-h-none lg:overflow-visible`}>
        {sections.map((s, i) => {
          const p = progress[i]!;
          const done = p.asked > 0 && p.answered === p.asked;
          return (
            <li key={s.key}>
              <button type="button" aria-current={i === current ? "step" : undefined} onClick={() => { onPick(i); setOpen(false); }} style={edgeStyle(hue(i))}
                className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg border-s-[6px] px-2 py-1 text-start text-sm ${i === current ? "bg-slate-100 font-semibold dark:bg-slate-800" : "hover:bg-slate-50 dark:hover:bg-slate-800"}`}>
                <span className="flex min-w-0 items-center gap-2">
                  <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={dotStyle(hue(i))} />
                  <span className="min-w-0 break-words">{s.title}</span>
                </span>
                <span className="shrink-0 text-xs text-slate-500">
                  <span className="me-1 text-slate-400">{i + 1}/{sections.length}</span>
                  {p.problems > 0 ? <span className="font-semibold text-danger-600">{t("assess.section.problems", { count: p.problems })}</span> : done ? <span className="text-emerald-700 dark:text-emerald-300">✓ {t("assess.section.done")}</span> : t("assess.section.progress", { done: p.answered, total: p.asked })}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
