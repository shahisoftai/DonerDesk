"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Section } from "@/components/layout/Page";
import { EmptyState } from "@/components/feedback/PageState";
import type { EvaluationRow, LearningRow, Recommendation } from "../domain/types";
import { CRITERIA, parseQuestionLines } from "../domain/question-lines";
import { ErrorLine, Note, Pill } from "./ui";
import { useMeal } from "./use-meal";
import { useMealText } from "./use-meal-text";

const TYPES = ["BASELINE", "MIDTERM", "ENDLINE", "FINAL", "REAL_TIME", "IMPACT", "OTHER"] as const;
const STATUS_NEXT: Record<string, string | null> = { PLANNED: "IN_PROGRESS", IN_PROGRESS: "REPORTED", REPORTED: "CLOSED", CLOSED: null };

function RecommendationRow({ projectId, evaluationId, r, canEdit }: { projectId: string; evaluationId: string; r: Recommendation; canEdit: boolean }) {
  const { run, working, error } = useMeal(projectId);
  const { t, day } = useMealText();
  const [open, setOpen] = useState(false), [decision, setDecision] = useState("ACCEPTED"), [reason, setReason] = useState("");
  const respond = async () => { if (await run("evaluation.respond", { decision, reason }, { evaluationId, recId: r.id })) setOpen(false); };
  return (
    <li className="py-3 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1"><p>{r.text}</p><p className="mt-0.5 text-xs text-slate-500">{r.dueOn ? t("meal.common.due", { day: day(r.dueOn) }) : t("meal.ev.rec.noDue")}</p></div>
        <div className="flex items-center gap-2">
          {r.response ? <Pill tone={r.response.decision === "ACCEPTED" ? "good" : r.response.decision === "PARTLY" ? "warn" : "neutral"}>{r.response.decision === "ACCEPTED" ? t("meal.ev.rec.accepted") : r.response.decision === "PARTLY" ? t("meal.ev.rec.partly") : t("meal.ev.rec.rejected")}</Pill> : <Pill tone="warn">{t("meal.ev.rec.needsAnswer")}</Pill>}
          <Pill>{t(`meal.ev.rec.state.${r.state}`)}</Pill>
        </div>
      </div>
      {r.response?.reason && <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{t("meal.ev.rec.reason", { reason: r.response.reason })}</p>}
      {canEdit && (
        <div className="mt-2 flex flex-wrap items-end gap-2">
          {!r.response && !open && <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>{t("meal.ev.rec.give")}</Button>}
          {r.response && r.state === "OPEN" && <Button size="sm" variant="ghost" onClick={() => run("evaluation.moveRec", { to: "IN_PROGRESS" }, { evaluationId, recId: r.id })}>{t("meal.ev.rec.start")}</Button>}
          {r.response && (r.state === "OPEN" || r.state === "IN_PROGRESS") && r.response.decision !== "REJECTED" && <Button size="sm" variant="ghost" onClick={() => run("evaluation.moveRec", { to: "DONE" }, { evaluationId, recId: r.id })}>{t("meal.ev.rec.markDone")}</Button>}
        </div>
      )}
      {open && (
        <div className="mt-2 grid gap-2 sm:grid-cols-[12rem_1fr_auto] sm:items-end">
          <Field label={t("meal.ev.rec.answer")}><Select value={decision} onChange={(e) => setDecision(e.target.value)}><option value="ACCEPTED">{t("meal.ev.rec.accept")}</option><option value="PARTLY">{t("meal.ev.rec.acceptPart")}</option><option value="REJECTED">{t("meal.ev.rec.reject")}</option></Select></Field>
          <Field label={decision === "ACCEPTED" ? t("meal.ev.rec.addOptional") : t("meal.ev.rec.why")}><Input value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
          <Button size="sm" pending={working} onClick={respond}>{t("meal.ev.rec.save")}</Button>
        </div>
      )}
      <ErrorLine message={error} />
    </li>
  );
}

function EvaluationCard({ projectId, e, canEdit }: { projectId: string; e: EvaluationRow; canEdit: boolean }) {
  const { run, working, error } = useMeal(projectId);
  const { t, day, pct } = useMealText();
  const [text, setText] = useState(""), [due, setDue] = useState("");
  const ev = e.evaluation, next = STATUS_NEXT[ev.status];
  const add = async () => { if (await run("evaluation.recommend", { text, dueOn: due || null }, { evaluationId: ev.id })) { setText(""); setDue(""); } };
  return (
    <Section title={ev.title} description={t("meal.ev.card.period", { type: t(`meal.ev.type.${ev.type}`), from: day(ev.startOn), to: day(ev.endOn) })} actions={<Pill tone={ev.status === "CLOSED" ? "neutral" : "info"}>{t(`meal.ev.status.${ev.status}`)}</Pill>}>
      {!e.tor.ready ? (
        <Note>{t("meal.ev.card.tor", { done: e.tor.done, of: e.tor.of, missing: e.tor.missing.map((m) => m.need).join(" ") })}</Note>
      ) : <p className="text-sm text-success-700 dark:text-success-200">{t("meal.ev.card.torDone")}</p>}
      {ev.questions.length > 0 && <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">{ev.questions.map((q) => <li key={q.id}>{q.text} {q.criterion && <span className="text-xs text-slate-500">({t(`meal.ev.criterion.${q.criterion}`)})</span>}</li>)}</ol>}
      <h3 className="mt-4 text-sm font-semibold">{t("meal.ev.card.recs")}</h3>
      {e.followUp.total > 0 && <p className="mt-1 text-xs text-slate-500">{t("meal.ev.card.follow", { unanswered: e.followUp.unanswered, done: e.followUp.done, overdue: e.followUp.overdue })}{e.followUp.acceptedShare !== null && ` · ${t("meal.ev.card.share", { pct: pct(e.followUp.acceptedShare) })}`}</p>}
      {ev.recommendations.length === 0 ? <p className="mt-2 text-sm text-slate-500">{t("meal.common.none")}</p> : <ul className="mt-1 divide-y divide-slate-100 dark:divide-white/10">{ev.recommendations.map((r) => <RecommendationRow key={r.id} projectId={projectId} evaluationId={ev.id} r={r} canEdit={canEdit} />)}</ul>}
      {canEdit && (
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <div className="min-w-[14rem] flex-1"><Field label={t("meal.ev.card.addRec")}><Input value={text} onChange={(e2) => setText(e2.target.value)} /></Field></div>
          <Field label={t("meal.ev.rec.dueLabel")}><Input type="date" value={due} onChange={(e2) => setDue(e2.target.value)} /></Field>
          <Button size="sm" variant="secondary" disabled={!text.trim()} pending={working} onClick={add}>{t("meal.common.add")}</Button>
          {next && <Button size="sm" pending={working} onClick={() => run("evaluation.status", { to: next }, { evaluationId: ev.id })}>{t(`meal.ev.next.${ev.status}`)}</Button>}
        </div>
      )}
      <div className="mt-2"><ErrorLine message={error} /></div>
    </Section>
  );
}

function NewEvaluation({ projectId }: { projectId: string }) {
  const { run, working, error } = useMeal(projectId);
  const { t } = useMealText();
  const [f, setF] = useState({ type: "MIDTERM", title: "", purpose: "", evaluator: "", startOn: "", endOn: "", reportOn: "", questions: "" });
  const criterionNames = Object.fromEntries(CRITERIA.map(([k]) => [k, t(`meal.ev.criterion.${k}`)]));
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }));
  const save = async () => {
    const body = { type: f.type, title: f.title, purpose: f.purpose, evaluator: f.evaluator, startOn: f.startOn || null, endOn: f.endOn || null, reportOn: f.reportOn || null, questions: parseQuestionLines(f.questions, criterionNames) };
    if (await run("evaluation.save", body)) setF({ type: "MIDTERM", title: "", purpose: "", evaluator: "", startOn: "", endOn: "", reportOn: "", questions: "" });
  };
  return (
    <Section title={t("meal.ev.new.title")} description={t("meal.ev.new.desc")}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t("meal.ev.new.kind")}><Select value={f.type} onChange={set("type")}>{TYPES.map((k) => <option key={k} value={k}>{t(`meal.ev.type.${k}`)}</option>)}</Select></Field>
        <Field label={t("meal.common.name")}><Input value={f.title} onChange={set("title")} /></Field>
        <div className="sm:col-span-2"><Field label={t("meal.ev.new.why")}><Textarea rows={2} value={f.purpose} onChange={set("purpose")} /></Field></div>
        <div className="sm:col-span-2"><Field label={t("meal.ev.new.questions")} description={t("meal.ev.new.questionsHint")}><Textarea rows={4} value={f.questions} onChange={set("questions")} /></Field></div>
        <Field label={t("meal.ev.new.who")}><Input value={f.evaluator} onChange={set("evaluator")} /></Field>
        <div className="grid grid-cols-3 gap-2"><Field label={t("meal.ev.new.starts")}><Input type="date" value={f.startOn} onChange={set("startOn")} /></Field><Field label={t("meal.ev.new.ends")}><Input type="date" value={f.endOn} onChange={set("endOn")} /></Field><Field label={t("meal.ev.new.report")}><Input type="date" value={f.reportOn} onChange={set("reportOn")} /></Field></div>
      </div>
      <div className="mt-3"><Button pending={working} disabled={!f.title.trim()} onClick={save}>{t("meal.ev.new.save")}</Button></div>
      <div className="mt-2"><ErrorLine message={error} /></div>
    </Section>
  );
}

function LearningLog({ projectId, entries, withoutChange, canEdit, today, reports }: { projectId: string; entries: LearningRow[]; withoutChange: number; canEdit: boolean; today: string; reports: Array<{ id: string; label: string }> }) {
  const { run, working, error } = useMeal(projectId);
  const { t, day } = useMealText();
  const blank = { on: today, happened: "", learned: "", change: "", reportId: "" };
  const [f, setF] = useState(blank);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }));
  const add = async () => { if (await run("learning.add", { ...f, reportId: f.reportId || null })) setF(blank); };
  const reportName = (id: string | null | undefined) => (id ? reports.find((r) => r.id === id)?.label ?? null : null);
  return (
    <Section title={t("meal.ev.learn.title")} description={t("meal.ev.learn.desc")}>
      {withoutChange > 0 && <Note>{t("meal.ev.learn.withoutChange", { count: withoutChange })}</Note>}
      {entries.length === 0 ? <div className="mt-2"><EmptyState>{t("meal.ev.learn.empty")}</EmptyState></div> : (
        <ul className="mt-3 divide-y divide-slate-100 text-sm dark:divide-white/10">
          {entries.map((l) => <li key={l.id} className="py-3"><p className="text-xs text-slate-500">{day(l.on)}{reportName(l.reportId) && ` · ${t("meal.ev.learn.reportLink", { name: reportName(l.reportId)! })}`}</p><p><strong>{t("meal.ev.learn.hHappened")}</strong> {l.happened}</p><p><strong>{t("meal.ev.learn.hLearned")}</strong> {l.learned}</p><p><strong>{t("meal.ev.learn.hChange")}</strong> {l.change || t("meal.ev.learn.nothingDecided")}</p></li>)}
        </ul>
      )}
      {canEdit && (
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field label={t("meal.common.day")}><Input type="date" value={f.on} max={today} onChange={set("on")} /></Field>
          {reports.length > 0 ? <Field label={t("meal.ev.learn.report")}><Select value={f.reportId} onChange={set("reportId")}><option value="">{t("meal.ev.learn.noReport")}</option>{reports.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}</Select></Field> : <div />}
          <Field label={t("meal.ev.learn.happened")}><Textarea rows={2} value={f.happened} onChange={set("happened")} /></Field>
          <Field label={t("meal.ev.learn.learned")}><Textarea rows={2} value={f.learned} onChange={set("learned")} /></Field>
          <div className="sm:col-span-2"><Field label={t("meal.ev.learn.change")}><Input value={f.change} onChange={set("change")} /></Field></div>
          <div><Button variant="secondary" pending={working} disabled={f.happened.trim().length < 5 || f.learned.trim().length < 5} onClick={add}>{t("meal.ev.learn.add")}</Button></div>
        </div>
      )}
      <div className="mt-2"><ErrorLine message={error} /></div>
    </Section>
  );
}

export function EvaluationBoard({ projectId, evaluations, learning, withoutChange, canEdit, today, reports }: { projectId: string; evaluations: EvaluationRow[]; learning: LearningRow[]; withoutChange: number; canEdit: boolean; today: string; reports: Array<{ id: string; label: string }> }) {
  const { t } = useMealText();
  return (
    <div className="page-stack">
      {evaluations.length === 0 && <EmptyState>{t("meal.ev.none")}</EmptyState>}
      {evaluations.map((e) => <EvaluationCard key={e.evaluation.id} projectId={projectId} e={e} canEdit={canEdit} />)}
      {canEdit && <NewEvaluation projectId={projectId} />}
      <LearningLog projectId={projectId} entries={learning} withoutChange={withoutChange} canEdit={canEdit} today={today} reports={reports} />
    </div>
  );
}
