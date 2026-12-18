"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormField } from "@donordesk/domain/contexts/collection/index.js";
import { retireEntryAction, saveEntryAction } from "@/lib/actions/lists";
import { restoreVersionAction, reviewEntryAction } from "@/lib/actions/lists-more";
import { ENTRY_REVIEW_MOVES, type EntryReviewMove } from "@donordesk/domain/contexts/records/index.js";
import { Input } from "@/components/ui/Input";
import { useActionState } from "@/lib/client/action-state";
import type { EntryDetail, HistoryView, ListView } from "@/lib/server/schemas-lists";
import { Button } from "@/components/ui/Button";
import { FormFiller } from "@/features/collection/presentation/filler/FormFiller";
import { chooseFromOnline } from "@/features/collection/presentation/filler/choose-from";
import { cellText } from "../domain/entry-cells";
import { historyLines } from "../domain/history-lines";

import { Tx } from "@/components/i18n/Tx";
/**
 * One entry (Phase 72): its answers, what points at it ("12 visits"), its history, and retire / restore. Editing opens the list's
 * own form with the answers filled in; a save quotes the version it started from.
 */
export function EntryDetailView({ list, detail, history, labels, canEnter, canReview, canDesign }: { list: ListView; detail: EntryDetail; history: HistoryView; labels: Record<string, string>; canEnter: boolean; canReview: boolean; canDesign: boolean }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const action = useActionState();
  const [reason, setReason] = useState("");
  const REVIEW_WORDS: Record<string, string> = { DRAFT: "Draft", SUBMITTED: "Handed in for review", APPROVED: "Approved", RETURNED: "Sent back" };
  const fields = list.definition.fields as unknown as FormField[];
  const e = detail.entry;
  const moves = (Object.entries(ENTRY_REVIEW_MOVES) as Array<[EntryReviewMove, (typeof ENTRY_REVIEW_MOVES)[EntryReviewMove]]>).filter(([, d]) => e.reviewState && d.from.includes(e.reviewState) && (!d.needsReviewer || canReview));
  const noun = list.noun || "entry";
  const retired = e.state === "RETIRED";

  return (
    <div className="space-y-8">
      {retired && <p className="rounded-md border border-warning/40 bg-warning/10 p-3 text-sm"><Tx s="This {noun} is retired: it is not offered when choosing, and everything that points at it still does." v={{ noun }} /></p>}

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
          <Button type="button" variant="ghost" onClick={() => setEditing(false)}><Tx s="Cancel" /></Button>
        </section>
      ) : (
        <section aria-label="Answers" className="space-y-3">
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[14rem_1fr]">
            {fields.filter((f) => f.type !== "SECTION" && f.type !== "NOTE").map((f) => (
              <div key={f.key} className="contents">
                <dt className="text-sm font-medium text-muted">{f.label}</dt>
                <dd className="text-sm">{cellText(f, e.values[f.key], labels) || <span className="text-muted"><Tx s="Not answered" /></span>}</dd>
              </div>
            ))}
          </dl>
          {canEnter && !retired && <Button type="button" onClick={() => setEditing(true)}><Tx s="Change" /></Button>}
        </section>
      )}

      {list.review && e.reviewState && (
        <section aria-label="Review" className="space-y-2">
          <h2 className="section-title"><Tx s="Review" /></h2>
          <p className="text-sm">{REVIEW_WORDS[e.reviewState]}</p>
          {canEnter && moves.length > 0 && !retired && (
            <div className="flex flex-wrap items-center gap-2">
              {moves.some(([, d]) => d.reason) && <Input aria-label="Why" value={reason} onChange={(ev) => setReason(ev.target.value)} placeholder="Why (needed to send back or reopen)" />}
              {moves.map(([m, d]) => <Button key={m} type="button" variant={m === "APPROVE" ? "primary" : "secondary"} size="sm" disabled={action.busy} onClick={async () => { if (await action.run(() => reviewEntryAction(e.id, { move: m, ...(d.reason ? { reason } : {}) }))) { setReason(""); router.refresh(); } }}>{d.word}</Button>)}
            </div>
          )}
        </section>
      )}

      <section aria-label="Linked entries" className="space-y-2">
        <h2 className="section-title"><Tx s="Linked" /></h2>
        {detail.linked.length === 0 ? <p className="text-sm text-muted"><Tx s="Nothing points at this {noun} yet." v={{ noun }} /></p> : (
          <ul className="space-y-1 text-sm">
            {detail.linked.map((l) => <li key={`${l.listId}${l.path}`}><Link className="link" href={`/lists/${l.listId}`}><Tx s="{count} in {listName}" v={{ count: l.count, listName: l.listName }} /></Link></li>)}
          </ul>
        )}
      </section>

      <section aria-label="History" className="space-y-2">
        <h2 className="section-title"><Tx s="History" /></h2>
        <ol className="space-y-1 text-sm">{historyLines(history, fields).map((line, i) => (
          <li key={i} className="flex flex-wrap items-center gap-2">{line}
            {canEnter && !retired && history[i] && history[i]!.version < e.version && !history[i]!.changes.some((c) => c.path.startsWith("_")) && (
              <Button type="button" size="sm" variant="ghost" disabled={action.busy} onClick={async () => { if (await action.run(() => restoreVersionAction(e.id, history[i]!.version))) router.refresh(); }}><Tx s="Go back to this version" /></Button>
            )}
          </li>
        ))}</ol>
        {(canDesign || canReview) && <a className="link text-sm" href={`/api/lists/entries/${e.id}/history`}><Tx s="Download the history" /></a>}
      </section>

      {canEnter && (
        <section className="space-y-2">
          {action.error && <p className="text-sm text-danger" role="alert">{action.error}</p>}
          <Button type="button" variant="secondary" disabled={action.busy} onClick={async () => { if (await action.run(() => retireEntryAction(e.id, !retired))) router.refresh(); }}>
            {retired ? `Restore this ${noun}` : `Retire this ${noun}`}
          </Button>
          {!retired && <p className="text-xs text-muted"><Tx s="Retiring keeps its history and every link to it. It can be restored at any time." /></p>}
        </section>
      )}
    </div>
  );
}
