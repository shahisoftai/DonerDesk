"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { applyTemplateAction } from "@/lib/actions/lists-more";
import { useActionState } from "@/lib/client/action-state";
import { Button } from "@/components/ui/Button";

import { Tx } from "@/components/i18n/Tx";
export interface StarterSet { key: string; name: string; about: string; lists: string[] }

/** Ready-made sets of lists. Each makes its lists in order, with the choosing from each other already set up. Nothing is made until you press the button. */
export function StarterSets({ sets }: { sets: StarterSet[] }) {
  const router = useRouter();
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const action = useActionState();
  const make = async (key: string) => { setBusyKey(key); const r = await action.run(() => applyTemplateAction(key)); setBusyKey(null); if (r) { router.refresh(); } };
  return (
    <section className="space-y-3" aria-label="Start from a ready-made set">
      <h2 className="section-title"><Tx s="Start from a ready-made set" /></h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sets.map((s) => (
          <li key={s.key} className="card flex flex-col justify-between gap-3 p-4">
            <div><p className="font-semibold">{s.name}</p><p className="mt-1 text-sm text-muted">{s.about}</p><p className="mt-1 text-xs text-muted">Makes: {s.lists.join(", ")}</p></div>
            <Button type="button" variant="secondary" size="sm" disabled={action.busy} onClick={() => make(s.key)}>{busyKey === s.key ? "Making…" : "Use this set"}</Button>
          </li>
        ))}
      </ul>
      {action.error && <p className="text-sm text-danger" role="alert">{action.error}</p>}
    </section>
  );
}
