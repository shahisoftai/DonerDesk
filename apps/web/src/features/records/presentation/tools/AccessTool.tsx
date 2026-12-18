"use client";

import { useEffect, useState } from "react";
import { accessRuleSentence, ACCESS_OPS, type AccessRule } from "@donordesk/domain/contexts/records/index.js";
import { getAccessAction, saveAccessAction } from "@/lib/actions/lists-more";
import { listPeopleForSharingAction } from "@/lib/actions/home-pins";
import { useActionState } from "@/lib/client/action-state";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

import { Tx } from "@/components/i18n/Tx";
const ROLES = ["PROJECT_MANAGER", "ME_OFFICER", "GRANTS_OFFICER", "FIELD_OFFICER", "COMPLIANCE_OFFICER", "VIEWER", "PARTNER"];
const ROLE_WORDS: Record<string, string> = { PARTNER: "outside partner" };
const OP_WORDS: Record<string, string> = { SEE: "see", ADD: "add", CHANGE: "change", RETIRE: "retire", EXPORT: "export" };

/**
 * Who can see what: sentences, not settings. With no rule, everyone who may use lists sees every entry. Once a rule exists, a person may do
 * only what a rule gives them (an administrator is never locked out).
 */
export function AccessTool({ listId, questions }: { listId: string; questions: Array<{ key: string; label: string }> }) {
  const [rules, setRules] = useState<AccessRule[]>([]);
  const [people, setPeople] = useState<Array<{ id: string; name: string }>>([]);
  const [draft, setDraft] = useState<{ roles: string[]; kind: AccessRule["kind"]; ops: AccessRule["ops"]; field: string; values: Record<string, string> }>({ roles: ["FIELD_OFFICER"], kind: "OWN", ops: ["SEE", "ADD", "CHANGE"], field: questions[0]?.key ?? "", values: {} });
  const action = useActionState();
  const labels = Object.fromEntries(questions.map((q) => [q.key, q.label]));

  useEffect(() => { void getAccessAction(listId).then((r) => { if (r.ok) setRules(r.value as AccessRule[]); }); void listPeopleForSharingAction().then((r) => { if (r.ok) setPeople(r.value); }); }, [listId]);
  const save = async (next: AccessRule[]) => { const r = await action.run(() => saveAccessAction(listId, { rules: next })); if (r) setRules(r as AccessRule[]); };
  const add = () => save([...rules, { id: "", roles: draft.roles, kind: draft.kind, ops: draft.ops, ...(draft.kind === "FIELD_IS_MY_VALUE" ? { field: draft.field, userValues: draft.values } : {}) }]);

  return (
    <div className="space-y-4">
      {rules.length === 0 ? <p className="text-sm text-muted"><Tx s="No rules yet: everyone except field officers and outside partners sees every entry. They need a rule, so they see nothing until you give them one." /></p> : (
        <ul className="space-y-2 text-sm">{rules.map((r, i) => <li key={r.id || i} className="flex items-center justify-between gap-2"><span>{accessRuleSentence(r, labels)}</span><Button type="button" size="sm" variant="ghost" onClick={() => save(rules.filter((_, j) => j !== i))}><Tx s="Remove" /></Button></li>)}</ul>
      )}
      <fieldset className="card space-y-3 p-3 text-sm"><legend className="px-1 font-medium"><Tx s="Add a rule" /></legend>
        <div className="flex flex-wrap gap-3">{ROLES.map((r) => <label key={r} className="flex items-center gap-1"><Checkbox checked={draft.roles.includes(r)} onChange={(e) => setDraft((d) => ({ ...d, roles: e.target.checked ? [...d.roles, r] : d.roles.filter((x) => x !== r) }))} /> {ROLE_WORDS[r] ?? r.toLowerCase().replace(/_/g, " ")}</label>)}</div>
        <div className="flex flex-wrap gap-3">{ACCESS_OPS.map((o) => <label key={o} className="flex items-center gap-1"><Checkbox checked={draft.ops.includes(o)} onChange={(e) => setDraft((d) => ({ ...d, ops: e.target.checked ? [...d.ops, o] : d.ops.filter((x) => x !== o) }))} /> may {OP_WORDS[o]}</label>)}</div>
        <Select aria-label="Which entries" value={draft.kind} onChange={(e) => setDraft((d) => ({ ...d, kind: e.target.value as AccessRule["kind"] }))}>
          <option value="OWN"><Tx s="The entries they added themselves" /></option><option value="ALL"><Tx s="All entries" /></option><option value="FIELD_IS_MY_VALUE"><Tx s="Entries where a question matches their own answer" /></option>
        </Select>
        {draft.kind === "FIELD_IS_MY_VALUE" && (
          <div className="space-y-2">
            <Select aria-label="Question compared" value={draft.field} onChange={(e) => setDraft((d) => ({ ...d, field: e.target.value }))}>{questions.map((q) => <option key={q.key} value={q.key}>{q.label}</option>)}</Select>
            {people.map((p) => <label key={p.id} className="flex items-center gap-2">{p.name}: <Input value={draft.values[p.id] ?? ""} onChange={(e) => setDraft((d) => ({ ...d, values: { ...d.values, [p.id]: e.target.value } }))} placeholder="their answer" /></label>)}
          </div>
        )}
        <Button type="button" disabled={action.busy || draft.ops.length === 0} onClick={add}><Tx s="Add the rule" /></Button>
      </fieldset>
      {action.error && <p className="text-sm text-danger" role="alert">{action.error}</p>}
    </div>
  );
}
