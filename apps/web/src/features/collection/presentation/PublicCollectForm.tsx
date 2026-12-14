"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FormField } from "@donordesk/domain/contexts/collection/index.js";
import { newIdempotencyKey } from "@/lib/shared/create-retry";
import { enqueue, flushQueue, readQueue, type KeyValueStore, type QueuedAnswer } from "../domain/collect-queue";
import { FormFiller } from "./filler/FormFiller";
import { useI18n } from "@/features/i18n/presentation/I18nProvider";
import { LocaleSwitcher } from "@/features/i18n/presentation/LocaleSwitcher";

/** The public form. Each answer carries its own id, kept until it is sent, so a repeated send after a bad connection is stored once. */
const phoneStore = (): KeyValueStore | null => { try { return typeof window === "undefined" ? null : window.localStorage; } catch { return null; } };
const postAnswers = (token: string, item: Pick<QueuedAnswer, "id" | "answers" | "submitterName">) =>
  fetch(`/api/collect/${encodeURIComponent(token)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: item.id, answers: item.answers, ...(item.submitterName ? { submitterName: item.submitterName } : {}) }) });

export function PublicCollectForm({ token, fields, definition }: { token: string; fields: ReadonlyArray<FormField>; definition?: { constraints?: ReadonlyArray<never>; languages?: ReadonlyArray<string> } }) {
  const key = useRef(newIdempotencyKey());
  const { t } = useI18n();
  // Answers kept on this phone while there is no signal (Phase 74.14) are sent when it comes back, each under its own id so a repeat stores once.
  const [waiting, setWaiting] = useState(0);
  const flush = useCallback(async () => {
    const result = await flushQueue(phoneStore(), token, async (item) => {
      try { const r = await postAnswers(token, item); return r.ok ? "SENT" : r.status >= 500 ? "OFFLINE" : "REFUSED"; } catch { return "OFFLINE"; }
    });
    setWaiting(result.waiting);
  }, [token]);
  useEffect(() => {
    setWaiting(readQueue(phoneStore(), token).length);
    void flush();
    window.addEventListener("online", flush);
    return () => window.removeEventListener("online", flush);
  }, [token, flush]);
  return (
    <>
    {waiting > 0 && <p role="status" className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-200" data-testid="collect-waiting">{waiting === 1 ? "1 set of answers is saved on this phone and will be sent when there is a signal." : `${waiting} sets of answers are saved on this phone and will be sent when there is a signal.`}</p>}
    <div className="mb-4 flex justify-end"><LocaleSwitcher /></div>
    <FormFiller
      fields={fields}
      definition={definition as never}
      withName
      uploadFile={async (file) => {
        const body = new FormData();
        body.set("file", file);
        try {
          const response = await fetch(`/api/collect/${encodeURIComponent(token)}/files`, { method: "POST", body });
          const json = (await response.json().catch(() => null)) as { id?: string; name?: string; title?: string; detail?: string } | null;
          if (response.ok && json?.id) return { ok: true, id: json.id, name: json.name ?? file.name };
          return { ok: false, message: response.status === 404 ? t("collect.linkGone") : json?.detail ?? json?.title ?? t("collect.sendFailed") };
        } catch {
          return { ok: false, message: t("collect.noConnection") };
        }
      }}
      submitLabel={t("form.sendMyAnswers")}
      onSubmit={async (answers, { submitterName }) => {
        try {
          const id = key.current.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 60).padEnd(8, "0");
          const response = await postAnswers(token, { id, answers, ...(submitterName ? { submitterName } : {}) });
          if (response.ok) { key.current = newIdempotencyKey(); return { ok: true }; }
          if (response.status === 404) return { ok: false, message: t("collect.linkGone") };
          const problem = (await response.json().catch(() => null)) as { title?: string; detail?: string } | null;
          return { ok: false, message: problem?.detail ?? problem?.title ?? t("collect.sendFailed") };
        } catch {
          // No signal: keep the answers on the phone under the same id and say so; photos need a signal, the rest waits.
          const id = key.current.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 60).padEnd(8, "0");
          if (enqueue(phoneStore(), token, { id, answers, ...(submitterName ? { submitterName } : {}), savedAt: new Date().toISOString() })) {
            key.current = newIdempotencyKey();
            setWaiting(readQueue(phoneStore(), token).length);
            return { ok: true };
          }
          return { ok: false, message: t("collect.noConnection") };
        }
      }}
    />
    </>
  );
}
