"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Section } from "@/components/layout/Page";
import { EmptyState } from "@/components/feedback/PageState";
import type { CaseRow, FeedbackLinkRow, Person, Trends } from "../domain/types";
import { ErrorLine, Note, Pill } from "./ui";
import { useMeal } from "./use-meal";
import { useMealText } from "./use-meal-text";

const CHANNELS = ["HOTLINE", "SMS", "EMAIL", "WEB_FORM", "SUGGESTION_BOX", "IN_PERSON", "COMMUNITY_MEETING", "FIELD_STAFF"] as const;
const CATEGORIES = ["INFORMATION_REQUEST", "SERVICE_QUALITY", "TARGETING_INCLUSION", "SAFETY_SECURITY", "STAFF_CONDUCT", "SEXUAL_EXPLOITATION_ABUSE", "FRAUD_CORRUPTION", "SUGGESTION", "PRAISE", "OTHER"] as const;
const TONE: Record<string, "good" | "warn" | "bad" | "neutral"> = { BREACHED: "bad", DUE_SOON: "warn", ON_TRACK: "neutral", MET: "good" };
/** What a step needs typed before it can be taken. The domain says the same; this only shows the box. */
const NEEDS: Record<string, "handlerId" | "referredTo" | "outcome" | "loopNote" | "reason" | null> = {
  ACKNOWLEDGE: null, START: "handlerId", REFER: "referredTo", RESOLVE: "outcome", SET_ASIDE: "reason", CLOSE: "loopNote", REOPEN: "reason",
};

function CaseCard({ c, people, canHandle, projectId }: { c: CaseRow; people: Person[]; canHandle: boolean; projectId: string }) {
  const { run, working, error } = useMeal(projectId);
  const { t, label: nameOf, day } = useMealText();
  const [step, setStep] = useState<string | null>(null);
  const [text, setText] = useState("");
  const due = day(c.state === "RECEIVED" ? c.acknowledgeDueOn : c.resolveDueOn);
  const clockText = c.clock === "BREACHED" ? t(c.state === "RECEIVED" ? "meal.fb.clock.lateAck" : "meal.fb.clock.lateAnswer") : c.clock === "MET" ? t("meal.fb.clock.onTime") : t("meal.common.due", { day: due });
  const open = c.state !== "CLOSED" && c.state !== "SET_ASIDE";
  const take = async (move: string) => {
    const need = NEEDS[move];
    if (need && step !== move) { setStep(move); setText(""); return; }
    const body = { move, ...(need ? { [need]: text } : {}) };
    if (await run("feedback.move", body, { caseId: c.id })) { setStep(null); setText(""); }
  };
  const need = step ? NEEDS[step] : null;
  const moveLabel = (m: string) => nameOf(`meal.move.${m}`, c.moves.find((x) => x.key === m)?.label ?? m);
  return (
    <li className="rounded-lg border border-slate-200 p-4 dark:border-white/10">
      <div className="flex flex-wrap items-center gap-2">
        <Pill tone="info">{t(`meal.state.${c.state}`)}</Pill>
        {open && c.clock !== "MET" && <Pill tone={TONE[c.clock]!}>{clockText}</Pill>}
        {c.acknowledgedLate && <Pill tone="warn">{t("meal.fb.ackLate")}</Pill>}
        {c.answeredLate && <Pill tone="warn">{t("meal.fb.answeredLate")}</Pill>}
        {c.sensitive && <Pill tone="warn">{t("meal.fb.sensitive")}</Pill>}
        {c.anonymous && <Pill>{t("meal.fb.anonymous")}</Pill>}
        <span className="text-xs text-slate-500">{t("meal.fb.meta", { category: nameOf(`meal.cat.${c.category}`, c.categoryLabel), channel: nameOf(`meal.chan.${c.channel}`, c.channelLabel), day: day(c.receivedOn) })}</span>
      </div>
      <p className="mt-2 text-sm text-slate-900 dark:text-slate-100">{c.summary}</p>
      {c.outcome && <p className="mt-2 text-sm text-slate-600 dark:text-slate-300"><span className="font-medium">{t("meal.fb.outcome")}</span> {c.outcome}</p>}
      {c.setAsideReason && <p className="mt-2 text-sm text-slate-600 dark:text-slate-300"><span className="font-medium">{t("meal.fb.setAsideBecause")}</span> {c.setAsideReason}</p>}
      {canHandle && c.moves.length > 0 && (
        <div className="mt-3 flex flex-wrap items-end gap-2">
          {need && (
            <div className="min-w-[16rem] flex-1">
              {need === "handlerId"
                ? <Field label={t("meal.fb.need.START")}><Select value={text} onChange={(e) => setText(e.target.value)}><option value="">{t("meal.fb.choosePerson")}</option>{people.map((p) => <option key={p.userId} value={p.userId}>{p.name}</option>)}</Select></Field>
                : <Field label={t(`meal.fb.need.${step}`)}><Input value={text} onChange={(e) => setText(e.target.value)} /></Field>}
            </div>
          )}
          {c.next && <Button size="sm" variant="primary" pending={working} onClick={() => take(step && NEEDS[step] ? step : c.next!)}>{step === c.next || (step && NEEDS[step]) ? t("meal.common.save") : moveLabel(c.next)}</Button>}
          {!step && c.moves.filter((m) => m.key !== c.next).map((m) => <Button key={m.key} size="sm" variant="secondary" onClick={() => take(m.key)}>{moveLabel(m.key)}</Button>)}
          {step && <Button size="sm" variant="ghost" onClick={() => setStep(null)}>{t("meal.common.cancel")}</Button>}
        </div>
      )}
      <ErrorLine message={error} />
    </li>
  );
}

function LogForm({ projectId, today }: { projectId: string; today: string }) {
  const { run, working, error } = useMeal(projectId);
  const { t } = useMealText();
  const [channel, setChannel] = useState("IN_PERSON"), [category, setCategory] = useState("SERVICE_QUALITY"), [summary, setSummary] = useState(""), [receivedOn, setReceivedOn] = useState(today), [anonymous, setAnonymous] = useState(false);
  const [code, setCode] = useState<string | null>(null);
  const submit = async () => {
    const r = await run<{ followUpCode: string | null }>("feedback.log", { channel, category, summary, receivedOn, anonymous });
    if (r) { setSummary(""); setCode(r.followUpCode); }
  };
  return (
    <Section title={t("meal.fb.log.title")} description={t("meal.fb.log.desc")}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t("meal.fb.log.channel")}><Select value={channel} onChange={(e) => setChannel(e.target.value)}>{CHANNELS.map((k) => <option key={k} value={k}>{t(`meal.chan.${k}`)}</option>)}</Select></Field>
        <Field label={t("meal.fb.log.category")}><Select value={category} onChange={(e) => setCategory(e.target.value)}>{CATEGORIES.map((k) => <option key={k} value={k}>{t(`meal.cat.${k}`)}</option>)}</Select></Field>
        <div className="sm:col-span-2"><Field label={t("meal.fb.log.said")}><Textarea rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} /></Field></div>
        <Field label={t("meal.fb.log.day")}><Input type="date" value={receivedOn} max={today} onChange={(e) => setReceivedOn(e.target.value)} /></Field>
        <label className="flex items-center gap-2 self-end pb-2 text-sm"><input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} /> {t("meal.fb.log.anonymous")}</label>
      </div>
      <div className="mt-3 flex items-center gap-3"><Button pending={working} disabled={!summary.trim()} onClick={submit}>{t("meal.fb.log.save")}</Button></div>
      {code && <div className="mt-3"><Note>{t("meal.fb.log.codeBefore")} <strong className="font-mono text-base">{code}</strong>. {t("meal.fb.log.codeAfter")}</Note></div>}
      <div className="mt-3"><ErrorLine message={error} /></div>
    </Section>
  );
}

function Links({ projectId, links, origin }: { projectId: string; links: FeedbackLinkRow[]; origin: string }) {
  const { run, working, error } = useMeal(projectId);
  const { t, day } = useMealText();
  const [label, setLabel] = useState(""), [days, setDays] = useState("90"), [made, setMade] = useState<string | null>(null);
  const create = async () => {
    const r = await run<{ token: string }>("feedback.link.create", { label, expiresInDays: Number(days) });
    if (r) { setMade(`${origin}/feedback/${r.token}`); setLabel(""); }
  };
  return (
    <Section title={t("meal.fb.links.title")} description={t("meal.fb.links.desc")}>
      <div className="flex flex-wrap items-end gap-3">
        <Field label={t("meal.fb.links.name")}><Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder={t("meal.fb.links.namePlaceholder")} /></Field>
        <Field label={t("meal.fb.links.days")}><Input type="number" min={1} max={365} value={days} onChange={(e) => setDays(e.target.value)} /></Field>
        <Button variant="secondary" pending={working} disabled={!label.trim()} onClick={create}>{t("meal.fb.links.make")}</Button>
      </div>
      {made && <div className="mt-3"><Note>{t("meal.fb.links.copy")} <code className="break-all font-mono text-xs">{made}</code></Note></div>}
      {links.length > 0 && (
        <ul className="mt-3 divide-y divide-slate-100 text-sm dark:divide-white/10">
          {links.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span>{l.label} <span className="text-xs text-slate-500">{t("meal.fb.links.until", { day: day(l.expiresAt.slice(0, 10)) })}</span> {l.live ? <Pill tone="good">{t("meal.fb.links.open")}</Pill> : <Pill>{l.revoked ? t("meal.fb.links.off") : t("meal.fb.links.expired")}</Pill>}</span>
              {l.live && <Button size="sm" variant="ghost" onClick={() => run("feedback.link.revoke", undefined, { linkId: l.id })}>{t("meal.fb.links.switchOff")}</Button>}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3"><ErrorLine message={error} /></div>
    </Section>
  );
}

export function FeedbackBoard({ projectId, cases, trends, links, people, canHandle, canManage, today, origin }: { projectId: string; cases: CaseRow[]; trends: Trends | null; links: FeedbackLinkRow[] | null; people: Person[]; canHandle: boolean; canManage: boolean; today: string; origin: string }) {
  const { t } = useMealText();
  const [show, setShow] = useState<"open" | "all">("open");
  const isOpen = (c: CaseRow) => c.state !== "CLOSED" && c.state !== "SET_ASIDE";
  const shown = cases.filter((c) => show === "all" || isOpen(c));
  const urgent = shown.filter((c) => isOpen(c) && (c.clock === "BREACHED" || c.clock === "DUE_SOON"));
  return (
    <div className="page-stack">
      {trends && (
        <Section title={t("meal.fb.stand.title")}>
          <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            <div><dt className="text-slate-500">{t("meal.fb.stand.open")}</dt><dd className="text-xl font-semibold">{trends.open}</dd></div>
            <div><dt className="text-slate-500">{t("meal.fb.stand.late")}</dt><dd className={`text-xl font-semibold ${trends.breached ? "text-danger-700" : ""}`}>{trends.breached}</dd></div>
            <div><dt className="text-slate-500">{t("meal.fb.stand.reply")}</dt><dd className="text-xl font-semibold">{trends.medianDaysToAcknowledge ?? t("meal.common.notYet")}</dd></div>
            <div><dt className="text-slate-500">{t("meal.fb.stand.all")}</dt><dd className="text-xl font-semibold">{trends.total}</dd></div>
          </dl>
          {trends.byCategory.some((c) => c.hidden) && <p className="mt-2 text-xs text-slate-500">{t("meal.fb.stand.hidden")}</p>}
        </Section>
      )}
      <Section title={urgent.length ? t("meal.fb.list.needsReply", { count: urgent.length }) : t("meal.fb.list.title")} actions={<div className="flex gap-2"><Button size="sm" variant={show === "open" ? "soft" : "ghost"} onClick={() => setShow("open")}>{t("meal.common.open")}</Button><Button size="sm" variant={show === "all" ? "soft" : "ghost"} onClick={() => setShow("all")}>{t("meal.common.all")}</Button></div>}>
        {shown.length === 0 ? <EmptyState>{cases.length === 0 ? t("meal.fb.list.none") : t("meal.fb.list.allClosed")}</EmptyState> : (
          <ul className="space-y-3">{[...urgent, ...shown.filter((c) => !urgent.includes(c))].map((c) => <CaseCard key={c.id} c={c} people={people} canHandle={canHandle} projectId={projectId} />)}</ul>
        )}
      </Section>
      <LogForm projectId={projectId} today={today} />
      {canManage && links && <Links projectId={projectId} links={links} origin={origin} />}
    </div>
  );
}
