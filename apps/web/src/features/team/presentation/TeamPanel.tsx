"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { changeRoleAction, inviteUserAction, setUserStatusAction } from "@/lib/actions/team";
import { ConfirmDialog } from "@/components/feedback/ConfirmDialog";
import { resetUserMfaAction } from "@/lib/actions/mfa";
import { useActionState } from "@/lib/client/action-state";
import { can, capabilitiesForRole, type Capability } from "@/lib/shared/capabilities";
import { Badge } from "@/components/data/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Field } from "@/components/ui/Field";
import { FormSummary } from "@/components/ui/FormSummary";
import { ROLE_LABEL, ROLE_OPTIONS, CAPABILITY_LABEL } from "@/lib/labels";
import type { PendingInvitation } from "@/lib/server/schemas";
import { PendingInvitations } from "./PendingInvitations";
import { filterTeamMembers, type TeamMember } from "@/features/team/application/team-view";

import { Tx } from "@/components/i18n/Tx";
export function TeamPanel({
  members,
  capabilities,
  pendingInvitations = [],
  projects = [],
  currentUserId,
}: {
  members: TeamMember[];
  /** The person looking: they cannot deactivate or delete themselves. */
  currentUserId?: string;
  /** Projects an outside partner can be given. */
  projects?: Array<{ id: string; title: string }>;
  pendingInvitations?: PendingInvitation[];
  capabilities: readonly Capability[];
}) {
  const router = useRouter();
  const actionState = useActionState();
  const [statusChange, setStatusChange] = useState<{ user: TeamMember; action: "DEACTIVATE" | "REACTIVATE" | "DELETE" } | null>(null);
  const STATUS_COPY = {
    DEACTIVATE: { title: "Deactivate", label: "Deactivate", tone: "primary" as const, message: (n: string) => `${n} will not be able to sign in, and any open session ends on its next click. Nothing they did changes. You can reactivate them at any time; they keep their seat until deleted.` },
    REACTIVATE: { title: "Reactivate", label: "Reactivate", tone: "primary" as const, message: (n: string) => `${n} can sign in again with their existing password and role.` },
    DELETE: { title: "Delete", label: "Delete for good", tone: "danger" as const, message: (n: string) => `${n} is removed for good: they cannot sign in, they leave every project, and their name and email are erased from the team list, which frees their seat and the address. Everything they recorded stays, shown as "Removed user". This cannot be undone.` },
  };
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("FIELD_OFFICER");
  const [inviteToken, setInviteToken] = useState<string | null>(null);
  const [inviteExternal, setInviteExternal] = useState(false);
  const [inviteProjects, setInviteProjects] = useState<string[]>([]);
  const [roleChange, setRoleChange] = useState<{ user: TeamMember; target: string } | null>(null);
  const [localErrors, setLocalErrors] = useState<Record<string, string[]>>({});

  const canInvite = can(capabilities, "team.invite");
  const canManage = can(capabilities, "team.manage");

  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState<"NAME" | "NAME_DESC" | "EMAIL" | "ROLE" | "STATUS">("NAME");
  // An invitation to someone who already belongs to the workspace is history, not something still to do.
  const memberEmails = useMemo(() => new Set(members.map((m) => m.email.toLowerCase())), [members]);
  const openInvitations = useMemo(() => pendingInvitations.filter((i) => !memberEmails.has(i.email.toLowerCase())), [pendingInvitations, memberEmails]);
  const statuses = useMemo(() => [...new Set(members.map((m) => m.status))].sort(), [members]);
  const filtered = useMemo(() => {
    const roleName = (r: string) => ROLE_LABEL[r as keyof typeof ROLE_LABEL] ?? r;
    const cmp = {
      NAME: (a: TeamMember, b: TeamMember) => a.name.localeCompare(b.name),
      NAME_DESC: (a: TeamMember, b: TeamMember) => b.name.localeCompare(a.name),
      EMAIL: (a: TeamMember, b: TeamMember) => a.email.localeCompare(b.email),
      ROLE: (a: TeamMember, b: TeamMember) => roleName(a.role).localeCompare(roleName(b.role)) || a.name.localeCompare(b.name),
      STATUS: (a: TeamMember, b: TeamMember) => a.status.localeCompare(b.status) || a.name.localeCompare(b.name),
    }[sortBy];
    return filterTeamMembers(members, { query, role: roleFilter }).filter((m) => !statusFilter || m.status === statusFilter).sort(cmp);
  }, [members, query, roleFilter, statusFilter, sortBy]);
  const fields = actionState.fields ?? localErrors;
  const errorCount = Object.keys(fields).reduce((sum, k) => sum + (fields[k]?.length ?? 0), 0);

  async function invite(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string[]> = {};
    if (!inviteEmail.trim()) next.email = ["Email is required."];
    if (inviteExternal && inviteProjects.length === 0) next.projects = ["Choose at least one project. A partner sees nothing else."];
    if (Object.keys(next).length > 0) {
      setLocalErrors(next);
      return;
    }
    setLocalErrors({});
    const result = await actionState.run(() => inviteUserAction({ email: inviteEmail.trim(), role: inviteExternal && inviteRole !== "VIEWER" ? "FIELD_OFFICER" : inviteRole, projectIds: inviteProjects, external: inviteExternal }));
    if (result) {
      setInviteToken(result.token);
      setInviteEmail("");
    }
  }

  async function confirmRoleChange() {
    if (!roleChange) return;
    const result = await actionState.run(() => changeRoleAction(roleChange.user.id, roleChange.target));
    if (result !== undefined) {
      setRoleChange(null);
      router.refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-400"><Tx s="{length} team member(s)." v={{ length: members.length }} /></p>
        {canInvite && (
          <Button size="sm" variant="secondary" onClick={() => setShowInvite((v) => !v)}>
            {showInvite ? "Close invite" : "Invite member"}
          </Button>
        )}
      </div>

      {showInvite && canInvite && (
        <form onSubmit={invite} className="card max-w-lg space-y-3" noValidate>
          <FormSummary errors={fields} count={errorCount} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Email" htmlFor="invite-email" error={fields.email?.[0]}>
              <Input id="invite-email" type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} invalid={Boolean(fields.email)} required />
            </Field>
            <Field label="Role" htmlFor="invite-role" error={fields.role?.[0]}>
              <Select id="invite-role" value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}>
                {ROLE_OPTIONS.filter((r) => !inviteExternal || r === "FIELD_OFFICER" || r === "VIEWER").map((r) => (
                  <option key={r} value={r}>{ROLE_LABEL[r as keyof typeof ROLE_LABEL] ?? r}</option>
                ))}
              </Select>
            </Field>
          </div>
          <div>
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" className="mt-1" checked={inviteExternal} onChange={(e) => { setInviteExternal(e.target.checked); if (e.target.checked && inviteRole !== "VIEWER") setInviteRole("FIELD_OFFICER"); }} />
              <span><strong><Tx s="Outside partner." /></strong>{" "}<Tx s="Someone from another organization who reports on, or reads, only the projects you choose. They cannot see the rest of your organization." /></span>
            </label>
            {/* Version 4.000 (plan F27): anyone can be added to projects in the same step; a partner must be. */}
            {projects.length > 0 && (
              <Field label={inviteExternal ? "Projects they may see" : "Add them to projects (optional)"} htmlFor="invite-projects" error={fields.projects?.[0]}>
                <div id="invite-projects" role="group" className="max-h-40 space-y-1 overflow-auto rounded border border-slate-200 p-2 dark:border-white/10">
                  {projects.length === 0 && <p className="text-xs text-slate-500"><Tx s="There are no projects to choose from yet." /></p>}
                  {projects.map((p) => (
                    <label key={p.id} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={inviteProjects.includes(p.id)} onChange={(e) => setInviteProjects((cur) => (e.target.checked ? [...cur, p.id] : cur.filter((x) => x !== p.id)))} />
                      {p.title}
                    </label>
                  ))}
                </div>
              </Field>
            )}
          </div>
          <div className="flex justify-end">
            <Button type="submit" size="sm" pending={actionState.busy}><Tx s="Send invite" /></Button>
          </div>

          {inviteToken && (
            <div className="rounded-lg border border-brand-500/30 bg-brand-500/5 p-3">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200"><Tx s="Invitation created" /></p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400"><Tx s="Email delivery is not active in this build. Share the acceptance link below with the invitee — they choose a password there and join with the invited role." /></p>
              <code className="mt-2 block break-all rounded bg-slate-900/5 p-2 text-xs dark:bg-slate-900/60">
                /invite/accept?token={inviteToken}
              </code>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400"><Tx s="Prefix the path above with your workspace URL when sharing." /></p>
            </div>
          )}
        </form>
      )}

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex-1">
          <label className="label" htmlFor="team-search"><Tx s="Search" /></label>
          <Input id="team-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name or email" />
        </div>
        <div>
          <label className="label" htmlFor="team-role-filter"><Tx s="Role" /></label>
          <Select id="team-role-filter" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value=""><Tx s="All roles" /></option>
            {ROLE_OPTIONS.map((r) => (
              <option key={r} value={r}>{ROLE_LABEL[r as keyof typeof ROLE_LABEL] ?? r}</option>
            ))}
          </Select>
        </div>
        <div>
          <label className="label" htmlFor="team-status-filter"><Tx s="Status" /></label>
          <Select id="team-status-filter" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value=""><Tx s="All statuses" /></option>
            {statuses.map((st) => <option key={st} value={st}>{st.charAt(0) + st.slice(1).toLowerCase().replace(/_/g, " ")}</option>)}
          </Select>
        </div>
        <div>
          <label className="label" htmlFor="team-sort"><Tx s="Sort by" /></label>
          <Select id="team-sort" value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)}>
            <option value="NAME"><Tx s="Name (A–Z)" /></option>
            <option value="NAME_DESC"><Tx s="Name (Z–A)" /></option>
            <option value="EMAIL"><Tx s="Email" /></option>
            <option value="ROLE"><Tx s="Role" /></option>
            <option value="STATUS"><Tx s="Status" /></option>
          </Select>
        </div>
      </div>

      <div className="table-shell">
        <table className="w-full text-sm">
          <thead className="thead">
            <tr>
              <th className="px-3 py-2 text-left"><Tx s="Name" /></th>
              <th className="px-3 py-2 text-left"><Tx s="Email" /></th>
              <th className="px-3 py-2 text-left"><Tx s="Role" /></th>
              <th className="px-3 py-2 text-left"><Tx s="Status" /></th>
              {canManage && <th className="px-3 py-2 text-right"><Tx s="Actions" /></th>}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={canManage ? 5 : 4} className="px-3 py-4 text-slate-500 dark:text-slate-400"><Tx s="No team members match." /></td></tr>
            )}
            {filtered.map((u) => (
              <tr key={u.id} className="trow">
                <td className="px-3 py-2 font-medium">{u.name}</td>
                <td className="px-3 py-2">{u.email}</td>
                <td className="px-3 py-2">{ROLE_LABEL[u.role as keyof typeof ROLE_LABEL] ?? u.role}</td>
                <td className="px-3 py-2">
                  <Badge tone={u.status === "ACTIVE" ? "success" : u.status === "INVITED" ? "info" : "warning"}>{u.status.replace(/_/g, " ")}</Badge>
                  {u.external ? <Badge tone="neutral"><Tx s="Outside partner" /></Badge> : null}
                  {u.mfaEnabled ? <Badge tone="info"><Tx s="Two-step" /></Badge> : null}
                </td>
                {canManage && (
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      className="btn-secondary py-1 text-xs"
                      onClick={() => setRoleChange({ user: u, target: u.role })}
                    ><Tx s="Change role" /></button>
                    {u.id !== currentUserId && (u.status === "SUSPENDED" ? (
                      <button type="button" className="btn-secondary ml-2 py-1 text-xs" onClick={() => setStatusChange({ user: u, action: "REACTIVATE" })}><Tx s="Reactivate" /></button>
                    ) : (
                      <button type="button" className="btn-secondary ml-2 py-1 text-xs" onClick={() => setStatusChange({ user: u, action: "DEACTIVATE" })}><Tx s="Deactivate" /></button>
                    ))}
                    {u.id !== currentUserId && (
                      <button type="button" className="btn-ghost ml-2 py-1 text-xs text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-400/10" onClick={() => setStatusChange({ user: u, action: "DELETE" })}><Tx s="Delete" /></button>
                    )}
                    {u.mfaEnabled && (
                      <button
                        type="button"
                        className="btn-secondary ml-2 py-1 text-xs"
                        onClick={() => {
                          if (window.confirm(`Clear two-step sign-in for ${u.name}? They will sign in with their password and can set it up again.`)) {
                            void actionState.run(() => resetUserMfaAction(u.id)).then((done) => { if (done) router.refresh(); });
                          }
                        }}
                      ><Tx s="Reset two-step" /></button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {openInvitations.length > 0 && <PendingInvitations invitations={openInvitations} />}

      {roleChange && canManage && (
        <RoleChangeDialog
          user={roleChange.user}
          currentRole={roleChange.user.role}
          target={roleChange.target}
          onTarget={(r) => setRoleChange({ user: roleChange.user, target: r })}
          onClose={() => setRoleChange(null)}
          onConfirm={confirmRoleChange}
          busy={actionState.busy}
        />
      )}

      {!canManage && (
        <p className="text-xs text-slate-500 dark:text-slate-400"><Tx s="You do not have permission to manage team roles." /></p>
      )}

      {actionState.error && (
        <p role="alert" className="text-sm font-medium text-danger-700 dark:text-danger-400">{actionState.error}</p>
      )}
      {statusChange && (
        <ConfirmDialog
          open
          onClose={() => setStatusChange(null)}
          title={`${STATUS_COPY[statusChange.action].title} ${statusChange.user.name}?`}
          message={STATUS_COPY[statusChange.action].message(statusChange.user.name)}
          confirmLabel={STATUS_COPY[statusChange.action].label}
          tone={STATUS_COPY[statusChange.action].tone}
          pending={actionState.busy}
          onConfirm={() => {
            const { user, action } = statusChange;
            void actionState.run(() => setUserStatusAction(user.id, action)).then((done) => { if (done) { setStatusChange(null); router.refresh(); } });
          }}
        />
      )}
    </div>
  );
}

function RoleChangeDialog({
  user,
  currentRole,
  target,
  onTarget,
  onClose,
  onConfirm,
  busy,
}: {
  user: TeamMember;
  currentRole: string;
  target: string;
  onTarget: (role: string) => void;
  onClose: () => void;
  onConfirm: () => void;
  busy: boolean;
}) {
  const gained = Array.from(capabilitiesForRole(target)).filter((c) => !Array.from(capabilitiesForRole(currentRole)).includes(c));
  const lost = Array.from(capabilitiesForRole(currentRole)).filter((c) => !Array.from(capabilitiesForRole(target)).includes(c));

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="role-dialog-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="card w-full max-w-md">
        <h3 id="role-dialog-title" className="text-sm font-medium text-slate-800 dark:text-slate-100"><Tx s="Change role for {name}" v={{ name: user.name }} /></h3>
        <div className="mt-3">
          <label className="label" htmlFor="role-target"><Tx s="New role" /></label>
          <Select id="role-target" value={target} onChange={(e) => onTarget(e.target.value)}>
            {ROLE_OPTIONS.map((r) => (
              <option key={r} value={r}>{ROLE_LABEL[r as keyof typeof ROLE_LABEL] ?? r}</option>
            ))}
          </Select>
        </div>

        {gained.length > 0 && (
          <div className="mt-3">
            <p className="text-xs font-medium text-success-700 dark:text-success-400"><Tx s="Will gain" /></p>
            <ul className="mt-1 list-inside list-disc text-sm text-slate-600 dark:text-slate-300">
              {gained.map((c) => <li key={c}>{CAPABILITY_LABEL[c] ?? c}</li>)}
            </ul>
          </div>
        )}
        {lost.length > 0 && (
          <div className="mt-3">
            <p className="text-xs font-medium text-danger-700 dark:text-danger-400"><Tx s="Will lose" /></p>
            <ul className="mt-1 list-inside list-disc text-sm text-slate-600 dark:text-slate-300">
              {lost.map((c) => <li key={c}>{CAPABILITY_LABEL[c] ?? c}</li>)}
            </ul>
          </div>
        )}

        <div className="mt-4 flex justify-end gap-2">
          <Button size="sm" variant="secondary" onClick={onClose}><Tx s="Cancel" /></Button>
          <Button size="sm" onClick={onConfirm} pending={busy}><Tx s="Confirm change" /></Button>
        </div>
      </div>
    </div>
  );
}
