"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Section } from "@/components/layout/Page";
import { EmptyState } from "@/components/feedback/PageState";
import { ErrorLine, Note, Pill } from "./ui";
import { useMeal } from "./use-meal";
import { useMealText } from "./use-meal-text";

export interface RegistryView { key: string; name: string; reviewed: boolean; entries: Array<{ code: string; label: string }> }
export interface IndicatorLite { id: string; code: string; name: string; additive: boolean }
type Mapping = { registry: string; code: string };
interface Cost { ok: boolean; lines: Array<{ currency: string; perResult: number }>; reason: string | null; basis: string }

function Row({ projectId, ind, registries, current, canEdit, canSeeCost }: { projectId: string; ind: IndicatorLite; registries: RegistryView[]; current: Mapping[]; canEdit: boolean; canSeeCost: boolean }) {
  const { run, working, error } = useMeal(projectId);
  const { t } = useMealText();
  const [pick, setPick] = useState(""), [cost, setCost] = useState<Cost | null>(null);
  const label = (m: Mapping) => registries.find((r) => r.key === m.registry)?.entries.find((e) => e.code === m.code)?.label ?? m.code;
  const save = (next: Mapping[]) => run("standards.mappings.set", { mappings: next }, { indicatorId: ind.id });
  const add = async () => { const [registry, code] = pick.split("|"); if (registry && code && (await save([...current, { registry, code }]))) setPick(""); };
  const showCost = async () => { const r = await run<Cost>("standards.cost", undefined, { indicatorId: ind.id }); if (r) setCost(r); };
  return (
    <li className="py-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2"><span><strong>{ind.code}</strong> {ind.name}</span>
        <span className="flex items-center gap-3"><a className="link text-xs" href={`/api/projects/${encodeURIComponent(projectId)}/meal-export?kind=reference&indicatorId=${encodeURIComponent(ind.id)}`}>{t("meal.sd.refSheet")}</a>{canSeeCost && ind.additive && <button className="link text-xs" onClick={showCost}>{t("meal.sd.cost")}</button>}</span></div>
      <div className="mt-1 flex flex-wrap items-center gap-1">{current.length === 0 && <span className="text-xs text-slate-500">{t("meal.sd.notMapped")}</span>}{current.map((m) => <Pill key={`${m.registry}${m.code}`} tone="info">{label(m)}{canEdit && <button className="ml-1" aria-label={t("meal.sd.removeAria", { label: label(m) })} onClick={() => save(current.filter((x) => x !== m))}>×</button>}</Pill>)}</div>
      {canEdit && (
        <div className="mt-2 flex flex-wrap items-end gap-2">
          <Select aria-label={t("meal.sd.mapAria", { code: ind.code })} value={pick} onChange={(e) => setPick(e.target.value)}><option value="">{t("meal.sd.mapTo")}</option>{registries.map((r) => <optgroup key={r.key} label={r.name + (r.reviewed ? "" : t("meal.sd.starterSuffix"))}>{r.entries.filter((e) => !current.some((m) => m.registry === r.key && m.code === e.code)).map((e) => <option key={e.code} value={`${r.key}|${e.code}`}>{e.label}</option>)}</optgroup>)}</Select>
          <Button size="sm" variant="secondary" pending={working} disabled={!pick} onClick={add}>{t("meal.common.add")}</Button>
        </div>)}
      {cost && <div className="mt-2"><Note>{cost.ok ? <>{cost.lines.map((l) => t("meal.sd.perResult", { amount: l.perResult.toLocaleString("en", { maximumFractionDigits: 2 }), currency: l.currency })).join(" · ")}. </> : <>{cost.reason} </>}{cost.basis}</Note></div>}
      <ErrorLine message={error} />
    </li>
  );
}

export function StandardsBoard({ projectId, indicators, byIndicator, registries, canEdit, canSeeCost }: { projectId: string; indicators: IndicatorLite[]; byIndicator: Record<string, Mapping[]>; registries: RegistryView[]; canEdit: boolean; canSeeCost: boolean }) {
  const { t } = useMealText();
  const [identifier, setIdentifier] = useState("");
  return (
    <div className="page-stack">
      <Section title={t("meal.sd.title")} description={t("meal.sd.desc")}>
        {registries.some((r) => !r.reviewed) && <Note>{t("meal.sd.starter")}</Note>}
        {indicators.length === 0 ? <div className="mt-2"><EmptyState>{t("meal.sd.noIndicators")}</EmptyState></div> : <ul className="mt-2 divide-y divide-slate-100 dark:divide-white/10">{indicators.map((i) => <Row key={i.id} projectId={projectId} ind={i} registries={registries} current={byIndicator[i.id] ?? []} canEdit={canEdit} canSeeCost={canSeeCost} />)}</ul>}
      </Section>
      <Section title={t("meal.sd.iati.title")} description={t("meal.sd.iati.desc")}>
        <div className="flex flex-wrap items-end gap-3"><Field label={t("meal.sd.iati.id")}><Input value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="GB-CHC-123456-WATER1" /></Field>
          <a className={`btn-secondary ${identifier.trim().length < 3 ? "pointer-events-none opacity-50" : ""}`} aria-disabled={identifier.trim().length < 3} href={`/api/projects/${encodeURIComponent(projectId)}/meal-export?kind=iati&identifier=${encodeURIComponent(identifier.trim())}`}>{t("meal.sd.iati.download")}</a></div>
      </Section>
    </div>
  );
}
