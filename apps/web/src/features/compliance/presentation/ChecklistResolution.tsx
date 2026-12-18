"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { resolveChecklistItemAction } from "@/lib/actions/compliance";
import { useActionState } from "@/lib/client/action-state";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/feedback/Toast";

import { Tx } from "@/components/i18n/Tx";
type Decision = "RESOLVE" | "ACCEPT_RISK" | "NOT_APPLICABLE" | "START";

export function ChecklistResolution({ itemId, severity }: { itemId: string; severity: string }) {
  const router = useRouter();
  const actionState = useActionState();
  const [decision, setDecision] = useState<Decision | null>(null);
  const [notes, setNotes] = useState("");
  const [localNoteError, setLocalNoteError] = useState<string | undefined>();
  const toast = useToast();

  const highRisk = severity === "HIGH" || severity === "CRITICAL";

  function begin(d: Decision) {
    setDecision(d);
    setNotes("");
    setLocalNoteError(undefined);
  }

  async function submit() {
    if (!decision) return;
    const trimmed = notes.trim();
    if (decision !== "START" && !trimmed) {
      setLocalNoteError("A note is required to record how this item was resolved.");
      return;
    }
    setLocalNoteError(undefined);
    const result = await actionState.run(() => resolveChecklistItemAction(itemId, decision, trimmed || undefined));
    if (result !== undefined) {
      setDecision(null);
      router.refresh();
      // One step, and reversible: the decision can be taken back from the toast.
      if (decision !== "START") {
        toast.push({
          title: decision === "RESOLVE" ? "Resolved" : decision === "ACCEPT_RISK" ? "Risk accepted" : "Marked not applicable",
          tone: "success",
          durationMs: 12_000,
          action: {
            label: "Undo",
            onAction: () => {
              void resolveChecklistItemAction(itemId, "REOPEN").then((undone) => {
                if (!undone.ok) toast.push({ title: "Could not undo", description: undone.error.message, tone: "danger" });
                router.refresh();
              });
            },
          },
        });
      }
    }
  }

  return (
    <div className="mt-2">
      {!decision && (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => begin("START")}><Tx s="Start" /></Button>
          <Button size="sm" onClick={() => begin("RESOLVE")}><Tx s="Resolve" /></Button>
          <Button size="sm" variant="secondary" onClick={() => begin("ACCEPT_RISK")}><Tx s="Accept risk" /></Button>
          <Button size="sm" variant="secondary" onClick={() => begin("NOT_APPLICABLE")}><Tx s="Not applicable" /></Button>
        </div>
      )}

      {decision && (
        <div className="mt-3 space-y-3 rounded-lg border border-slate-200 p-3 dark:border-white/10">
          <Field
            label="Note"
            htmlFor={`note-${itemId}`}
            error={localNoteError ?? actionState.fields?.notes?.[0]}
            description={decision === "START" ? "Optional — record why you are starting work on this item." : "Record how this item was resolved."}
          >
            <Textarea dictate
              id={`note-${itemId}`}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              invalid={Boolean(localNoteError ?? actionState.fields?.notes)}
              maxLength={2000}
              rows={2}
            />
          </Field>

          {decision !== "START" && (
            <div className="space-y-2">
              {decision === "ACCEPT_RISK" && highRisk && (
                <p className="text-sm text-slate-700 dark:text-slate-200"><Tx s="This accepts a high-severity risk. Confirm you have the authority to do so." /></p>
              )}
              <div className="flex gap-2">
                <Button size="sm" variant={decision === "ACCEPT_RISK" ? "secondary" : "primary"} onClick={submit} pending={actionState.busy}><Tx s="Confirm" /></Button>
                <Button size="sm" variant="secondary" onClick={() => setDecision(null)} disabled={actionState.busy}><Tx s="Cancel" /></Button>
              </div>
            </div>
          )}

          {decision === "START" && (
            <Button size="sm" onClick={submit} pending={actionState.busy}><Tx s="Start work" /></Button>
          )}
        </div>
      )}

      {actionState.error && (
        <p role="alert" className="mt-2 text-sm font-medium text-danger-700 dark:text-danger-400">
          {actionState.error}
        </p>
      )}
    </div>
  );
}
