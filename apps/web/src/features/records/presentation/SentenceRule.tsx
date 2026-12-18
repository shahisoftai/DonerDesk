"use client";

import { useState } from "react";
import { ENTRY_RULE_OPERATORS, ruleToSentence, testRule, type RuleKind } from "@donordesk/domain/contexts/records/index.js";
import type { Op, Rule } from "@/features/collection/domain/designer-model";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

import { Tx } from "@/components/i18n/Tx";
const OPS: Op[] = ["EQ", "NEQ", "GT", "LT", "FILLED", "EMPTY", "CONTAINS"];

/**
 * A rule written as a sentence: "Show <this question> when <another question> is <answer>". The sentence is read back in plain words, and
 * "Try it" says what the rule does for an answer you type, before anything is saved.
 */
export function SentenceRule({ kind, targetLabel, earlier, value, onChange }: {
  kind: RuleKind; targetLabel: string; earlier: Array<{ key: string; label: string }>; value: Rule | null; onChange(next: Rule | null): void;
}) {
  const [sample, setSample] = useState("");
  const labels = Object.fromEntries([...earlier.map((q) => [q.key, q.label]), ["_self", targetLabel || "this question"]]);
  const rule: Rule | null = value && value.field ? value : null;
  const verb = kind === "SHOW" ? "Show only when" : "Must be answered when";
  const needsValue = (op: Op) => ENTRY_RULE_OPERATORS[op]?.needsValue !== false;
  const tried = rule ? testRule({ kind, target: "_self", when: { field: rule.field, op: rule.op, ...(needsValue(rule.op) ? { value: rule.value } : {}) } }, { [rule.field]: sample }) : null;

  if (earlier.length === 0) return null;
  return (
    <div className="space-y-2 text-sm">
      {!rule ? (
        <button type="button" className="link" onClick={() => onChange({ field: earlier[0]!.key, op: "EQ", value: "" })}>{verb}…</button>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <span>{verb}</span>
            <Select aria-label="Another question" value={rule.field} onChange={(e) => onChange({ ...rule, field: e.target.value })}>{earlier.map((q) => <option key={q.key} value={q.key}>{q.label}</option>)}</Select>
            <Select aria-label="Is" value={rule.op} onChange={(e) => onChange({ ...rule, op: e.target.value as Op })}>{OPS.map((o) => <option key={o} value={o}>{ENTRY_RULE_OPERATORS[o]?.words}</option>)}</Select>
            {needsValue(rule.op) && <Input aria-label="Answer" value={rule.value} onChange={(e) => onChange({ ...rule, value: e.target.value })} placeholder="answer" />}
            <button type="button" className="link-quiet" onClick={() => onChange(null)}><Tx s="Remove" /></button>
          </div>
          <p className="text-muted">{ruleToSentence({ kind, target: "_self", when: { field: rule.field, op: rule.op, ...(needsValue(rule.op) ? { value: rule.value } : {}) } }, labels)}</p>
          <label className="flex flex-wrap items-center gap-2"><Tx s="Try it:" />{" "}<Input aria-label="Try an answer" value={sample} onChange={(e) => setSample(e.target.value)} placeholder={`If ${labels[rule.field] ?? "it"} is…`} />{sample !== "" && tried && <span>{tried.says}</span>}</label>
        </>
      )}
    </div>
  );
}
