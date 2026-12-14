"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FormField } from "@donordesk/domain/contexts/collection/index.js";
import { newIdempotencyKey } from "@/lib/shared/create-retry";
import { enqueue, flushQueue, MAX_QUEUED_FILE_BYTES, namedPlaceholders, readQueue, sendWithFiles, updateQueued, type KeyValueStore, type QueuedAnswer, type SendDeps, type UploadOutcome } from "../domain/collect-queue";
import { indexedDbBlobStore } from "../infrastructure/collect-blob-store";
import { FormFiller } from "./filler/FormFiller";
import { useI18n } from "@/features/i18n/presentation/I18nProvider";
import { LocaleSwitcher } from "@/features/i18n/presentation/LocaleSwitcher";

/** The public form. Each answer carries its own id, kept until it is sent, so a repeated send after a bad connection is stored once. */
const phoneStore = (): KeyValueStore | null => { try { return typeof window === "undefined" ? null : window.localStorage; } catch { return null; } };
const postAnswers = (token: string, item: Pick<QueuedAnswer, "id" | "answers" | "submitterName">) =>
  fetch(`/api/collect/${encodeURIComponent(token)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: item.id, answers: item.answers, ...(item.submitterName ? { submitterName: item.submitterName } : {}) }) });
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const blobKey = (token: string, placeholder: string): string => `${token}/${placeholder}`;
/** A file the phone holds until there is a signal: where it was taken, and its bytes. */
interface HeldFile { name: string; type: string; blob: Blob }
const newPlaceholder = (): string => `held-${newIdempotencyKey().replace(/[^A-Za-z0-9]/g, "").slice(0, 20).padEnd(8, "0")}`;

export function PublicCollectForm({ token, fields, definition }: { token: string; fields: ReadonlyArray<FormField>; definition?: { constraints?: ReadonlyArray<never>; languages?: ReadonlyArray<string> } }) {
  const key = useRef(newIdempotencyKey());
  const { t } = useI18n();
  // Files taken with no signal for the form being filled, by the placeholder the answers hold; and what was already uploaded for them.
  const held = useRef<Record<string, HeldFile>>({});
  const uploadedNow = useRef<Record<string, string>>({});
  // Answers kept on this phone while there is no signal (Phase 74.14, photos 74.14b) are sent when it comes back, each under its own id so a repeat stores once.
  const [waiting, setWaiting] = useState(0);
  const [waitingFiles, setWaitingFiles] = useState(0);
  const refreshWaiting = useCallback(() => {
    const q = readQueue(phoneStore(), token);
    setWaiting(q.length);
    setWaitingFiles(q.reduce((n, i) => n + (i.files ?? []).filter((f) => !i.uploaded?.[f.placeholder]).length, 0));
  }, [token]);
  const upload = useCallback(async (file: File): Promise<UploadOutcome> => {
    const body = new FormData();
    body.set("file", file);
    try {
      const response = await fetch(`/api/collect/${encodeURIComponent(token)}/files`, { method: "POST", body });
      const json = (await response.json().catch(() => null)) as { id?: string; title?: string; detail?: string } | null;
      if (response.ok && json?.id) return { kind: "OK", id: json.id };
      return response.status >= 500 ? { kind: "OFFLINE" } : { kind: "REFUSED", status: response.status, ...(json?.detail ?? json?.title ? { message: json?.detail ?? json?.title } : {}) };
    } catch { return { kind: "OFFLINE" }; }
  }, [token]);
  const depsFor = useCallback((onPost?: (r: Response) => void, memory?: Record<string, HeldFile>): SendDeps => ({
    blob: async (ph) => memory?.[ph]?.blob ?? indexedDbBlobStore.get(blobKey(token, ph)),
    upload,
    post: async (item) => { try { const r = await postAnswers(token, item); onPost?.(r); return r.ok ? "SENT" : r.status >= 500 ? "OFFLINE" : "REFUSED"; } catch { return "OFFLINE"; } },
    progress: (item) => { if (memory) uploadedNow.current = { ...(item.uploaded ?? {}) }; else updateQueued(phoneStore(), token, item); },
  }), [token, upload]);
  const flush = useCallback(async () => {
    await flushQueue(phoneStore(), token, async (item) => {
      const outcome = await sendWithFiles(item, depsFor());
      if (outcome === "SENT" && item.files?.length) await indexedDbBlobStore.remove(item.files.map((f) => blobKey(token, f.placeholder)));
      return outcome;
    });
    refreshWaiting();
  }, [token, depsFor, refreshWaiting]);
  useEffect(() => {
    refreshWaiting();
    void flush();
    window.addEventListener("online", flush);
    return () => window.removeEventListener("online", flush);
  }, [token, flush, refreshWaiting]);
  const plural = (n: number, one: string, many: string): string => (n === 1 ? one : many);
  return (
    <>
    {waiting > 0 && <p role="status" className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200" data-testid="collect-waiting">{waiting === 1 ? "1 set of answers is saved on this phone and will be sent when there is a signal." : `${waiting} sets of answers are saved on this phone and will be sent when there is a signal.`}{waitingFiles > 0 && ` ${waitingFiles} ${plural(waitingFiles, "photo or file goes", "photos or files go")} with ${plural(waitingFiles, "it", "them")}.`}</p>}
    <div className="mb-4 flex justify-end"><LocaleSwitcher /></div>
    <FormFiller
      fields={fields}
      definition={definition as never}
      withName
      uploadFile={async (file, fieldKey) => {
        const sent = await upload(file);
        if (sent.kind === "OK") return { ok: true, id: sent.id, name: file.name };
        if (sent.kind === "REFUSED") {
          return { ok: false, message: sent.status === 404 ? t("collect.linkGone") : sent.message ?? t("collect.sendFailed") };
        }
        // No signal: keep the photo on this phone; it goes up with the answers when there is a signal.
        void fieldKey;
        if (file.size > MAX_FILE_BYTES) return { ok: false, message: t("form.fileTooBig") };
        if (typeof indexedDB === "undefined") return { ok: false, message: t("collect.noConnection") };
        const waitingBytes = await indexedDbBlobStore.bytesUnder(`${token}/`);
        const heldBytes = Object.values(held.current).reduce((n, f) => n + f.blob.size, 0);
        if (waitingBytes + heldBytes + file.size > MAX_QUEUED_FILE_BYTES) return { ok: false, message: t("collect.phoneFull") };
        const placeholder = newPlaceholder();
        held.current = { ...held.current, [placeholder]: { name: file.name, type: file.type, blob: file } };
        return { ok: true, id: placeholder, name: file.name };
      }}
      submitLabel={t("form.sendMyAnswers")}
      onSubmit={async (answers, { submitterName }) => {
        const id = key.current.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 60).padEnd(8, "0");
        const named = namedPlaceholders(answers, Object.keys(held.current));
        const files = named.map((placeholder) => ({ placeholder, name: held.current[placeholder]!.name, type: held.current[placeholder]!.type }));
        const item: QueuedAnswer = { id, answers, ...(submitterName ? { submitterName } : {}), savedAt: new Date().toISOString(), ...(files.length ? { files, uploaded: { ...uploadedNow.current } } : {}) };
        const kept = (): QueuedAnswer => (files.length ? { ...item, uploaded: { ...uploadedNow.current } } : item);
        let last: Response | null = null;
        const outcome = await sendWithFiles(item, depsFor((r) => { last = r; }, held.current));
        if (outcome === "SENT") { key.current = newIdempotencyKey(); held.current = {}; uploadedNow.current = {}; return { ok: true }; }
        if (outcome === "REFUSED") {
          const r = last as Response | null;
          if (r?.status === 404) return { ok: false, message: t("collect.linkGone") };
          const problem = (await r?.json().catch(() => null)) as { title?: string; detail?: string } | null;
          return { ok: false, message: problem?.detail ?? problem?.title ?? t("collect.sendFailed") };
        }
        // No signal: keep the answers, and any photos, on the phone under the same id and say so.
        const stored = await Promise.all(files.map((f) => indexedDbBlobStore.put(blobKey(token, f.placeholder), held.current[f.placeholder]!.blob)));
        if (stored.every(Boolean) && enqueue(phoneStore(), token, kept())) {
          key.current = newIdempotencyKey(); held.current = {}; uploadedNow.current = {};
          refreshWaiting();
          return { ok: true };
        }
        await indexedDbBlobStore.remove(files.map((f) => blobKey(token, f.placeholder)));
        return { ok: false, message: t(files.length ? "collect.phoneFull" : "collect.noConnection") };
      }}
    />
    </>
  );
}
