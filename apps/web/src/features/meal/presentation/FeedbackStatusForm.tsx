"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { ErrorLine, Note } from "./ui";
import { useMealText } from "./use-meal-text";

export function FeedbackStatusForm() {
  const { t, label } = useMealText();
  const [code, setCode] = useState(""), [busy, setBusy] = useState(false), [error, setError] = useState<string | null>(null), [status, setStatus] = useState<{ state?: string; headline: string; detail: string | null } | null>(null);
  const check = async () => {
    setBusy(true); setError(null); setStatus(null);
    try {
      const r = await fetch("/api/feedback-status", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) });
      if (r.status === 404) setError(t("meal.pub.check.notFound"));
      else if (!r.ok) setError(t("meal.pub.check.failed"));
      else setStatus(await r.json());
    } catch { setError(t("meal.pub.offline")); } finally { setBusy(false); }
  };
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void check(); }}>
      <Field label={t("meal.pub.check.code")} description={t("meal.pub.check.hint")}><Input value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" autoCapitalize="characters" /></Field>
      <Button type="submit" pending={busy} disabled={code.trim().length < 12}>{t("meal.pub.check.button")}</Button>
      <ErrorLine message={error} />
      {/* The headline is the server's English sentence; the state it describes has its own translation, and the outcome the team wrote is shown as written. */}
      {status && <Note><strong>{status.state ? label(`meal.pub.status.${status.state}`, status.headline) : status.headline}</strong>{status.detail && <> {status.detail}</>}</Note>}
    </form>
  );
}
