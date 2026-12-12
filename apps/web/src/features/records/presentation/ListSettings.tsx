"use client";

import { useState } from "react";
import type { ListView } from "@/lib/server/schemas-lists";
import { AccessTool } from "./tools/AccessTool";
import { AutomationsTool } from "./tools/AutomationsTool";
import { ChangesTool } from "./tools/ChangesTool";
import { DuplicatesTool } from "./tools/DuplicatesTool";
import { ImportTool } from "./tools/ImportTool";
import { LinksTool } from "./tools/LinksTool";
import { LocksTool } from "./tools/LocksTool";
import { WorkOutTool } from "./tools/WorkOutTool";

type Q = { key: string; label: string; type: string };
const TABS = [
  ["import", "Bring in entries"], ["workout", "Work out"], ["duplicates", "Duplicates"], ["rules", "When … then …"], ["access", "Who can see what"],
  ["closed", "Closed periods"], ["changes", "Guided changes"], ["links", "Public link"],
] as const;

/** Everything a person does with a whole list rather than one entry, one tab each. Only tabs the person may use are given. */
export function ListSettings({ list, others, tabs }: { list: ListView; others: ListView[]; tabs: ReadonlyArray<(typeof TABS)[number][0]> }) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>(tabs[0] ?? "import");
  const questions: Q[] = (list.definition.fields as Array<{ key: string; label: string; type: string }>).filter((f) => f.type !== "SECTION" && f.type !== "NOTE").map((f) => ({ key: f.key, label: f.label, type: f.type }));
  const brief = (l: ListView): { id: string; name: string; questions: Q[] } => ({ id: l.id, name: l.name, questions: (l.definition.fields as Array<{ key: string; label: string; type: string }>).map((f) => ({ key: f.key, label: f.label, type: f.type })) });
  const noun = list.noun || "entry";
  return (
    <div className="space-y-6">
      <div role="tablist" aria-label="Tools" className="flex flex-wrap gap-2">
        {TABS.filter(([k]) => tabs.includes(k)).map(([k, label]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? "btn-primary btn-sm" : "btn-secondary btn-sm"} onClick={() => setTab(k)}>{label}</button>)}
      </div>
      <div role="tabpanel">
        {tab === "import" && <ImportTool listId={list.id} noun={noun} />}
        {tab === "workout" && <WorkOutTool listId={list.id} questions={questions} others={others.map(brief)} />}
        {tab === "duplicates" && <DuplicatesTool listId={list.id} questions={questions} noun={noun} />}
        {tab === "rules" && <AutomationsTool listId={list.id} questions={questions} />}
        {tab === "access" && <AccessTool listId={list.id} questions={questions} />}
        {tab === "closed" && <LocksTool listId={list.id} questions={questions} />}
        {tab === "changes" && <ChangesTool listId={list.id} questions={questions} lists={others.map((l) => ({ id: l.id, name: l.name }))} />}
        {tab === "links" && <LinksTool listId={list.id} />}
      </div>
    </div>
  );
}
