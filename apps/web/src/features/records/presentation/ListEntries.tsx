"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormField } from "@donordesk/domain/contexts/collection/index.js";
import { saveEntryAction } from "@/lib/actions/lists";
import type { EntryView, ListView } from "@/lib/server/schemas-lists";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { FormFiller } from "@/features/collection/presentation/filler/FormFiller";
import { chooseFromOnline } from "@/features/collection/presentation/filler/choose-from";
import { cellText } from "../domain/entry-cells";

import { Tx } from "@/components/i18n/Tx";
/**
 * A list's entries (Phase 72): a table with search, and "Add" opening the list's own form in place. A refused save (a repeat, a
 * chosen entry that no longer exists) is said in the list's own words by the engine.
 */
export function ListEntries({ list, entries, total, search, labels, canEnter }: {
  list: ListView; entries: EntryView[]; total: number; search: string; labels: Record<string, string>; canEnter: boolean;
}) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [round, setRound] = useState(0);
  const [words, setWords] = useState(search);
  const fields = list.definition.fields as unknown as FormField[];
  const shown = fields.filter((f) => f.type !== "REPEAT" && f.type !== "GRID" && f.type !== "SECTION" && f.type !== "NOTE").slice(0, 5);
  const noun = list.noun || "entry";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); router.push(`/lists/${list.id}${words.trim() ? `?q=${encodeURIComponent(words.trim())}` : ""}`); }}>
          <Input value={words} onChange={(e) => setWords(e.target.value)} placeholder={`Search ${list.name.toLowerCase()}`} aria-label={`Search ${list.name}`} />
          <Button type="submit" variant="secondary"><Tx s="Search" /></Button>
        </form>
        {canEnter && !adding && <Button type="button" onClick={() => setAdding(true)}><Tx s="Add a {noun}" v={{ noun }} /></Button>}
      </div>

      {adding && (
        <section className="card space-y-3 p-4" aria-label={`New ${noun}`}>
          <h2 className="section-title"><Tx s="New {noun}" v={{ noun }} /></h2>
          <FormFiller
            key={round}
            fields={fields}
            definition={{ ...(list.definition as object) } as never}
            chooseFrom={chooseFromOnline}
            submitLabel={`Save the ${noun}`}
            onSubmit={async (answers) => {
              const r = await saveEntryAction(list.id, { answers, via: "FORM" });
              if (!r.ok) return { ok: false, message: r.error.message };
              setRound((n) => n + 1);
              router.refresh();
              return { ok: true };
            }}
          />
          <Button type="button" variant="ghost" onClick={() => setAdding(false)}><Tx s="Close" /></Button>
        </section>
      )}

      {entries.length === 0 ? (
        <p className="text-sm text-muted">{search ? "Nothing matches these words." : `No ${list.name.toLowerCase()} yet.`}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border text-start">{shown.map((f) => <th key={f.key} className="py-2 pe-4 text-start font-medium">{f.label}</th>)}</tr></thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.id} className="border-b border-border/60">
                  {shown.map((f, i) => (
                    <td key={f.key} className="py-2 pe-4">
                      {i === 0 ? <Link className="link" href={`/list-entries/${e.id}`}>{cellText(f, e.values[f.key], labels) || e.label}</Link> : cellText(f, e.values[f.key], labels)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-muted"><Tx s="Showing {length} of {total}." v={{ length: entries.length, total }} /></p>
        </div>
      )}
    </div>
  );
}
