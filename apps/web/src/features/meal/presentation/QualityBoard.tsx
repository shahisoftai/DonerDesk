"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Section } from "@/components/layout/Page";
import { EmptyState } from "@/components/feedback/PageState";
import type { CycleSummary, CycleView, Observation, Person } from "../domain/types";
import { parseCandidateLines } from "../domain/candidate-lines";
import { ErrorLine, Note, Pill } from "./ui";
import { useMeal } from "./use-meal";
import { useMealText } from "./use-meal-text";

const NEXT: Record<string, boolean> = { PLANNED: true, FIELDWORK: true, SCORED: true, CLOSED: false };
const CHECKS = ["ACCURACY", "COMPLETENESS", "TIMELINESS", "VALIDITY"] as const;

function Create({ projectId, indicators, periods, cycles }: { projectId: string; indicators: Array<{ id: string; code: string; name: string }>; periods: Array<{ id: string; label: string }>; cycles: CycleSummary[] }) {
  const { run, working, error } = useMeal(projectId);
  const { t } = useMealText();
  const router = useRouter();
  const [previous, setPrevious] = useState("");
  const [title, setTitle] = useState(""), [lines, setLines] = useState(""), [size, setSize] = useState("10"), [tolerance, setTolerance] = useState("10");
  const parsed = parseCandidateLines(lines, indicators, periods);
  const start = async () => {
    const made = await run<{ cycle: { id: string } }>("quality.create", { title, sampleSize: Math.max(1, Math.min(Number(size) || 1, parsed.candidates.length || 1)), tolerance: Number(tolerance) / 100, candidates: parsed.candidates, ...(previous ? { previousCycleId: previous } : {}) });
    if (made) { setTitle(""); setLines(""); router.push(`?cycle=${encodeURIComponent(made.cycle.id)}`); } // open the new check at once
  };
  return (
    <Section title={t("meal.dq.new.title")} description={t("meal.dq.new.desc")}>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="sm:col-span-3"><Field label={t("meal.common.name")}><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("meal.dq.new.placeholder")} /></Field></div>
        <div className="sm:col-span-3"><Field label={t("meal.dq.new.figures")} description={t("meal.dq.new.figuresHint")}><Textarea rows={5} value={lines} onChange={(e) => setLines(e.target.value)} placeholder={`Dir clinic, ${indicators[0]?.code ?? "OP1"}, ${periods[0]?.label ?? "Jan 2026"}, 120`} /></Field></div>
        <Field label={t("meal.dq.new.howMany")}><Input type="number" min={1} value={size} onChange={(e) => setSize(e.target.value)} /></Field>
        <Field label={t("meal.dq.new.tolerance")}><Input type="number" min={1} max={50} value={tolerance} onChange={(e) => setTolerance(e.target.value)} /></Field>
        {cycles.length > 0 && <div className="sm:col-span-3"><Field label={t("meal.dq.new.compare")} description={t("meal.dq.new.compareHint")}><Select value={previous} onChange={(e) => setPrevious(e.target.value)}><option value="">{t("meal.dq.new.noEarlier")}</option>{cycles.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</Select></Field></div>}
      </div>
      {parsed.problems.length > 0 && <div className="mt-2"><Note>{parsed.issues.slice(0, 3).map((i) => t(`meal.dq.line.${i.code}`, { line: i.line, value: i.value })).join(" ")}{parsed.issues.length > 3 ? ` ${t("meal.dq.new.andMore", { count: parsed.issues.length - 3 })}` : ""}</Note></div>}
      <div className="mt-3 flex items-center gap-3"><Button pending={working} disabled={!title.trim() || parsed.candidates.length === 0 || parsed.problems.length > 0} onClick={start}>{t("meal.dq.new.choose", { count: parsed.candidates.length })}</Button></div>
      <div className="mt-2"><ErrorLine message={error} /></div>
    </Section>
  );
}

function ObservationRow({ projectId, cycleId, o, indicatorCode, editable }: { projectId: string; cycleId: string; o: Observation; indicatorCode: string; editable: boolean }) {
  const { run, working, error } = useMeal(projectId);
  const { t } = useMealText();
  const [recount, setRecount] = useState(o.recounted === null ? "" : String(o.recounted)), [doc, setDoc] = useState(o.hasSourceDocument === null ? "" : o.hasSourceDocument ? "yes" : "no");
  const save = () => run("quality.observe", { recounted: recount === "" ? null : Number(recount), hasSourceDocument: doc === "" ? null : doc === "yes" }, { cycleId, observationId: o.id });
  return (
    <tr className="border-t border-slate-100 align-top dark:border-white/10">
      <td className="py-2 pr-3">{o.siteKey}</td><td className="py-2 pr-3">{indicatorCode}</td><td className="py-2 pr-3 tabular-nums">{o.reported ?? t("meal.dq.row.notGiven")}</td>
      <td className="py-2 pr-3">{editable ? <Input aria-label={t("meal.dq.row.recountAria", { site: o.siteKey })} type="number" className="w-24" value={recount} onChange={(e) => setRecount(e.target.value)} /> : (o.recounted ?? t("meal.dq.row.notRecounted"))}</td>
      <td className="py-2 pr-3">{editable ? <Select aria-label={t("meal.dq.row.sourceAria", { site: o.siteKey })} value={doc} onChange={(e) => setDoc(e.target.value)}><option value="">{t("meal.dq.row.notChecked")}</option><option value="yes">{t("meal.dq.row.shown")}</option><option value="no">{t("meal.dq.row.couldNot")}</option></Select> : o.hasSourceDocument === null ? t("meal.dq.row.notChecked") : o.hasSourceDocument ? t("meal.dq.row.shown") : t("meal.dq.row.couldNot")}</td>
      <td className="py-2">{editable && <Button size="sm" variant="secondary" pending={working} onClick={save}>{t("meal.common.save")}</Button>}<ErrorLine message={error} /></td>
    </tr>
  );
}

function Cycle({ projectId, v, people, indicators, canEdit }: { projectId: string; v: CycleView; people: Person[]; indicators: Array<{ id: string; code: string }>; canEdit: boolean }) {
  const { run, working, error } = useMeal(projectId);
  const { t, day, pct } = useMealText();
  const c = v.cycle, hasNext = NEXT[c.status];
  const [text, setText] = useState(""), [site, setSite] = useState(""), [check, setCheck] = useState("ACCURACY");
  const code = (id: string) => indicators.find((i) => i.id === id)?.code ?? id;
  return (
    <Section title={c.title} description={t("meal.dq.cycle.desc", { pct: Math.round(c.settings.tolerance * 100) })} actions={<Pill tone={c.status === "CLOSED" ? "neutral" : "info"}>{t(`meal.dq.status.${c.status}`)}</Pill>}>
      <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-xs text-slate-500"><tr><th className="pb-1 pr-3 font-medium">{t("meal.dq.cycle.site")}</th><th className="pr-3 font-medium">{t("meal.dq.cycle.indicator")}</th><th className="pr-3 font-medium">{t("meal.dq.cycle.reported")}</th><th className="pr-3 font-medium">{t("meal.dq.cycle.recount")}</th><th className="pr-3 font-medium">{t("meal.dq.cycle.source")}</th><th /></tr></thead>
        <tbody>{c.observations.map((o) => <ObservationRow key={o.id} projectId={projectId} cycleId={c.id} o={o} indicatorCode={code(o.indicatorId)} editable={canEdit && c.status === "FIELDWORK"} />)}</tbody></table></div>
      {canEdit && hasNext && <div className="mt-3"><Button pending={working} onClick={() => run("quality.advance", {}, { cycleId: c.id })}>{t(`meal.dq.next.${c.status}`)}</Button>{c.status === "PLANNED" && <span className="ms-3 text-xs text-slate-500">{t("meal.dq.cycle.fixed")}</span>}</div>}
      {(c.status === "SCORED" || c.status === "CLOSED") && (
        <div className="mt-5"><h3 className="text-sm font-semibold">{t("meal.dq.score.title")}</h3><p className="text-xs text-slate-500">{t("meal.dq.score.note")}</p>
          <ul className="mt-2 divide-y divide-slate-100 text-sm dark:divide-white/10">{v.scores.map((s) => {
            const since = v.sinceLast?.find((x) => x.siteKey === s.siteKey);
            return <li key={s.siteKey} className="py-2"><div className="flex flex-wrap items-center justify-between gap-2"><span>{s.siteKey}</span><span className="flex items-center gap-2">{s.score === null ? <Pill>{t("meal.dq.score.none")}</Pill> : <Pill tone={s.score >= 0.8 ? "good" : s.score >= 0.5 ? "warn" : "bad"}>{t("meal.dq.score.line", { pct: pct(s.score), passed: s.passed, assessed: s.assessed })}</Pill>}{since?.isNew ? <Pill>{t("meal.dq.score.new")}</Pill> : since?.change != null ? <span className="text-xs text-slate-500">{t("meal.dq.score.change", { points: `${since.change >= 0 ? "+" : ""}${Math.round(since.change * 100)}` })}</span> : null}</span></div>
              {s.failures.length > 0 && <ul className="mt-1 list-disc pl-5 text-xs text-slate-600 dark:text-slate-300">{s.failures.map((f, i) => <li key={i}>{f.reason}</li>)}</ul>}</li>;
          })}</ul></div>
      )}
      {(c.status === "SCORED" || c.status === "CLOSED" || c.actions.length > 0) && (
        <div className="mt-5"><h3 className="text-sm font-semibold">{t("meal.dq.act.title")}</h3>
          {c.actions.length === 0 && v.suggestedActions.length > 0 && <p className="mt-1 text-xs text-slate-500">{t("meal.dq.act.suggestions", { list: v.suggestedActions.slice(0, 3).map((a) => `${a.siteKey}: ${a.text}`).join(" · ") })}</p>}
          <ul className="mt-2 space-y-2 text-sm">{c.actions.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-2"><span className={a.done ? "text-slate-400 line-through" : ""}>{a.siteKey}: {a.text} <span className="text-xs text-slate-500">({t(`meal.dq.check.${a.check}`)}{a.dueOn ? t("meal.dq.act.dueSuffix", { day: day(a.dueOn) }) : ""})</span></span>
              {canEdit && c.status !== "CLOSED" && <span className="flex items-center gap-2"><Select aria-label={t("meal.dq.act.owner")} value={a.ownerId ?? ""} onChange={(e) => run("quality.action.update", { ownerId: e.target.value || null }, { cycleId: c.id, actionId: a.id })}><option value="">{t("meal.dq.act.noOwner")}</option>{people.map((p) => <option key={p.userId} value={p.userId}>{p.name}</option>)}</Select><Button size="sm" variant="ghost" onClick={() => run("quality.action.update", { done: !a.done }, { cycleId: c.id, actionId: a.id })}>{a.done ? t("meal.common.reopen") : t("meal.common.done")}</Button></span>}</li>))}</ul>
          {canEdit && c.status !== "CLOSED" && (
            <div className="mt-3 flex flex-wrap items-end gap-2">
              <Field label={t("meal.dq.act.site")}><Input value={site} onChange={(e) => setSite(e.target.value)} /></Field>
              <Field label={t("meal.dq.act.aboutLabel")}><Select value={check} onChange={(e) => setCheck(e.target.value)}>{CHECKS.map((k) => <option key={k} value={k}>{t(`meal.dq.check.${k}`)}</option>)}</Select></Field>
              <div className="min-w-[14rem] flex-1"><Field label={t("meal.dq.act.what")}><Input value={text} onChange={(e) => setText(e.target.value)} /></Field></div>
              <Button size="sm" variant="secondary" pending={working} disabled={!text.trim() || !site.trim()} onClick={async () => { if (await run("quality.action.add", { text, siteKey: site, check }, { cycleId: c.id })) { setText(""); } }}>{t("meal.dq.act.add")}</Button>
            </div>)}
        </div>
      )}
      <div className="mt-2"><ErrorLine message={error} /></div>
    </Section>
  );
}

export function QualityBoard({ projectId, cycles, open, people, indicators, periods, canEdit }: { projectId: string; cycles: CycleSummary[]; open: CycleView | null; people: Person[]; indicators: Array<{ id: string; code: string; name: string }>; periods: Array<{ id: string; label: string }>; canEdit: boolean }) {
  const { t } = useMealText();
  return (
    <div className="page-stack">
      <Section title={t("meal.dq.list.title")} description={t("meal.dq.list.desc")}>
        {cycles.length === 0 ? <EmptyState>{t("meal.dq.list.empty")}</EmptyState> : (
          <ul className="divide-y divide-slate-100 text-sm dark:divide-white/10">{cycles.map((c) => <li key={c.id} className="flex items-center justify-between gap-2 py-2"><span>{c.title} <span className="text-xs text-slate-500">· {t("meal.dq.list.line", { sites: c.sites, status: t(`meal.dq.status.${c.status}`) })}</span></span><a className="link" href={`?cycle=${encodeURIComponent(c.id)}`}>{open?.cycle.id === c.id ? t("meal.common.showing") : t("meal.common.open")}</a></li>)}</ul>
        )}
      </Section>
      {open && <Cycle key={open.cycle.id} projectId={projectId} v={open} people={people} indicators={indicators} canEdit={canEdit} />}
      {canEdit && <Create projectId={projectId} indicators={indicators} periods={periods} cycles={cycles} />}
    </div>
  );
}
