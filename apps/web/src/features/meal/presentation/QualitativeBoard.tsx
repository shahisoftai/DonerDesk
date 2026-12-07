"use client";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Section } from "@/components/layout/Page";
import { EmptyState } from "@/components/feedback/PageState";
import type { CodeRow, Coding, SourceSummary, Suggestion, Theme } from "../domain/types";
import { codebookText, parseCodebookText, piecesOf } from "../domain/codebook-text";
import { ErrorLine, Note, Pill } from "./ui";
import { useMeal } from "./use-meal";
import { useMealText } from "./use-meal-text";

const KINDS = ["INTERVIEW", "FOCUS_GROUP", "OPEN_ENDED", "DOCUMENT", "OTHER"] as const;

function Codebook({ projectId, codes, updatedAt, canEdit }: { projectId: string; codes: CodeRow[]; updatedAt: string | null; canEdit: boolean }) {
  const { run, working, error } = useMeal(projectId);
  const { t } = useMealText();
  const [text, setText] = useState(codebookText(codes));
  const parsed = parseCodebookText(text);
  return (
    <Section title={t("meal.ql.codes.title")} description={t("meal.ql.codes.desc")}>
      <Textarea rows={Math.max(5, parsed.length + 1)} value={text} onChange={(e) => setText(e.target.value)} disabled={!canEdit} aria-label={t("meal.ql.codes.title")} placeholder={t("meal.ql.codes.placeholder")} />
      {canEdit && <div className="mt-2 flex items-center gap-3"><Button size="sm" pending={working} onClick={() => run("qual.codebook.save", { codes: parsed, ...(updatedAt ? { expectedUpdatedAt: updatedAt } : {}) })}>{t("meal.ql.codes.save", { count: parsed.length })}</Button></div>}
      <div className="mt-2"><ErrorLine message={error} /></div>
    </Section>
  );
}

function AddSource({ projectId }: { projectId: string }) {
  const { run, working, error } = useMeal(projectId);
  const { t } = useMealText();
  const [f, setF] = useState({ title: "", kind: "INTERVIEW", text: "", consent: false });
  const add = async () => { if (await run("qual.source.add", f)) setF({ title: "", kind: "INTERVIEW", text: "", consent: false }); };
  return (
    <Section title={t("meal.ql.add.title")} description={t("meal.ql.add.desc")}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t("meal.common.name")}><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
        <Field label={t("meal.ql.add.kind")}><Select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>{KINDS.map((k) => <option key={k} value={k}>{t(`meal.ql.kind.${k}`)}</option>)}</Select></Field>
        <div className="sm:col-span-2"><Field label={t("meal.ql.add.text")}><Textarea rows={6} value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} /></Field></div>
      </div>
      <label className="mt-2 flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} /> {t("meal.ql.add.consent")}</label>
      <div className="mt-3"><Button variant="secondary" pending={working} disabled={!f.title.trim() || !f.text.trim() || !f.consent} onClick={add}>{t("meal.common.add")}</Button></div>
      <div className="mt-2"><ErrorLine message={error} /></div>
    </Section>
  );
}

export interface OpenSource { id: string; title: string; text: string; codings: Coding[]; suggestions: Suggestion[]; dismissedCount: number }

interface AiOutcome { available: boolean; reason?: string; suggestions?: Suggestion[]; dropped?: { unknownCode: number; notInText: number; tooLong: number; repeated: number }; leftOut?: number; truncated?: boolean }
const sameSuggestion = (a: Suggestion, b: Suggestion) => a.codeId === b.codeId && a.excerpt.start === b.excerpt.start && a.excerpt.end === b.excerpt.end;

function Reader({ projectId, src, codes, canEdit, aiAvailable }: { projectId: string; src: OpenSource; codes: CodeRow[]; canEdit: boolean; aiAvailable: boolean }) {
  const { run, working, error } = useMeal(projectId);
  const { t } = useMealText();
  // Suggestions written by the AI are kept here, not saved: a person accepts or dismisses each one, as with the keyword ones.
  const [ai, setAi] = useState<AiOutcome | null>(null);
  const [asking, setAsking] = useState(false);
  const askAi = async () => { setAsking(true); const r = await run<AiOutcome>("qual.ai", undefined, { sourceId: src.id }); setAsking(false); if (r) setAi(r); };
  const accept = async (s: Suggestion) => { if (await run("qual.code", { codeId: s.codeId, start: s.excerpt.start, end: s.excerpt.end, fromSuggestion: true }, { sourceId: src.id })) setAi((o) => (o ? { ...o, suggestions: o.suggestions?.filter((x) => !sameSuggestion(x, s)) } : o)); };
  const dismiss = async (s: Suggestion) => { if (await run("qual.dismiss", { codeId: s.codeId, start: s.excerpt.start, end: s.excerpt.end }, { sourceId: src.id })) setAi((o) => (o ? { ...o, suggestions: o.suggestions?.filter((x) => !sameSuggestion(x, s)) } : o)); };
  const box = useRef<HTMLDivElement>(null);
  const [range, setRange] = useState<{ start: number; end: number } | null>(null), [codeId, setCodeId] = useState(codes[0]?.id ?? "");
  const nameOf = (id: string) => codes.find((c) => c.id === id)?.name ?? id;
  const pieces = piecesOf(src.text, src.codings);
  const grab = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !box.current || !sel.anchorNode || !box.current.contains(sel.anchorNode) || !box.current.contains(sel.focusNode)) { setRange(null); return; }
    const pos = (node: Node, offset: number) => { const el = (node.nodeType === 3 ? node.parentElement : (node as Element))?.closest("[data-start]") as HTMLElement | null; return el ? Number(el.dataset.start) + offset : null; };
    const a = pos(sel.anchorNode, sel.anchorOffset), b = pos(sel.focusNode!, sel.focusOffset);
    if (a === null || b === null) { setRange(null); return; }
    setRange({ start: Math.min(a, b), end: Math.max(a, b) });
  };
  const apply = async () => { if (range && (await run("qual.code", { codeId, ...range }, { sourceId: src.id }))) { setRange(null); window.getSelection()?.removeAllRanges(); } };
  return (
    <Section title={src.title} description={canEdit ? t("meal.ql.read.descEdit") : t("meal.ql.read.descView")}>
      <div ref={box} onMouseUp={grab} onKeyUp={grab} className="max-h-96 overflow-auto whitespace-pre-wrap rounded-md border border-slate-200 p-3 text-sm leading-relaxed dark:border-white/10" tabIndex={0} aria-label={t("meal.ql.read.aria")}>
        {pieces.map((p) => <span key={p.start} data-start={p.start} className={p.codeIds.length ? "rounded-sm bg-warning-100 underline decoration-warning-600 decoration-dotted underline-offset-2 dark:bg-warning-500/20" : ""} title={p.codeIds.map(nameOf).join(", ") || undefined}>{p.text}</span>)}
      </div>
      {canEdit && (
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <Field label={t("meal.ql.read.codeAs")}><Select value={codeId} onChange={(e) => setCodeId(e.target.value)}>{codes.map((c) => <option key={c.id} value={c.id}>{c.parentId ? "– " : ""}{c.name}</option>)}</Select></Field>
          <Button size="sm" pending={working} disabled={!range || !codeId} onClick={apply}>{range ? t("meal.ql.read.apply") : t("meal.ql.read.selectFirst")}</Button>
        </div>
      )}
      {src.suggestions.length > 0 && canEdit && (
        <div className="mt-4"><h3 className="text-sm font-semibold">{t("meal.ql.sug.title", { count: src.suggestions.length })}</h3><p className="text-xs text-slate-500">{t("meal.ql.sug.how")}</p>
          <ul className="mt-2 divide-y divide-slate-100 dark:divide-white/10">{src.suggestions.map((s) => (
            <li key={`${s.codeId}-${s.excerpt.start}`} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
              <div className="min-w-0 flex-1"><p>“{s.excerpt.quote}”</p><p className="text-xs text-slate-500">{nameOf(s.codeId)} · {s.reason}</p></div>
              <span className="flex items-center gap-1">
                <Button size="sm" variant="secondary" onClick={() => run("qual.code", { codeId: s.codeId, start: s.excerpt.start, end: s.excerpt.end, fromSuggestion: true }, { sourceId: src.id })}>{t("meal.ql.sug.accept")}</Button>
                <Button size="sm" variant="ghost" aria-label={t("meal.ql.sug.notAria", { code: nameOf(s.codeId) })} onClick={() => run("qual.dismiss", { codeId: s.codeId, start: s.excerpt.start, end: s.excerpt.end }, { sourceId: src.id })}>{t("meal.ql.sug.not")}</Button>
              </span>
            </li>))}</ul></div>
      )}
      {canEdit && (
        <div className="mt-4">
          {aiAvailable
            ? <div className="flex flex-wrap items-center gap-3"><Button size="sm" variant="secondary" pending={asking} onClick={askAi}>{t("meal.ql.ai.button")}</Button><span className="text-xs text-slate-500">{t("meal.ql.ai.help")}</span></div>
            : <p className="text-xs text-slate-500">{t("meal.ql.ai.unavailable")}</p>}
          {ai && !ai.available && <div className="mt-2"><Note>{ai.reason}</Note></div>}
          {ai?.available && (
            <div className="mt-3">
              <h3 className="text-sm font-semibold">{t("meal.ql.ai.title", { count: ai.suggestions?.length ?? 0 })}</h3>
              <p className="text-xs text-slate-500">{(ai.dropped?.notInText ?? 0) + (ai.dropped?.unknownCode ?? 0) + (ai.dropped?.tooLong ?? 0) > 0 ? `${t("meal.ql.ai.thrown", { count: (ai.dropped?.notInText ?? 0) + (ai.dropped?.unknownCode ?? 0) + (ai.dropped?.tooLong ?? 0) })} ` : ""}{ai.truncated ? `${t("meal.ql.ai.truncated")} ` : ""}{(ai.leftOut ?? 0) > 0 ? t("meal.ql.ai.leftOut", { count: ai.leftOut ?? 0 }) : ""}</p>
              {(ai.suggestions?.length ?? 0) === 0 ? <p className="mt-2 text-sm text-slate-500">{t("meal.ql.ai.nothing")}</p> : (
                <ul className="mt-2 divide-y divide-slate-100 dark:divide-white/10">{ai.suggestions!.map((s) => (
                  <li key={`${s.codeId}-${s.excerpt.start}`} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                    <div className="min-w-0 flex-1"><p>“{s.excerpt.quote}”</p><p className="text-xs text-slate-500"><Pill tone="info">{t("meal.ql.ai.pill")}</Pill> {nameOf(s.codeId)}</p></div>
                    <span className="flex items-center gap-1"><Button size="sm" variant="secondary" onClick={() => accept(s)}>{t("meal.ql.sug.accept")}</Button><Button size="sm" variant="ghost" aria-label={t("meal.ql.sug.notAria", { code: nameOf(s.codeId) })} onClick={() => dismiss(s)}>{t("meal.ql.sug.not")}</Button></span>
                  </li>))}</ul>
              )}
            </div>
          )}
        </div>
      )}
      {canEdit && src.dismissedCount > 0 && (
        <p className="mt-3 text-xs text-slate-500">{t("meal.ql.dismissed", { count: src.dismissedCount })} <button className="link" onClick={() => run("qual.restore", undefined, { sourceId: src.id })}>{t("meal.ql.bringBack")}</button></p>
      )}
      {src.codings.length > 0 && (
        <div className="mt-4"><h3 className="text-sm font-semibold">{t("meal.ql.coded.title", { count: src.codings.length })}</h3>
          <ul className="mt-2 space-y-1 text-sm">{src.codings.map((c) => (<li key={c.id} className="flex flex-wrap items-center justify-between gap-2"><span>“{c.excerpt.quote}” <Pill tone="info">{nameOf(c.codeId)}</Pill></span>{canEdit && <Button size="sm" variant="ghost" onClick={() => run("qual.uncode", undefined, { sourceId: src.id, codingId: c.id })}>{t("meal.common.remove")}</Button>}</li>))}</ul></div>
      )}
      <div className="mt-2"><ErrorLine message={error} /></div>
    </Section>
  );
}

function Themes({ themes, sources }: { themes: Theme[]; sources: number }) {
  const { t } = useMealText();
  return (
    <Section title={t("meal.ql.themes.title")} description={t("meal.ql.themes.desc")}>
      {themes.length === 0 ? <EmptyState>{t("meal.ql.themes.empty")}</EmptyState> : (
        <ul className="space-y-3">{themes.map((th) => (
          <li key={th.codeId} className="text-sm"><p className="font-medium">{th.name} <span className="font-normal text-slate-500">· {t("meal.ql.themes.line", { passages: th.passages, sources: th.sources, total: sources })}</span> {th.singleSource && <Pill tone="warn">{t("meal.ql.themes.one")}</Pill>}</p>
            <ul className="mt-1 space-y-1 border-l-2 border-slate-200 pl-3 text-slate-700 dark:border-white/15 dark:text-slate-300">{th.quotes.map((q, i) => <li key={i}>“{q.quote}”</li>)}</ul></li>))}</ul>
      )}
    </Section>
  );
}

export function QualitativeBoard({ projectId, codes, codebookUpdatedAt, sources, open, themes, canEdit, aiAvailable }: { projectId: string; codes: CodeRow[]; codebookUpdatedAt: string | null; sources: SourceSummary[]; open: OpenSource | null; themes: Theme[]; canEdit: boolean; aiAvailable: boolean }) {
  const { t } = useMealText();
  return (
    <div className="page-stack">
      <Note>{t("meal.ql.note")}</Note>
      <Codebook projectId={projectId} codes={codes} updatedAt={codebookUpdatedAt} canEdit={canEdit} />
      <Section title={t("meal.ql.sources.title")} description={t("meal.ql.sources.desc")}>
        {sources.length === 0 ? <EmptyState>{t("meal.ql.sources.empty")}</EmptyState> : (
          <ul className="divide-y divide-slate-100 text-sm dark:divide-white/10">{sources.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-2 py-2"><span>{s.title} <span className="text-xs text-slate-500">· {t("meal.ql.sources.line", { kind: t(`meal.ql.kind.${s.kind}`), coded: s.codings })}</span></span><a className="link" href={`?source=${encodeURIComponent(s.id)}`}>{open?.id === s.id ? t("meal.common.reading") : t("meal.common.open")}</a></li>))}</ul>
        )}
      </Section>
      {open && <Reader key={open.id} projectId={projectId} src={open} codes={codes} canEdit={canEdit} aiAvailable={aiAvailable} />}
      {canEdit && <AddSource projectId={projectId} />}
      <Themes themes={themes} sources={sources.length} />
    </div>
  );
}
