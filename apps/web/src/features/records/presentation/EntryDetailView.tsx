"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormField } from "@donordesk/domain/contexts/collection/index.js";
import { retireEntryAction, saveEntryAction } from "@/lib/actions/lists";
import { useActionState } from "@/lib/client/action-state";
import type { EntryDetail, HistoryView, ListView } from "@/lib/server/schemas-lists";
import { Button } from "@/components/ui/Button";
import { FormFiller } from "@/features/collection/presentation/filler/FormFiller";
import { chooseFromOnline } from "@/features/collection/presentation/filler/choose-from";
import { cellText } from "../domain/entry-cells";
import { historyLines } from "../domain/history-lines";

/**
 * One entry (Phase 72): its answers, what points at it ("12 visits"), its history, and retire / restore. Editing opens the list's
 * own form with the answers filled in; a save quotes the version it started from.
 */
export function EntryDetailView({ list, detail, history, labels, canEnter }: { list: ListView; detail: EntryDetail; history: HistoryView; labels: Record<string, string>; canEnter: boolean }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const action = useActionState();
  const fields = list.definition.fields as unknown as FormField[];
  const e = detail.entry;
  const noun = list.noun || "entry";
  const retired = e.state === "RETIRED";

  return (
    <div className="space-y-8">
      {retired && <p className="rounded-md border border-warning/40 bg-warning/10 p-3 text-sm">This {noun} is retired: it is not offered when choosing, and everything that points at it still does.</p>}

      {editing ? (
        <section className="card space-y-3 p-4" aria-label={`Change this ${noun}`}>
          <FormFiller
            fields={fields}
            definition={{ ...(list.definition as object) } as never}
            initialAnswers={e.values}
            chooseFrom={chooseFromOnline}
            submitLabel="Save changes"
            onSubmit={async (answers) => {
              const r = await saveEntryAction(list.id, { entryId: e.id, expectedVersion: e.version, answers, via: "FORM" });
              if (!r.ok) return { ok: false, message: r.error.message };
              setEditing(false);
              router.refresh();
              return { ok: true };
            }}
          />
          <Button type="button" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
        </section>
      ) : (
        <section aria-label="Answers" className="space-y-3">
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[14rem_1fr]">
            {fields.filter((f) => f.type !== "SECTION" && f.type !== "NOTE").map((f) => (
              <div key={f.key} className="contents">
                <dt className="text-sm font-medium text-muted">{f.label}</dt>
                <dd className="text-sm">{cellText(f, e.values[f.key], labels) || <span className="text-muted">Not answered</span>}</dd>
              </div>
            ))}
          </dl>
          {canEnter && !retired && <Button type="button" onClick={() => setEditing(true)}>Change</Button>}
        </section>
      )}

      <section aria-label="Linked entries" className="space-y-2">
        <h2 className="section-title">Linked</h2>
        {detail.linked.length === 0 ? <p className="text-sm text-muted">Nothing points at this {noun} yet.</p> : (
          <ul className="space-y-1 text-sm">
            {detail.linked.map((l) => <li key={`${l.listId}${l.path}`}><Link className="link" href={`/lists/${l.listId}`}>{l.count} in {l.listName}</Link></li>)}
          </ul>
        )}
      </section>

      <section aria-label="History" className="space-y-2">
        <h2 className="section-title">History</h2>
        <ol className="space-y-1 text-sm">{historyLines(history, fields).map((line, i) => <li key={i}>{line}</li>)}</ol>
      </section>

      {canEnter && (
        <section className="space-y-2">
          {action.error && <p className="text-sm text-danger" role="alert">{action.error}</p>}
          <Button type="button" variant="secondary" disabled={action.busy} onClick={async () => { if (await action.run(() => retireEntryAction(e.id, !retired))) router.refresh(); }}>
            {retired ? `Restore this ${noun}` : `Retire this ${noun}`}
          </Button>
          {!retired && <p className="text-xs text-muted">Retiring keeps its history and every link to it. It can be restored at any time.</p>}
        </section>
      )}
    </div>
  );
}
