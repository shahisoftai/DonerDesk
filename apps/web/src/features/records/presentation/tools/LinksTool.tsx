"use client";

import { useEffect, useState } from "react";
import { createLinkAction, listLinksAction, revokeLinkAction } from "@/lib/actions/lists-more";
import { useActionState } from "@/lib/client/action-state";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";

import { Tx } from "@/components/i18n/Tx";
interface Link { id: string; label: string; expiresAt: string; revokedAt?: string }

/** A public link lets people with no account add entries (only the questions that can be asked in public). The address is shown once; only a hash is kept. */
export function LinksTool({ listId }: { listId: string }) {
  const [links, setLinks] = useState<Link[]>([]);
  const [label, setLabel] = useState("");
  const [days, setDays] = useState("30");
  const [fresh, setFresh] = useState<string | null>(null);
  const action = useActionState();
  const reload = () => listLinksAction(listId).then((r) => { if (r.ok) setLinks(r.value as Link[]); });
  useEffect(() => { void reload(); }, [listId]); // eslint-disable-line react-hooks/exhaustive-deps

  const make = async () => { const r = await action.run(() => createLinkAction(listId, label, Number(days) || 30)); if (r && typeof r === "object") { setFresh(`${window.location.origin}/add/${(r as { token: string }).token}`); setLabel(""); await reload(); } };

  return (
    <div className="space-y-4">
      {fresh && <p className="break-all rounded-md border border-border p-3 text-sm" role="status"><Tx s="Copy this address now; it is not shown again:" />{" "}<strong>{fresh}</strong></p>}
      {links.length === 0 ? <p className="text-sm text-muted"><Tx s="No links yet." /></p> : (
        <ul className="space-y-2 text-sm">{links.map((l) => <li key={l.id} className="flex items-center justify-between gap-2"><span>{l.label} — {l.revokedAt ? "stopped" : `until ${new Date(l.expiresAt).toLocaleDateString()}`}</span>{!l.revokedAt && <Button type="button" size="sm" variant="ghost" onClick={async () => { await revokeLinkAction(l.id); await reload(); }}><Tx s="Stop" /></Button>}</li>)}</ul>
      )}
      <div className="grid gap-3 sm:grid-cols-[1fr_8rem_auto] sm:items-end">
        <Field label="Name of the link"><Input value={label} onChange={(e) => setLabel(e.target.value)} /></Field>
        <Field label="Days it lasts"><Input inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value)} /></Field>
        <Button type="button" disabled={action.busy} onClick={make}><Tx s="Make a link" /></Button>
      </div>
      {action.error && <p className="text-sm text-danger" role="alert">{action.error}</p>}
    </div>
  );
}
