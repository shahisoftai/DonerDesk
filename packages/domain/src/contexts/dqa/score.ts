import { CHECK_KEYS, DEFAULT_SETTINGS, runDqaChecks, type CheckKey, type DqaObservation, type DqaSettings } from "./checks.js";

export interface SiteScore { siteKey: string; assessed: number; passed: number; /** Share of assessed checks that passed; null when nothing was assessed (never 0). */ score: number | null; failures: Array<{ observationId: string; check: CheckKey; reason: string }> }

/** A site's score counts only checks that were actually assessed, so a site is not marked down for what nobody looked at. */
export function scoreSites(obs: ReadonlyArray<DqaObservation>, settings: DqaSettings = DEFAULT_SETTINGS): SiteScore[] {
  const sites = new Map<string, SiteScore>();
  for (const o of obs) {
    const s = sites.get(o.siteKey) ?? { siteKey: o.siteKey, assessed: 0, passed: 0, score: null, failures: [] };
    const results = runDqaChecks(o, settings);
    for (const k of CHECK_KEYS) {
      const r = results[k];
      if (r.outcome === "NOT_ASSESSED") continue;
      s.assessed++;
      if (r.outcome === "PASS") s.passed++; else s.failures.push({ observationId: o.id, check: k, reason: r.reason });
    }
    sites.set(o.siteKey, s);
  }
  return [...sites.values()].map((s) => ({ ...s, score: s.assessed === 0 ? null : s.passed / s.assessed })).sort((a, b) => (a.score ?? 2) - (b.score ?? 2) || a.siteKey.localeCompare(b.siteKey));
}

export interface DqaAction { id: string; text: string; ownerId: string | null; dueOn: string | null; done: boolean; siteKey: string; check: CheckKey }
/** One suggested action per failing site and check, worded for the site's own team. A person assigns and dates it. */
export function suggestActions(scores: ReadonlyArray<SiteScore>): Array<Pick<DqaAction, "text" | "siteKey" | "check">> {
  const WORDS: Record<CheckKey, string> = {
    ACCURACY: "Recount and correct the reported figures against the register.", COMPLETENESS: "Keep the source document for every reported figure and show it at the next visit.",
    TIMELINESS: "Agree a reporting day and send the report by it.", VALIDITY: "Check figures for impossible values before they are sent.",
  };
  const seen = new Set<string>(), out: Array<Pick<DqaAction, "text" | "siteKey" | "check">> = [];
  for (const s of scores) for (const f of s.failures) { const k = `${s.siteKey}|${f.check}`; if (!seen.has(k)) { seen.add(k); out.push({ siteKey: s.siteKey, check: f.check, text: WORDS[f.check] }); } }
  return out;
}
