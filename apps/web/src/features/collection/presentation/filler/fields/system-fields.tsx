"use client";

import { useEffect, useRef, useState } from "react";
import { PERIOD_KINDS, fileAnswerOf, fileIdsOf, MAX_FILES_PER_QUESTION } from "@donordesk/domain/contexts/collection/index.js";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { listPeopleForSharingAction } from "@/lib/actions/home-pins";
import { framed } from "../FieldFrame";
import type { FieldViewProps } from "../field-types";
import { SYSTEM_COPY as C } from "./system-copy";

const text = (v: unknown): string => (v === undefined || v === null ? "" : String(v));

/** The box for a period and the hint under it. `framed` puts the question's label id on this one child, so the box (not a wrapper) is what the label names. */
function PeriodBox({ hint, kind, value, disabled, onChange, id }: { hint: string; kind: keyof typeof PERIOD_KINDS; value: string; disabled: boolean; onChange(v: string): void; id?: string }) {
  return (
    <div className="space-y-1">
      <Input
        {...(id ? { id } : {})} {...(kind === "MONTH" ? { type: "month" } : { placeholder: kind === "WEEK" ? "2026W07" : "2026W07-W08" })}
        value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}
        onBlur={() => { const tidy = value.trim() === "" ? null : PERIOD_KINDS[kind].normalise(value); if (tidy && tidy !== value) onChange(tidy); }}
      />
      <p className="text-xs text-slate-500">{hint}</p>
    </div>
  );
}

/** A week, a fortnight or a month, written one way. A month uses the browser's month picker; the others are typed and tidied when the person leaves the box. */
export function periodFieldView(kind: keyof typeof PERIOD_KINDS) {
  const hint = kind === "WEEK" ? C.weekHint : kind === "FORTNIGHT" ? C.fortnightHint : C.monthHint;
  return function PeriodFieldView(p: FieldViewProps) {
    return framed(p, <PeriodBox hint={hint} kind={kind} value={text(p.value)} disabled={p.ctx.readOnly} onChange={(v) => p.onChange(v)} />);
  };
}
export const WeekFieldView = periodFieldView("WEEK");
export const FortnightFieldView = periodFieldView("FORTNIGHT");
export const MonthFieldView = periodFieldView("MONTH");

/** A number the system gives, or a fact it writes: shown as it is when the record is read, and as a plain note while it is being filled in. */
export function SystemFieldView(p: FieldViewProps) {
  const shown = text(p.value);
  return framed(p, <p className="min-h-[44px] rounded-xl bg-slate-50 px-3 py-3 text-sm text-slate-700 dark:bg-white/5 dark:text-slate-200">{shown !== "" ? shown : p.field.type === "SERIAL_NUMBER" ? C.serial : C.added}</p>);
}

/** A person of the organisation. The list is read when the question is shown; a person who cannot read it can still keep what was chosen. */
export function UserFieldView(p: FieldViewProps) {
  const [people, setPeople] = useState<Array<{ id: string; name: string }> | null>(null);
  useEffect(() => {
    let live = true;
    void listPeopleForSharingAction().then((r) => { if (live) setPeople(r.ok ? r.value.map((x) => ({ id: x.id, name: x.name })) : []); });
    return () => { live = false; };
  }, []);
  const value = text(p.value);
  const options = people ?? [];
  const known = options.some((o) => o.id === value);
  return framed(p, (
    <Select value={value} disabled={p.ctx.readOnly} onChange={(e) => p.onChange(e.target.value)}>
      <option value="">{people && options.length === 0 ? C.noPeople : C.chooseUser}</option>
      {value && !known && <option value={value}>{p.ctx.entryLabels?.[value] ?? value}</option>}
      {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
    </Select>
  ));
}

/** A recorded clip: the phone's microphone where it is allowed, or a recording chosen from the files. The clip is uploaded first and the answer is its id. */
export function AudioFieldView(p: FieldViewProps) {
  const [busy, setBusy] = useState(false);
  const [recording, setRecording] = useState(false);
  const [note, setNote] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const { uploadFile } = p.ctx;
  const ids = fileIdsOf(p.value);
  const full = ids.length >= MAX_FILES_PER_QUESTION;
  const canRecord = typeof window !== "undefined" && typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
  useEffect(() => () => { recorder.current?.stream.getTracks().forEach((t) => t.stop()); }, []);

  async function send(file: File) {
    if (!uploadFile) return;
    setBusy(true); setNote("");
    try {
      const r = await uploadFile(file, p.field.key);
      if (!r.ok) { setNote(r.message); return; }
      p.ctx.rememberFile(r.id, r.name);
      p.onChange(fileAnswerOf([...ids, r.id]));
    } finally { setBusy(false); }
  }
  async function start() {
    setNote("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunks.current = [];
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunks.current.push(e.data); };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const type = rec.mimeType || "audio/webm";
        const ext = type.includes("ogg") ? "ogg" : type.includes("mp4") ? "m4a" : "webm";
        void send(new File([new Blob(chunks.current, { type })], `clip.${ext}`, { type }));
      };
      recorder.current = rec;
      rec.start();
      setRecording(true);
    } catch { setNote(C.micDenied); }
  }
  function stop() { recorder.current?.stop(); setRecording(false); }

  return framed(p, (
    <div className="space-y-2">
      {ids.length > 0 && (
        <ul className="space-y-1">
          {ids.map((id) => (
            <li key={id} className="flex items-center gap-3 text-sm">
              <span className="text-emerald-700 dark:text-emerald-300">✓ {p.ctx.fileNames[id] ?? id}</span>
              {!p.ctx.readOnly && <button type="button" className="min-h-[44px] text-sm font-semibold text-danger-600 underline" onClick={() => p.onChange(fileAnswerOf(ids.filter((x) => x !== id)))}>{p.ctx.t("form.removeFile")}</button>}
            </li>
          ))}
        </ul>
      )}
      {!p.ctx.readOnly && !full && (
        <div className="flex flex-wrap items-center gap-3">
          {canRecord ? (recording
            ? <Button onClick={stop} variant="danger">{C.stop}</Button>
            : <Button onClick={() => void start()} disabled={!uploadFile || busy} variant="secondary">{ids.length > 0 ? C.another : C.record}</Button>) : <p className="text-xs text-slate-500">{C.noMic}</p>}
          <label className="inline-flex min-h-[44px] cursor-pointer items-center text-sm font-semibold underline">
            {C.chooseClip}
            <input type="file" accept="audio/*" className="sr-only" disabled={!uploadFile || busy} onChange={(e) => { const f = e.target.files?.[0]; if (f) void send(f); e.target.value = ""; }} />
          </label>
        </div>
      )}
      {recording && <p role="status" className="text-sm text-danger-600">{C.recording}</p>}
      {busy && <p className="text-xs text-slate-500">{p.ctx.t("form.sending")}</p>}
      {note && <p role="status" className="text-xs text-danger-600">{note}</p>}
      <p className="text-xs text-slate-500">{C.clipHelp}</p>
    </div>
  ));
}
