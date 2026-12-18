"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cancelInvitationAction } from "@/lib/actions/team";
import { useActionState } from "@/lib/client/action-state";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import type { PendingInvitation } from "@/lib/server/schemas";
import { Badge } from "@/components/data/Badge";
import { Button } from "@/components/ui/Button";
import { ROLE_LABEL } from "@/lib/labels";
import { formatDate } from "@/lib/shared/dates";

import { Tx } from "@/components/i18n/Tx";
/** People invited who have not joined yet, each with the link to send them again. */
export function PendingInvitations({ invitations }: { invitations: PendingInvitation[] }) {
  const [copied, setCopied] = useState<string | null>(null);
  const router = useRouter();
  const state = useActionState();
  const [cancelling, setCancelling] = useState<PendingInvitation | null>(null);

  async function copy(invitation: PendingInvitation) {
    const link = `${window.location.origin}${invitation.acceptPath}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(invitation.id);
      setTimeout(() => setCopied((c) => (c === invitation.id ? null : c)), 2000);
    } catch {
      window.prompt("Copy this link and send it to the invitee:", link);
    }
  }

  return (
    <section aria-labelledby="pending-invitations-title" className="space-y-2">
      <h2 id="pending-invitations-title" className="text-sm font-medium text-slate-700 dark:text-slate-200"><Tx s="Invited, not joined yet ({length})" v={{ length: invitations.length }} /></h2>
      <div className="table-shell">
        <table className="w-full text-sm">
          <thead className="thead">
            <tr>
              <th className="px-3 py-2 text-left"><Tx s="Email" /></th>
              <th className="px-3 py-2 text-left"><Tx s="Role" /></th>
              <th className="px-3 py-2 text-left"><Tx s="Link" /></th>
              <th className="px-3 py-2 text-right"><Tx s="Actions" /></th>
            </tr>
          </thead>
          <tbody>
            {invitations.map((inv) => (
              <tr key={inv.id} className="trow">
                <td className="px-3 py-2">{inv.email}</td>
                <td className="px-3 py-2">{ROLE_LABEL[inv.role as keyof typeof ROLE_LABEL] ?? inv.role}</td>
                <td className="px-3 py-2">
                  {inv.expired ? <Badge tone="warning">Expired {formatDate(inv.expiresAt)}</Badge> : <Badge tone="info">Valid until {formatDate(inv.expiresAt)}</Badge>}
                </td>
                <td className="px-3 py-2 text-right">
                  <Button size="sm" variant="secondary" disabled={inv.expired} onClick={() => void copy(inv)}>
                    {copied === inv.id ? "Copied" : "Copy link"}
                  </Button>
                  <Button size="sm" variant="ghost" className="ms-2 text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-400/10" onClick={() => setCancelling(inv)}><Tx s="Cancel invite" /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {state.error && <p role="alert" className="text-sm text-danger-600">{state.error}</p>}
      {cancelling && (
        <ConfirmDialog
          open
          onClose={() => setCancelling(null)}
          title={`Cancel the invitation to ${cancelling.email}?`}
          message="The link stops working at once and the seat it held is free again. You can invite them again later."
          confirmLabel="Cancel invite"
          pending={state.busy}
          onConfirm={() => {
            const inv = cancelling;
            void state.run(() => cancelInvitationAction(inv.id)).then((done) => { if (done) { setCancelling(null); router.refresh(); } });
          }}
        />
      )}
    </section>
  );
}
