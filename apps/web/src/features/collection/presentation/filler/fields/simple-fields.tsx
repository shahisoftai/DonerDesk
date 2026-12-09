"use client";

import { useEffect, useRef, useState } from "react";
import { fileAnswerOf, fileIdsOf, MAX_FILES_PER_QUESTION } from "@donordesk/domain/contexts/collection/index.js";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { reduceImage } from "@/lib/client/reduce-image";
import { fitsAsButtons, prefersOneLine } from "../../../domain/filler-state";
import { ChoiceButtons } from "../ChoiceButtons";
import { framed } from "../FieldFrame";
import type { FieldViewProps } from "../field-types";

const text = (v: unknown): string => (v === undefined || v === null ? "" : String(v));
/** The question as the person reads it above the control, "(optional)" included, so a group of buttons is named the same way a box would be. */
const named = (p: FieldViewProps): string => (p.field.required ? p.field.label : p.ctx.t("common.optional", { label: p.field.label }));
const dirFor = (language: string | undefined): "rtl" | undefined => (language && ["ar", "ur", "ps", "fa", "he"].includes(language) ? "rtl" : undefined);

export function NumberFieldView(p: FieldViewProps) {
  return framed(p, <Input inputMode="decimal" value={text(p.value)} disabled={p.ctx.readOnly} onChange={(e) => p.onChange(e.target.value)} />);
}

export function DateFieldView(p: FieldViewProps) {
  return framed(p, <Input type="date" value={text(p.value)} disabled={p.ctx.readOnly} onChange={(e) => p.onChange(e.target.value)} />);
}

export function TextFieldView(p: FieldViewProps) {
  const long = (p.field.maxLength ?? 0) > 200 && !prefersOneLine(p.field.label);
  const dir = dirFor(p.ctx.language);
  return framed(p, long
    ? <Textarea rows={3} value={text(p.value)} disabled={p.ctx.readOnly} {...(dir ? { dir } : {})} onChange={(e) => p.onChange(e.target.value)} />
    : <Input value={text(p.value)} disabled={p.ctx.readOnly} {...(dir ? { dir } : {})} onChange={(e) => p.onChange(e.target.value)} />);
}

export function PlaceFieldView(p: FieldViewProps) {
  const listed = (p.ctx.placeNames?.length ?? 0) > 0;
  return framed(p, <Input {...(listed ? { list: "place-suggestions" } : {})} value={text(p.value)} disabled={p.ctx.readOnly} autoComplete="off" onChange={(e) => p.onChange(e.target.value)} />);
}

export function SelectFieldView(p: FieldViewProps) {
  const options = p.field.options ?? [];
  if (fitsAsButtons(options)) return framed(p, <ChoiceButtons name={named(p)} options={options} value={text(p.value)} disabled={p.ctx.readOnly} onChange={(v) => p.onChange(v)} />);
  return framed(p, (
    <Select value={text(p.value)} disabled={p.ctx.readOnly} onChange={(e) => p.onChange(e.target.value)}>
      <option value="">{p.ctx.t("common.choose")}</option>
      {(p.field.options ?? []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </Select>
  ));
}

export function YesNoFieldView(p: FieldViewProps) {
  const value = typeof p.value === "boolean" ? (p.value ? "yes" : "no") : text(p.value);
  return framed(p, <ChoiceButtons name={named(p)} options={[{ value: "yes", label: p.ctx.t("common.yes") }, { value: "no", label: p.ctx.t("common.no") }]} value={value} disabled={p.ctx.readOnly} onChange={(v) => p.onChange(v)} />);
}

export function GpsFieldView(p: FieldViewProps) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const g = (p.value ?? {}) as { lat?: unknown; lon?: unknown };
  const { t } = p.ctx;
  async function locate() {
    setBusy(true); setNote("");
    const r = await p.ctx.locate();
    setBusy(false);
    if (r.ok) p.onChange({ lat: r.lat, lon: r.lon }); else setNote(r.message);
  }
  return framed(p, (
    <div className="grid grid-cols-2 gap-2">
      <div className="col-span-2"><Button type="button" variant="secondary" disabled={p.ctx.readOnly} onClick={() => void locate()} pending={busy}>{t("form.useLocation")}</Button></div>
      <Input aria-label={`${p.field.label}, ${t("form.latitude")}`} placeholder={t("form.latitude")} inputMode="decimal" value={text(g.lat)} disabled={p.ctx.readOnly} onChange={(e) => p.onChange({ ...g, lat: e.target.value })} />
      <Input aria-label={`${p.field.label}, ${t("form.longitude")}`} placeholder={t("form.longitude")} inputMode="decimal" value={text(g.lon)} disabled={p.ctx.readOnly} onChange={(e) => p.onChange({ ...g, lon: e.target.value })} />
      {note && <p role="status" className="col-span-2 text-sm text-danger-600">{note}</p>}
    </div>
  ));
}

export function FileFieldView(p: FieldViewProps) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  // Thumbnails of the pictures taken in this visit, by file id (a draft opened later shows the file's name instead).
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const { t, uploadFile } = p.ctx;
  const ids = fileIdsOf(p.value);
  const full = ids.length >= MAX_FILES_PER_QUESTION;
  const urls = useRef<string[]>([]);
  useEffect(() => () => { for (const u of urls.current) URL.revokeObjectURL(u); }, []);
  async function attach(chosen: FileList | null) {
    if (!chosen || !uploadFile) return;
    setBusy(true); setNote("");
    try {
      let next = [...ids];
      for (const file of Array.from(chosen)) {
        if (next.length >= MAX_FILES_PER_QUESTION) { setNote(t("form.fileLimit", { max: MAX_FILES_PER_QUESTION })); break; }
        // A phone photo is often 5 to 12 MB and the form takes 5 MB at most: shrink it first (it also saves mobile data and phone storage).
        const prepared = file.type.startsWith("image/") ? await reduceImage(file) : file;
        const r = await uploadFile(prepared, p.field.key);
        if (!r.ok) { setNote(r.message); break; }
        p.ctx.rememberFile(r.id, r.name);
        if (prepared.type.startsWith("image/")) { const u = URL.createObjectURL(prepared); urls.current.push(u); setPreviews((m) => ({ ...m, [r.id]: u })); }
        next = [...next, r.id];
        p.onChange(fileAnswerOf(next));
      }
    } finally { setBusy(false); }
  }
  return framed(p, (
    <div className="space-y-2">
      {ids.length > 0 && (
        <ul className="space-y-2" aria-label={t("form.filesAttached", { count: ids.length })}>
          {ids.map((id, i) => (
            <li key={id} className="flex items-center gap-3 rounded-xl border border-slate-200 p-2 dark:border-white/10">
              {previews[id] ? <img src={previews[id]} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" /> : <span aria-hidden="true" className="grid h-16 w-16 shrink-0 place-items-center rounded-lg bg-slate-100 text-2xl dark:bg-slate-800">📎</span>}
              <div className="min-w-0 flex-1">
                <p className="break-words text-sm font-medium text-emerald-700 dark:text-emerald-300">✓ {ids.length > 1 ? `${i + 1}. ` : ""}{p.ctx.fileNames[id] ? t("form.attached", { name: p.ctx.fileNames[id] ?? "" }) : t("form.attachedShort")}</p>
                {!p.ctx.readOnly && <button type="button" className="mt-1 min-h-[44px] text-sm font-semibold text-danger-600 underline" onClick={() => p.onChange(fileAnswerOf(ids.filter((x) => x !== id)))}>{t("form.removeFile")}</button>}
              </div>
            </li>
          ))}
        </ul>
      )}
      {!p.ctx.readOnly && !full && (
        <label className={`inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold hover:bg-slate-50 dark:border-white/15 dark:bg-slate-900/60 ${!uploadFile || busy ? "pointer-events-none opacity-60" : ""}`}>
          {ids.length > 0 ? t("form.addAnother") : t("form.chooseFile")}
          <input type="file" multiple className="sr-only" accept="image/jpeg,image/png,image/webp,application/pdf" disabled={!uploadFile || busy} onChange={(e) => { void attach(e.target.files); e.target.value = ""; }} />
        </label>
      )}
      {busy && <p className="text-xs text-slate-500">{t("form.sending")}</p>}
      {note && <p role="status" className="text-xs text-danger-600">{note}</p>}
      <p className="text-xs text-slate-500">{t("form.fileHelp")} {t("form.fileLimit", { max: MAX_FILES_PER_QUESTION })}</p>
    </div>
  ));
}
