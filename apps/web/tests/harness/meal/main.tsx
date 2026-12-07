import { createRoot } from "react-dom/client";
import { I18nProvider } from "@/features/i18n/presentation/I18nProvider";
import { MESSAGES } from "@/features/i18n/messages";
import type { Locale } from "@/features/i18n/domain/locales";
import { FeedbackBoard } from "@/features/meal/presentation/FeedbackBoard";
import { PublicFeedbackForm } from "@/features/meal/presentation/PublicFeedbackForm";
import { FeedbackStatusForm } from "@/features/meal/presentation/FeedbackStatusForm";
import { StatsCalculator } from "@/features/meal/presentation/StatsCalculator";
import { EvaluationBoard } from "@/features/meal/presentation/EvaluationBoard";
import { QualitativeBoard } from "@/features/meal/presentation/QualitativeBoard";
import { QualityBoard } from "@/features/meal/presentation/QualityBoard";
import { CohortBoard } from "@/features/meal/presentation/CohortBoard";
import { StandardsBoard } from "@/features/meal/presentation/StandardsBoard";
import type { CaseRow, CohortView, CycleView, EvaluationRow, Person } from "@/features/meal/domain/types";

type Call = [string, unknown[]];
const w = window as unknown as { __h: { calls: Call[]; fetches: Array<[string, unknown]> }; __call: (name: string, args: unknown[]) => Promise<unknown> };
const q = new URLSearchParams(location.hash.slice(1));
const lang = (q.get("lang") ?? "en") as Locale;
const scene = q.get("scene") ?? "feedback";
const prot = q.get("prot") ?? "ACTIVE";
w.__h = { calls: [], fetches: [] };
/** Every server action is a recorded call; the answer is what the scenario needs and nothing more. */
w.__call = (name, args) => {
  w.__h.calls.push([name, args]);
  if (name === "mealAction") {
    const op = args[0] as string;
    if (op === "feedback.log") return Promise.resolve({ ok: true, value: { followUpCode: "ABCD-EFGH-JKLM" } });
    if (op === "cohort.erase") return Promise.resolve({ ok: true, value: { people: 2, visits: 1 } });
    if (op === "cohort.save") return Promise.resolve({ ok: true, value: { id: "c-new" } });
    return Promise.resolve({ ok: true, value: {} });
  }
  if (name === "calculateStatsAction") return Promise.resolve({ ok: true, value: { size: 385, assumptions: ["95 % sure", "50 % share"] } });
  return Promise.resolve({ ok: false, error: { message: "stub" } });
};
const realFetch = window.fetch.bind(window);
window.fetch = (async (url: RequestInfo | URL, init?: RequestInit) => {
  const u = String(url);
  if (u.startsWith("/api/feedback-status")) { w.__h.fetches.push([u, init?.body]); return new Response(JSON.stringify({ state: "RESOLVED", headline: "We have recorded what was decided.", detail: "The tap was fixed." }), { status: 200 }); }
  if (u.startsWith("/api/feedback/")) { w.__h.fetches.push([u, init?.body]); return new Response(JSON.stringify({ followUpCode: "WXYZ-1234-ABCD" }), { status: 201 }); }
  return realFetch(url, init);
}) as typeof fetch;

const people: Person[] = [{ userId: "u1", name: "Hassan Warsame", role: "PROJECT_MANAGER" }, { userId: "u2", name: "Samuel Otieno", role: "COMPLIANCE_OFFICER" }];
const base = { channel: "HOTLINE", channelLabel: "Hotline or phone call", sensitive: false, receivedOn: "2026-12-01", anonymous: false, handlerId: null, outcome: null, referredTo: null, setAsideReason: null, acknowledgedLate: false, answeredLate: false, acknowledgeDueOn: "2026-12-04", resolveDueOn: "2026-12-22", updatedAt: "2026-12-01T10:00:00.000Z" };
const cases: CaseRow[] = [
  { ...base, id: "c1", category: "SERVICE_QUALITY", categoryLabel: "Quality of a service or item", summary: "The water point is broken", state: "RECEIVED", clock: "BREACHED", moves: [{ key: "ACKNOWLEDGE", label: "Mark as acknowledged" }, { key: "SET_ASIDE", label: "Set aside" }], next: "ACKNOWLEDGE" },
  { ...base, id: "c2", category: "STAFF_CONDUCT", categoryLabel: "Conduct of staff or partners", sensitive: true, anonymous: true, channel: "IN_PERSON", channelLabel: "In person", summary: "A concern about a staff member", state: "INVESTIGATING", clock: "ON_TRACK", moves: [{ key: "RESOLVE", label: "Record the outcome" }], next: "RESOLVE" },
];
const evaluation: EvaluationRow = {
  evaluation: { id: "e1", type: "MIDTERM", title: "Mid-term review", status: "IN_PROGRESS", purpose: "Learn", evaluator: "Team", startOn: "2026-10-01", endOn: "2026-11-30", reportOn: null, questions: [{ id: "q1", text: "Are the objectives being met?", criterion: "EFFECTIVENESS" }], recommendations: [{ id: "r1", text: "Add a second water point", criterion: null, ownerId: null, dueOn: "2027-01-15", state: "OPEN", response: null }] },
  tor: { ready: false, missing: [{ key: "evaluator", need: "Name who will carry it out." }], done: 4, of: 5 },
  followUp: { total: 1, unanswered: 1, accepted: 0, partly: 0, rejected: 0, done: 0, overdue: 0, acceptedShare: null }, updatedAt: "2026-12-01T10:00:00.000Z",
};
const cycle: CycleView = {
  cycle: { id: "y1", title: "Third quarter check", status: "SCORED", settings: { tolerance: 0.1 }, observations: [{ id: "o1", siteKey: "Dir clinic", indicatorId: "i1", periodId: "p1", reported: 120, recounted: 118, hasSourceDocument: true, reportedOn: null, dueOn: null, impossibleValue: false }], actions: [] },
  scores: [{ siteKey: "Dir clinic", assessed: 4, passed: 3, score: 0.75, failures: [{ observationId: "o1", check: "TIMELINESS", reason: "Reported late." }] }], suggestedActions: [], sinceLast: null, updatedAt: "2026-12-01T10:00:00.000Z",
};
const rounds = [{ key: "base", label: "Baseline", fromDay: 0, toDay: 14 }, { key: "end", label: "Endline", fromDay: 165, toDay: 195 }];
const cohortView = (state: "NOT_SET" | "ACTIVE" | "DUE"): CohortView => ({
  protection: state, canRecord: state === "ACTIVE" ? null : "blocked",
  cohort: { id: "c1", name: "Children under five", protection: state === "NOT_SET" ? null : { lawfulBasis: "CONSENT", purpose: "Follow nutrition status over the programme", retainUntil: state === "DUE" ? "2026-01-01" : "2027-12-31", viewerIds: [] }, rounds },
  people: [{ id: "p1", code: "KP-001", enrolledOn: "2026-09-01", exited: false, rounds: [{ key: "base", label: "Baseline", state: "DONE", opensOn: "2026-09-01", closesOn: "2026-09-15" }, { key: "end", label: "Endline", state: "UPCOMING", opensOn: "2027-02-12", closesOn: "2027-03-14" }], next: "end" }],
  retention: [{ roundKey: "base", eligible: 1, seen: 1, stillOpen: 0, estimate: { ok: false, problem: { message: "Too few." } } }, { roundKey: "end", eligible: 0, seen: 0, stillOpen: 0, estimate: { ok: false } }], change: null,
});

function Scene() {
  switch (scene) {
    case "feedback": return <FeedbackBoard projectId="p" cases={cases} trends={{ total: 2, open: 2, breached: 1, byCategory: [{ key: "STAFF_CONDUCT", count: null, hidden: true }], medianDaysToAcknowledge: 2 }} links={[{ id: "l1", label: "Camp board", expiresAt: "2027-03-01T00:00:00Z", live: true, revoked: false }]} people={people} canHandle canManage today="2026-12-05" origin="https://example.org" />;
    case "public": return <PublicFeedbackForm token="tok" label="Camp notice board" />;
    case "status": return <FeedbackStatusForm />;
    case "stats": return <StatsCalculator />;
    case "eval": return <EvaluationBoard projectId="p" evaluations={[evaluation]} learning={[{ id: "l1", on: "2026-12-01", happened: "A pump failed", learned: "Spares matter", change: "", reportId: "p1" }]} withoutChange={1} canEdit today="2026-12-05" reports={[{ id: "p1", label: "Nov 2026" }]} />;
    case "qual": return <QualitativeBoard projectId="p" codes={[{ id: "access", name: "Access to care", parentId: null, keywords: ["far"] }]} codebookUpdatedAt={null} sources={[{ id: "s1", title: "Key informant", kind: "INTERVIEW", codings: 1, characters: 80 }]} open={{ id: "s1", title: "Key informant", text: "The clinic is too far. We walk two hours.", codings: [{ id: "k1", codeId: "access", excerpt: { sourceId: "s1", start: 0, end: 22, quote: "The clinic is too far." }, by: "u1" }], suggestions: [{ codeId: "access", excerpt: { sourceId: "s1", start: 23, end: 41, quote: "We walk two hours." }, reason: "mentions “walk”" }], dismissedCount: 1 }} themes={[{ codeId: "access", name: "Access to care", passages: 1, sources: 1, singleSource: true, quotes: [{ sourceId: "s1", quote: "The clinic is too far." }] }]} canEdit aiAvailable />;
    case "quality": return <QualityBoard projectId="p" cycles={[{ id: "y1", title: "Third quarter check", status: "SCORED", sites: 1, assessed: 4, updatedAt: "2026-12-01T10:00:00.000Z" }]} open={cycle} people={people} indicators={[{ id: "i1", code: "OP1", name: "People reached" }]} periods={[{ id: "p1", label: "Jan 2026" }]} canEdit />;
    case "cohort": return <CohortBoard projectId="p" cohorts={[{ id: "c1", name: "Children under five", protection: prot as "ACTIVE", rounds: 2, people: 1 }]} open={cohortView(prot as "ACTIVE")} canManage today="2026-12-05" people={people} />;
    default: return <StandardsBoard projectId="p" indicators={[{ id: "i1", code: "OP1", name: "People reached", additive: true }]} byIndicator={{ i1: [{ registry: "SDG", code: "SDG6" }] }} registries={[{ key: "SDG", name: "UN Sustainable Development Goals", reviewed: true, entries: [{ code: "SDG6", label: "Goal 6: Clean water and sanitation" }] }, { key: "DAC_SECTOR", name: "OECD-DAC sector", reviewed: false, entries: [{ code: "140", label: "Water supply" }] }]} canEdit canSeeCost />;
  }
}

const messages = lang === "en" ? undefined : MESSAGES[lang];
createRoot(document.getElementById("root")!).render(<I18nProvider initialLocale={lang} {...(messages ? { initialMessages: messages } : {})}><div data-testid="host" className="mx-auto max-w-5xl p-4"><Scene /></div></I18nProvider>);
