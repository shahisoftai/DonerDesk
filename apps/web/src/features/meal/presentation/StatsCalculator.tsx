"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Section } from "@/components/layout/Page";
import { calculateStatsAction } from "@/lib/actions/meal";
import { ErrorLine, Note } from "./ui";
import { useMealText } from "./use-meal-text";

type Tool = "SAMPLE_PROPORTION" | "PROPORTION" | "COMPARE" | "SAMPLE_MEAN";
const TOOLS: Tool[] = ["SAMPLE_PROPORTION", "SAMPLE_MEAN", "PROPORTION", "COMPARE"];
const num = (v: string) => (v.trim() === "" ? undefined : Number(v));

interface Out { size?: number; assumptions?: string[]; value?: number; interval?: { low: number; high: number; level: number }; n?: number; method?: string; illustrative?: boolean; difference?: number; pValue?: number }

/** The statistics calculator (Phase 70.0). It states every assumption and the method, and says plainly when a sample is too small to lean on. */
export function StatsCalculator() {
  const { t, pct } = useMealText();
  const [tool, setTool] = useState<Tool>("SAMPLE_PROPORTION");
  const [f, setF] = useState<Record<string, string>>({ margin: "5", level: "95", successes: "", n: "", s1: "", n1: "", s2: "", n2: "", share: "", pop: "", deff: "", resp: "", sd: "", abs: "" });
  const set = (k: string) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }));
  const [out, setOut] = useState<Out | null>(null), [err, setErr] = useState<string | null>(null), [busy, setBusy] = useState(false);
  const level = (num(f.level!) ?? 95) / 100;
  const body = () => {
    switch (tool) {
      case "SAMPLE_PROPORTION": return { kind: tool, margin: (num(f.margin!) ?? 5) / 100, level, expectedShare: num(f.share!) === undefined ? undefined : num(f.share!)! / 100, population: num(f.pop!), designEffect: num(f.deff!), responseRate: num(f.resp!) === undefined ? undefined : num(f.resp!)! / 100 };
      case "SAMPLE_MEAN": return { kind: tool, standardDeviation: num(f.sd!), marginAbs: num(f.abs!), level, designEffect: num(f.deff!), responseRate: num(f.resp!) === undefined ? undefined : num(f.resp!)! / 100 };
      case "PROPORTION": return { kind: tool, successes: num(f.successes!), n: num(f.n!), level };
      case "COMPARE": return { kind: tool, first: { successes: num(f.s1!) ?? 0, n: num(f.n1!) ?? 0 }, second: { successes: num(f.s2!) ?? 0, n: num(f.n2!) ?? 0 }, level };
    }
  };
  const go = async () => { setBusy(true); setErr(null); setOut(null); const r = await calculateStatsAction(JSON.parse(JSON.stringify(body()))); setBusy(false); if (r.ok) setOut(r.value as Out); else setErr(r.error.message); };
  return (
    <Section title={t("meal.stat.title")} description={t("meal.stat.desc")}>
      <Field label={t("meal.stat.want")}><Select value={tool} onChange={(e) => { setTool(e.target.value as Tool); setOut(null); setErr(null); }}>{TOOLS.map((k) => <option key={k} value={k}>{t(`meal.stat.tool.${k}`)}</option>)}</Select></Field>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <Field label={t("meal.stat.sure")}><Input type="number" value={f.level} onChange={set("level")} /></Field>
        {tool === "SAMPLE_PROPORTION" && <><Field label={t("meal.stat.margin")}><Input type="number" value={f.margin} onChange={set("margin")} /></Field><Field label={t("meal.stat.share")} hint={t("meal.stat.shareHint")}><Input type="number" value={f.share} onChange={set("share")} /></Field><Field label={t("meal.stat.pop")}><Input type="number" value={f.pop} onChange={set("pop")} /></Field></>}
        {tool === "SAMPLE_MEAN" && <><Field label={t("meal.stat.sd")}><Input type="number" value={f.sd} onChange={set("sd")} /></Field><Field label={t("meal.stat.abs")}><Input type="number" value={f.abs} onChange={set("abs")} /></Field></>}
        {(tool === "SAMPLE_PROPORTION" || tool === "SAMPLE_MEAN") && <><Field label={t("meal.stat.deff")}><Input type="number" value={f.deff} onChange={set("deff")} /></Field><Field label={t("meal.stat.resp")}><Input type="number" value={f.resp} onChange={set("resp")} /></Field></>}
        {tool === "PROPORTION" && <><Field label={t("meal.stat.successes")}><Input type="number" value={f.successes} onChange={set("successes")} /></Field><Field label={t("meal.stat.asked")}><Input type="number" value={f.n} onChange={set("n")} /></Field></>}
        {tool === "COMPARE" && <><Field label={t("meal.stat.s1")}><Input type="number" value={f.s1} onChange={set("s1")} /></Field><Field label={t("meal.stat.n1")}><Input type="number" value={f.n1} onChange={set("n1")} /></Field><div /><Field label={t("meal.stat.s2")}><Input type="number" value={f.s2} onChange={set("s2")} /></Field><Field label={t("meal.stat.n2")}><Input type="number" value={f.n2} onChange={set("n2")} /></Field></>}
      </div>
      <div className="mt-3"><Button pending={busy} onClick={go}>{t("meal.stat.go")}</Button></div>
      <div className="mt-3 space-y-2" aria-live="polite">
        <ErrorLine message={err} />
        {out && out.size !== undefined && <Note><strong>{t(tool === "SAMPLE_MEAN" ? "meal.stat.askItems" : "meal.stat.askPeople", { count: out.size.toLocaleString("en") })}</strong> {t("meal.stat.assumed", { list: (out.assumptions ?? []).join("; ") })}</Note>}
        {out && out.value !== undefined && out.interval && <Note>{t("meal.stat.result", { value: pct(out.value), n: out.n ?? 0, low: pct(out.interval.low), high: pct(out.interval.high), level: Math.round(out.interval.level * 100), method: out.method ?? "" })}{out.illustrative && ` ${t("meal.stat.small")}`}</Note>}
        {out && out.difference !== undefined && out.interval && <Note>{t("meal.stat.moved", { diff: (out.difference * 100).toFixed(1), low: (out.interval.low * 100).toFixed(1), high: (out.interval.high * 100).toFixed(1) })} {out.interval.low > 0 || out.interval.high < 0 ? t("meal.stat.larger") : t("meal.stat.chance")} {t("meal.stat.method", { method: out.method ?? "" })}</Note>}
      </div>
    </Section>
  );
}
