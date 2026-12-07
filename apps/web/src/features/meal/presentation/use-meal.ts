"use client";
import { useCallback, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { mealAction } from "@/lib/actions/meal";

/** Runs one MEAL operation, keeps the plain-language error to show, and refreshes the page's data when it worked. */
export function useMeal(projectId: string) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = useCallback(async <T = unknown>(op: string, body?: unknown, ids?: Record<string, string>): Promise<T | null> => {
    setError(null); setBusy(true);
    try {
      const r = await mealAction(op, projectId, body, ids);
      if (!r.ok) { setError(r.error.message); return null; }
      start(() => router.refresh());
      return (r.value ?? {}) as T;
    } finally { setBusy(false); }
  }, [projectId, router]);
  return { run, working: pending || busy, error, setError };
}
