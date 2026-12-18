"use client";

import { useEffect, useRef, useState } from "react";
import { narrowChoices } from "@donordesk/domain/contexts/records/index.js";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { FieldViewProps } from "../field-types";

import { Tx } from "@/components/i18n/Tx";
type Choice = { id: string; label: string; values: Readonly<Record<string, unknown>> };

/**
 * "Choose from a list" (Phase 72): type a few letters, pick an entry. The answer stores the entry's id and always shows its name.
 * Several choices are chips that can be removed. Choices are narrowed by an earlier answer when the question says so.
 */
export function ReferenceFieldView({ field, value, onChange, ctx, scope }: FieldViewProps) {
  const many = field.type === "MULTI_REFERENCE";
  const chosen: string[] = Array.isArray(value) ? value.map(String) : value ? [String(value)] : [];
  const [search, setSearch] = useState("");
  const [choices, setChoices] = useState<Choice[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const seq = useRef(0);
  const label = (id: string) => names[id] ?? ctx.entryLabels?.[id] ?? "Chosen entry";

  useEffect(() => {
    if (!ctx.chooseFrom || !field.list || ctx.readOnly) return;
    const mine = ++seq.current;
    const timer = setTimeout(async () => {
      const r = await ctx.chooseFrom!(field.list!, search);
      if (mine !== seq.current) return;
      if (!r.ok) { setMessage(r.message); setChoices([]); return; }
      setMessage(null);
      setChoices(narrowChoices(field, scope, r.choices));
    }, 250);
    return () => clearTimeout(timer);
  }, [search, field, scope, ctx]);

  if (!ctx.chooseFrom) return <p className="text-sm text-muted"><Tx s="Choosing from a list needs you to be signed in and online." /></p>;
  if (ctx.readOnly) return <p className="text-sm">{chosen.length ? chosen.map(label).join(", ") : "Not answered"}</p>;

  const pick = (c: Choice) => {
    setNames((n) => ({ ...n, [c.id]: c.label }));
    ctx.rememberEntry?.(c.id, c.values);
    if (many) { if (!chosen.includes(c.id) && (!field.maxChoices || chosen.length < field.maxChoices)) onChange([...chosen, c.id]); }
    else onChange(c.id);
    setSearch("");
  };
  const offered = choices.filter((c) => !chosen.includes(c.id));
  const full = many && !!field.maxChoices && chosen.length >= field.maxChoices;

  return (
    <div className="space-y-2">
      {chosen.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Chosen">
          {chosen.map((id) => (
            <li key={id} className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-muted px-3 py-1 text-sm">
              {label(id)}
              <button type="button" className="ms-1 text-muted hover:text-text" aria-label={`Remove ${label(id)}`} onClick={() => onChange(many ? chosen.filter((x) => x !== id) : undefined)}>×</button>
            </li>
          ))}
        </ul>
      )}
      {(!chosen.length || many) && !full && (
        <>
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Type to search" aria-label={`Search ${field.label}`} />
          {message && <p className="text-sm text-danger">{message}</p>}
          {offered.length > 0 ? (
            <ul className="max-h-56 overflow-y-auto rounded-md border border-border" role="listbox" aria-label={`Choices for ${field.label}`}>
              {offered.slice(0, 20).map((c) => (
                <li key={c.id}><Button type="button" variant="ghost" className="w-full justify-start rounded-none" onClick={() => pick(c)}>{c.label}</Button></li>
              ))}
            </ul>
          ) : !message && <p className="text-sm text-muted">{search ? "Nothing in the list matches these words." : "The list is empty. Add entries to it first."}</p>}
        </>
      )}
    </div>
  );
}
