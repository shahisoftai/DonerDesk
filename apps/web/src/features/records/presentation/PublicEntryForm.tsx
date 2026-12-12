"use client";

import { useRef } from "react";
import type { FormField } from "@donordesk/domain/contexts/collection/index.js";
import { newIdempotencyKey } from "@/lib/shared/create-retry";
import { FormFiller } from "@/features/collection/presentation/filler/FormFiller";

/** The public list form. Each send carries its own id, kept until it is sent, so a repeat after a bad connection is stored once. */
export function PublicEntryForm({ token, fields }: { token: string; fields: ReadonlyArray<FormField> }) {
  const key = useRef(newIdempotencyKey());
  return (
    <FormFiller
      fields={fields}
      submitLabel="Send"
      onSubmit={async (answers) => {
        try {
          const entryId = key.current.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 60).padEnd(8, "0");
          const r = await fetch(`/api/entries/${encodeURIComponent(token)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ answers, entryId }) });
          if (r.ok) { key.current = newIdempotencyKey(); return { ok: true }; }
          const j = (await r.json().catch(() => null)) as { detail?: string; title?: string } | null;
          return { ok: false, message: r.status === 404 ? "This link is no longer available." : j?.detail ?? j?.title ?? "It could not be sent. Check the answers and try again." };
        } catch { return { ok: false, message: "There is no connection. Try again when you are online." }; }
      }}
    />
  );
}
