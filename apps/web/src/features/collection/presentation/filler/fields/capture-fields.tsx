"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { bestFixOffer, DEFAULT_BUDGET_MS, metresSentence, nextCapture, type Capture, type Fix } from "../../../domain/gps-capture";
import { framed } from "../FieldFrame";
import type { FieldViewProps } from "../field-types";

import { Tx } from "@/components/i18n/Tx";
const text = (v: unknown): string => (v === undefined || v === null ? "" : String(v));

/**
 * A position. Without a limit it is the single reading and two boxes it always was. With `maxAccuracyM` it watches the phone's position,
 * shows the accuracy as it improves, finishes when it is good enough, and (only if the question allows) offers the best so far or typing.
 */
export function GpsCaptureView(p: FieldViewProps) {
  const limit = p.field.maxAccuracyM;
  const [capture, setCapture] = useState<Capture>({ status: "idle" });
  const stop = useRef<(() => void) | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const g = (p.value ?? {}) as { lat?: unknown; lon?: unknown; accuracyM?: unknown; source?: unknown };
  const { t } = p.ctx;
  useEffect(() => () => { stop.current?.(); if (timer.current) clearInterval(timer.current); }, []);

  const apply = (event: Parameters<typeof nextCapture>[1], mid: Capture): Capture => {
    const next = nextCapture(mid, event, { maxAccuracyM: limit, budgetMs: DEFAULT_BUDGET_MS });
    if (next.status === "done") { p.onChange({ lat: next.fix.lat, lon: next.fix.lon, accuracyM: next.fix.accuracyM, source: "DEVICE" }); finish(); }
    if (next.status === "timeout") finish();
    return next;
  };
  function finish() { stop.current?.(); stop.current = null; if (timer.current) { clearInterval(timer.current); timer.current = null; } }

  function start() {
    if (!p.ctx.watchPosition) { setCapture({ status: "timeout", best: null }); return; }
    let state = nextCapture(capture, { type: "START", at: Date.now() }, { maxAccuracyM: limit, budgetMs: DEFAULT_BUDGET_MS });
    setCapture(state);
    stop.current = p.ctx.watchPosition((fix) => { state = apply({ type: "FIX", fix, at: Date.now() }, state); setCapture(state); }, () => { state = { status: "timeout", best: state.status === "watching" ? state.best : null }; finish(); setCapture(state); });
    timer.current = setInterval(() => { state = apply({ type: "TICK", at: Date.now() }, state); setCapture(state); }, 1000);
  }
  const useBest = (fix: Fix) => { p.onChange({ lat: fix.lat, lon: fix.lon, accuracyM: fix.accuracyM, source: "BEST_SO_FAR" }); setCapture({ status: "idle" }); };

  const best = capture.status === "watching" || capture.status === "timeout" ? capture.best : null;
  const offer = bestFixOffer(capture, p.field.allowTyped === true);
  const kept = typeof g.accuracyM === "number" ? `${Math.round(g.accuracyM)} m` : "";
  return framed(p, (
    <div className="grid grid-cols-2 gap-2">
      <div className="col-span-2 flex flex-wrap items-center gap-2">
        <Button type="button" variant="secondary" disabled={p.ctx.readOnly} onClick={start} pending={capture.status === "watching"}>{t("form.useLocation")}</Button>
        {capture.status === "watching" && <span role="status" className="text-sm">{best ? `Accurate to ${metresSentence(best, limit)}` : "Looking for the phone's position…"}</span>}
        {capture.status === "timeout" && <span role="status" className="text-sm text-danger-600">{best ? `Only ${metresSentence(best, limit)} was reached in time.` : "No position was found."}</span>}
        {offer && <Button type="button" variant="ghost" onClick={() => useBest(offer)}><Tx s="Use best fix so far" /></Button>}
        {kept && capture.status === "idle" && <span className="text-sm text-muted">Accurate to {kept}{g.source === "BEST_SO_FAR" ? " (best available)" : g.source === "TYPED" ? " (typed)" : ""}</span>}
      </div>
      {(limit === undefined || p.field.allowTyped) && (
        <>
          <Input aria-label={`${p.field.label}, ${t("form.latitude")}`} placeholder={t("form.latitude")} inputMode="decimal" value={text(g.lat)} disabled={p.ctx.readOnly} onChange={(e) => p.onChange({ lat: e.target.value, lon: g.lon, ...(limit === undefined && g.accuracyM !== undefined ? { accuracyM: g.accuracyM } : {}) })} />
          <Input aria-label={`${p.field.label}, ${t("form.longitude")}`} placeholder={t("form.longitude")} inputMode="decimal" value={text(g.lon)} disabled={p.ctx.readOnly} onChange={(e) => p.onChange({ lat: g.lat, lon: e.target.value, ...(limit === undefined && g.accuracyM !== undefined ? { accuracyM: g.accuracyM } : {}) })} />
        </>
      )}
    </div>
  ));
}

type Detector = { detect(source: ImageBitmapSource): Promise<Array<{ rawValue: string }>> };
type DetectorCtor = new (opts?: { formats?: string[] }) => Detector;

/** A scanned or typed code. The camera is used when the browser has a barcode detector; the typed box always works and is checked the same way. */
export function BarcodeFieldView(p: FieldViewProps) {
  const [scanning, setScanning] = useState(false);
  const [note, setNote] = useState("");
  const video = useRef<HTMLVideoElement | null>(null);
  const supported = typeof window !== "undefined" && "BarcodeDetector" in window;
  const streamRef = useRef<MediaStream | null>(null);
  useEffect(() => () => { streamRef.current?.getTracks().forEach((tr) => tr.stop()); }, []);

  async function scan() {
    setNote("");
    try {
      const Ctor = (window as unknown as { BarcodeDetector: DetectorCtor }).BarcodeDetector;
      const detector = new Ctor(p.field.formats?.length ? { formats: [...p.field.formats] } : undefined);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      setScanning(true);
      await new Promise((r) => setTimeout(r, 0));
      const el = video.current;
      if (!el) return;
      el.srcObject = stream;
      await el.play();
      const until = Date.now() + 30_000;
      while (Date.now() < until && streamRef.current) {
        const found = await detector.detect(el).catch(() => []);
        if (found[0]?.rawValue) { p.onChange(found[0].rawValue); break; }
        await new Promise((r) => setTimeout(r, 250));
      }
    } catch { setNote("The camera could not be used. Type the code instead."); }
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    setScanning(false);
  }
  return framed(p, (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Input value={text(p.value)} disabled={p.ctx.readOnly} autoComplete="off" aria-label={p.field.label} onChange={(e) => p.onChange(e.target.value)} />
        {supported && !p.ctx.readOnly && <Button type="button" variant="secondary" onClick={() => void scan()} pending={scanning}><Tx s="Scan" /></Button>}
      </div>
      {scanning && <video ref={video} className="max-h-56 rounded-md border border-border" muted playsInline />}
      {note && <p role="status" className="text-sm text-danger-600">{note}</p>}
    </div>
  ));
}

/** A value copied from the entry chosen earlier. It is filled in by the server when the record is sent; here it is shown as soon as the entry is picked. */
export function LookedUpFieldView(p: FieldViewProps) {
  const lookup = p.field.lookup;
  const fromId = lookup ? p.scope[lookup.from] : undefined;
  const stored = p.value && typeof p.value === "object" && "value" in (p.value as object) ? (p.value as { value: unknown }).value : undefined;
  const live = lookup && typeof fromId === "string" ? p.ctx.entryValues?.[fromId]?.[lookup.field] : undefined;
  const shown = live ?? stored;
  return framed(p, (
    <p className="text-sm" data-testid={`lookup-${p.field.key}`}>
      {shown === undefined || shown === null || shown === "" ? <span className="text-muted"><Tx s="Shown once you choose the entry above." /></span> : <>{String(shown)} <span className="text-muted"><Tx s="(from the chosen entry, as it is today)" /></span></>}
    </p>
  ));
}
