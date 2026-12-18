"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { mergeEntriesAction, scanDuplicatesAction } from "@/lib/actions/lists-more";
import { useActionState } from "@/lib/client/action-state";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";

import { Tx } from "@/components/i18n/Tx";
interface Group { key: string; entries: Array<{ id: string; label: string }> }

/** Find entries that look the same and merge them. Nothing is merged by looking; the kept entry gains any answer it lacks, and what pointed at the other now points at it. */
export function DuplicatesTool({ listId, questions, noun }: { listId: string; questions: Array<{ key: string; label: string }>; noun: string }) {
  const router = useRouter();
  const [chosen, setChosen] = useState<string[]>(questions[0] ? [questions[0].key] : []);
  const [groups, setGroups] = useState<Group[] | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const action = useActionState();

  const scan = async () => { setMessage(null); const r = await action.run(() => scanDuplicatesAction(listId, chosen)); if (r) setGroups(r as Group[]); };
  const merge = async (keepId: string, otherId: string) => {
    const r = await action.run(() => mergeEntriesAction(listId, keepId, otherId));
    if (r && typeof r === "object") {
      const x = r as { filled: string[]; clashes: string[]; repointed: number };
      setMessage(`Merged. ${x.filled.length} answer(s) filled in, ${x.repointed} link(s) moved${x.clashes.length ? `; ${x.clashes.length} answer(s) differed and the kept ${noun}'s were kept` : ""}.`);
      await scan(); router.refresh();
    }
  };

  return (
    <div className="space-y-4">
      <fieldset className="space-y-2"><legend className="text-sm font-medium"><Tx s="Two entries are the same when these answers match" /></legend>
        {questions.map((q) => <label key={q.key} className="flex items-center gap-2 text-sm"><Checkbox checked={chosen.includes(q.key)} onChange={(e) => setChosen((c) => (e.target.checked ? [...c, q.key] : c.filter((k) => k !== q.key)))} /> {q.label}</label>)}
      </fieldset>
      <Button type="button" variant="secondary" disabled={chosen.length === 0 || action.busy} onClick={scan}><Tx s="Look for duplicates" /></Button>
      {action.error && <p className="text-sm text-danger" role="alert">{action.error}</p>}
      {message && <p className="text-sm" role="status">{message}</p>}
      {groups && groups.length === 0 && <p className="text-sm text-muted"><Tx s="No duplicates found." /></p>}
      {groups?.map((g) => (
        <section key={g.key} className="card space-y-2 p-3 text-sm" aria-label="Duplicates">
          {g.entries.map((e, i) => (
            <div key={e.id} className="flex flex-wrap items-center justify-between gap-2">
              <span>{e.label}{i === 0 ? " (oldest)" : ""}</span>
              {i > 0 && <Button type="button" size="sm" variant="secondary" disabled={action.busy} onClick={() => merge(g.entries[0]!.id, e.id)}><Tx s="Merge into the oldest" /></Button>}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
