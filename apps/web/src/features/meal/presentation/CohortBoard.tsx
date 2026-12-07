"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Section } from "@/components/layout/Page";
import { EmptyState } from "@/components/feedback/PageState";
import type { CohortSummary, CohortView, Person, Protection } from "../domain/types";
import { STATE_WORD, parseRoundLines } from "../domain/round-lines";
import { ErrorLine, Note, Pill } from "./ui";
import { IntervalChart } from "./IntervalChart";
import { ProtectionFields, ProtectionPanel, emptyProtection } from "./ProtectionFields";
import { useMeal } from "./use-meal";
import { useMealText } from "./use-meal-text";

function NewCohort({ projectId, people }: { projectId: string; people: Person[] }) {
  const { run, working, error } = useMeal(projectId);
  const { t } = useMealText();
  const [protection, setProtection] = useState<Protection>(emptyProtection());
  const router = useRouter();
  const [name, setName] = useState(""), [lines, setLines] = useState("base, Baseline, 0, 14\nmid, Midline, 75, 105\nend, Endline, 165, 195"), [wait, setWait] = useState("14");
  const parsed = parseRoundLines(lines);
  return (
    <Section title={t("meal.co.new.title")} description={t("meal.co.new.desc")}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={t("meal.common.name")}><Input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("meal.co.new.placeholder")} /></Field>
        <Field label={t("meal.co.new.notSeen")}><Input type="number" min={0} value={wait} onChange={(e) => setWait(e.target.value)} /></Field>
        <div className="sm:col-span-2"><Field label={t("meal.co.new.rounds")} description={t("meal.co.new.roundsHint")}><Textarea rows={4} value={lines} onChange={(e) => setLines(e.target.value)} /></Field></div>
        <div className="sm:col-span-2"><h3 className="text-sm font-semibold">{t("meal.co.prot.title")}</h3><div className="mt-2"><ProtectionFields value={protection} onChange={setProtection} people={people} /></div></div>
      </div>
      {parsed.badLines.length > 0 && <div className="mt-2"><Note>{t("meal.co.line.bad", { line: parsed.badLines[0]! })}</Note></div>}
      <div className="mt-3"><Button pending={working} disabled={!name.trim() || parsed.problems.length > 0 || protection.purpose.trim().length < 10 || !protection.retainUntil} onClick={async () => { const made = await run<{ id: string }>("cohort.save", { name, notSeenAfterDays: Number(wait) || 0, rounds: parsed.rounds, protection }); if (made) { setName(""); router.push(`?cohort=${encodeURIComponent(made.id)}`); } }}>{t("meal.co.new.create")}</Button></div>
      <div className="mt-2"><ErrorLine message={error} /></div>
    </Section>
  );
}

function Detail({ projectId, v, today, people, canManage }: { projectId: string; v: CohortView; today: string; people: Person[]; canManage: boolean }) {
  const { run, working, error } = useMeal(projectId);
  const { t, pct } = useMealText();
  const [code, setCode] = useState(""), [on, setOn] = useState(today), [consent, setConsent] = useState(false);
  const [visit, setVisit] = useState<{ personId: string; roundKey: string } | null>(null), [day, setDay] = useState(today), [value, setValue] = useState("");
  const enrol = async () => { if (await run("cohort.enrol", { code, enrolledOn: on, consent }, { cohortId: v.cohort.id })) { setCode(""); setConsent(false); } };
  const saveVisit = async () => { if (visit && (await run("cohort.visit", { roundKey: visit.roundKey, on: day, value: value === "" ? null : Number(value) }, { personId: visit.personId }))) { setVisit(null); setValue(""); } };
  return (
    <Section title={v.cohort.name} description={t("meal.co.detail.desc", { people: v.people.length, rounds: v.cohort.rounds.length })}>
      <ProtectionPanel projectId={projectId} cohortId={v.cohort.id} state={v.protection} protection={v.cohort.protection} people={people} canManage={canManage} />
      {v.people.length === 0 ? <EmptyState>{t("meal.co.detail.nobody")}</EmptyState> : (
        <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-xs text-slate-500"><tr><th className="pb-1 pr-3 font-medium">{t("meal.co.detail.code")}</th>{v.cohort.rounds.map((r) => <th key={r.key} className="pr-3 font-medium">{r.label}</th>)}</tr></thead>
          <tbody>{v.people.map((p) => (
            <tr key={p.id} className="border-t border-slate-100 dark:border-white/10"><td className="py-2 pr-3 font-mono text-xs">{p.code}</td>
              {p.rounds.map((r) => { const s = STATE_WORD[r.state]!; const can = r.state === "DUE" || r.state === "OVERDUE" || r.state === "NOT_SEEN"; return (
                <td key={r.key} className="pr-3"><Pill tone={s.tone}>{t(`meal.co.state.${r.state}`)}</Pill>{can && v.canRecord === null && <button className="link ms-2 text-xs" onClick={() => { setVisit({ personId: p.id, roundKey: r.key }); setDay(today); }}>{t("meal.co.detail.record")}</button>}</td>); })}</tr>))}</tbody></table></div>
      )}
      {visit && (
        <div className="mt-3 flex flex-wrap items-end gap-2 rounded-md bg-slate-50 p-3 dark:bg-white/5">
          <Field label={t("meal.co.detail.daySeen")}><Input type="date" value={day} max={today} onChange={(e) => setDay(e.target.value)} /></Field>
          <Field label={t("meal.co.detail.measure")}><Input type="number" value={value} onChange={(e) => setValue(e.target.value)} /></Field>
          <Button size="sm" pending={working} onClick={saveVisit}>{t("meal.co.detail.saveVisit")}</Button><Button size="sm" variant="ghost" onClick={() => setVisit(null)}>{t("meal.common.cancel")}</Button>
        </div>
      )}
      <div className="mt-5"><h3 className="text-sm font-semibold">{t("meal.co.seen.title")}</h3>
        <IntervalChart title={t("meal.co.seen.chart")} points={v.retention.flatMap((r) => { const e = r.estimate; const lab = v.cohort.rounds.find((x) => x.key === r.roundKey)?.label ?? r.roundKey; return e.ok && e.value ? [{ label: lab, value: e.value.value, low: e.value.interval.low, high: e.value.interval.high, illustrative: e.value.illustrative }] : []; })} options={{ domain: [0, 1], format: (n) => pct(n) }} /><p className="text-xs text-slate-500">{t("meal.co.seen.note")}</p>
        <ul className="mt-2 space-y-1 text-sm">{v.retention.map((r) => { const lab = v.cohort.rounds.find((x) => x.key === r.roundKey)?.label; const e = r.estimate; return (
          <li key={r.roundKey}><strong>{lab}:</strong> {r.eligible === 0 ? t("meal.co.seen.nobodyDue") : t("meal.co.seen.count", { seen: r.seen, eligible: r.eligible })}{e.ok && e.value && <> {t("meal.co.seen.estimate", { pct: pct(e.value.value), low: pct(e.value.interval.low), high: pct(e.value.interval.high) })}{e.value.illustrative && <span className="text-slate-500"> — {t("meal.co.seen.small")}</span>}</>}{r.stillOpen > 0 && <span className="text-slate-500"> · {t("meal.co.seen.open", { count: r.stillOpen })}</span>}</li>); })}</ul></div>
      {v.change && (
        <div className="mt-4"><h3 className="text-sm font-semibold">{t("meal.co.change.title")}</h3>
          {v.change.estimate.ok && v.change.estimate.value && <IntervalChart title={t("meal.co.change.chart")} points={[{ label: t("meal.co.change.label"), value: v.change.estimate.value.value, low: v.change.estimate.value.interval.low, high: v.change.estimate.value.interval.high, illustrative: v.change.estimate.value.illustrative }]} options={{ format: (n) => n.toFixed(1) }} />}
          {v.change.estimate.ok && v.change.estimate.value
            ? <p className="mt-1 text-sm">{t("meal.co.change.text", { value: v.change.estimate.value.value.toFixed(1), low: v.change.estimate.value.interval.low.toFixed(1), high: v.change.estimate.value.interval.high.toFixed(1), pairs: v.change.pairs })}{v.change.estimate.value.illustrative && ` ${t("meal.co.change.small")}`}{v.change.leftOut > 0 && ` ${t("meal.co.change.leftOut", { count: v.change.leftOut })}`}</p>
            : <p className="mt-1 text-sm text-slate-500">{v.change.estimate.problem?.message ?? t("meal.co.change.notEnough")}{v.change.leftOut > 0 && ` ${t("meal.co.change.missing", { count: v.change.leftOut })}`}</p>}
        </div>
      )}
      <div className="mt-5 border-t border-slate-100 pt-4 dark:border-white/10"><h3 className="text-sm font-semibold">{t("meal.co.add.title")}</h3>
        <div className="mt-2 flex flex-wrap items-end gap-2">
          <Field label={t("meal.co.add.code")}><Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="KP-001" /></Field>
          <Field label={t("meal.co.add.joined")}><Input type="date" value={on} max={today} onChange={(e) => setOn(e.target.value)} /></Field>
          <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> {t("meal.co.add.agreed")}</label>
          <Button size="sm" variant="secondary" pending={working} disabled={!code.trim() || !consent || v.canRecord !== null} onClick={enrol}>{t("meal.common.add")}</Button>
        </div></div>
      <div className="mt-2"><ErrorLine message={error} /></div>
    </Section>
  );
}

export function CohortBoard({ projectId, cohorts, open, canManage, today, people }: { projectId: string; cohorts: CohortSummary[]; open: CohortView | null; canManage: boolean; today: string; people: Person[] }) {
  const { t } = useMealText();
  return (
    <div className="page-stack">
      <Section title={t("meal.co.list.title")}>
        {cohorts.length === 0 ? <EmptyState>{t("meal.co.list.empty")}</EmptyState> : (
          <ul className="divide-y divide-slate-100 text-sm dark:divide-white/10">{cohorts.map((c) => <li key={c.id} className="flex items-center justify-between gap-2 py-2"><span>{c.name} <span className="text-xs text-slate-500">· {t("meal.co.list.line", { people: c.people, rounds: c.rounds })}{c.protection !== "ACTIVE" && <> · <Pill tone="warn">{t(`meal.co.prot.short.${c.protection}`)}</Pill></>}</span></span><a className="link" href={`?cohort=${encodeURIComponent(c.id)}`}>{open?.cohort.id === c.id ? t("meal.common.showing") : t("meal.common.open")}</a></li>)}</ul>
        )}
      </Section>
      {open && <Detail key={open.cohort.id} projectId={projectId} v={open} today={today} people={people} canManage={canManage} />}
      {canManage && <NewCohort projectId={projectId} people={people} />}
    </div>
  );
}
