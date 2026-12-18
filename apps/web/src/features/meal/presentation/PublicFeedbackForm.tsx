"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { ErrorLine, Note } from "./ui";
import { useMealText } from "./use-meal-text";

import { Tx } from "@/components/i18n/Tx";
/** What a person can tell us about. Sensitive topics are offered in plain words; nothing here asks for a name. */
const TOPICS = ["SERVICE_QUALITY", "TARGETING_INCLUSION", "SAFETY_SECURITY", "STAFF_CONDUCT", "SEXUAL_EXPLOITATION_ABUSE", "FRAUD_CORRUPTION", "INFORMATION_REQUEST", "SUGGESTION", "PRAISE", "OTHER"] as const;

export function PublicFeedbackForm({ token, label }: { token: string; label: string }) {
  const { t } = useMealText();
  const [category, setCategory] = useState("SERVICE_QUALITY"), [summary, setSummary] = useState(""), [anonymous, setAnonymous] = useState(true);
  const [busy, setBusy] = useState(false), [error, setError] = useState<string | null>(null), [done, setDone] = useState<{ code: string | null } | null>(null);
  const send = async () => {
    setBusy(true); setError(null);
    try {
      const r = await fetch(`/api/feedback/${encodeURIComponent(token)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ category, summary, anonymous }) });
      const body = await r.json().catch(() => ({})) as { followUpCode?: string | null; title?: string; detail?: string };
      if (!r.ok) setError(body.detail ?? body.title ?? t("meal.pub.sendFailed"));
      else setDone({ code: body.followUpCode ?? null });
    } catch { setError(t("meal.pub.offline")); } finally { setBusy(false); }
  };
  if (done) return (
    <div className="space-y-3"><h2 className="text-lg font-semibold">{t("meal.pub.thanks")}</h2>
      {done.code ? <Note>{t("meal.pub.codeBefore")} <strong className="font-mono text-lg">{done.code}</strong>. {t("meal.pub.codeAfter")} <a className="link" href="/feedback/check"><Tx s="/feedback/check" /></a>.</Note> : <Note>{t("meal.pub.noCode")}</Note>}</div>
  );
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void send(); }}>
      <p className="text-sm text-slate-600 dark:text-slate-300">{t("meal.pub.intro", { label })}</p>
      <Field label={t("meal.pub.about")}><Select value={category} onChange={(e) => setCategory(e.target.value)}>{TOPICS.map((k) => <option key={k} value={k}>{t(`meal.topic.${k}`)}</option>)}</Select></Field>
      <Field label={t("meal.pub.tell")}><Textarea rows={6} value={summary} onChange={(e) => setSummary(e.target.value)} maxLength={2500} /></Field>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} /> {t("meal.pub.anonymous")}</label>
      <ErrorLine message={error} />
      <Button type="submit" pending={busy} disabled={summary.trim().length < 3}>{t("meal.pub.send")}</Button>
    </form>
  );
}
