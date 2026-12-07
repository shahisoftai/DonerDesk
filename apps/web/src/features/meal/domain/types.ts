/** What the MEAL pages read from the API (Phase 70). Plain shapes: the rules live in the domain package, the screens only draw. */
export interface CaseRow {
  id: string; channel: string; channelLabel: string; category: string; categoryLabel: string; sensitive: boolean; summary: string; receivedOn: string; anonymous: boolean;
  state: "RECEIVED" | "ACKNOWLEDGED" | "INVESTIGATING" | "REFERRED" | "RESOLVED" | "CLOSED" | "SET_ASIDE"; handlerId: string | null; outcome: string | null; referredTo: string | null; setAsideReason: string | null;
  clock: "MET" | "ON_TRACK" | "DUE_SOON" | "BREACHED"; acknowledgedLate: boolean; answeredLate: boolean; acknowledgeDueOn: string; resolveDueOn: string; moves: Array<{ key: string; label: string }>; next: string | null; updatedAt: string;
}
export interface Trends { total: number; open: number; breached: number; byCategory: Array<{ key: string; count: number | null; hidden: boolean }>; medianDaysToAcknowledge: number | null }
export interface FeedbackLinkRow { id: string; label: string; expiresAt: string; live: boolean; revoked: boolean }
export interface Person { userId: string; name: string; role: string }

export interface Question { id: string; text: string; criterion: string | null }
export interface Recommendation { id: string; text: string; criterion: string | null; ownerId: string | null; dueOn: string | null; state: string; response: { decision: string; reason: string; respondedOn: string } | null }
export interface EvaluationRow {
  evaluation: { id: string; type: string; title: string; status: string; purpose: string; evaluator: string; startOn: string | null; endOn: string | null; reportOn: string | null; questions: Question[]; recommendations: Recommendation[] };
  tor: { ready: boolean; missing: Array<{ key: string; need: string }>; done: number; of: number };
  followUp: { total: number; unanswered: number; accepted: number; partly: number; rejected: number; done: number; overdue: number; acceptedShare: number | null };
  updatedAt: string;
}
export interface LearningRow { id: string; on: string; happened: string; learned: string; change: string; reportId?: string | null }

export interface CodeRow { id: string; name: string; parentId: string | null; keywords: string[] }
export interface SourceSummary { id: string; title: string; kind: string; codings: number; characters: number }
export interface Excerpt { sourceId: string; start: number; end: number; quote: string }
export interface Coding { id: string; codeId: string; excerpt: Excerpt; by: string }
export interface Suggestion { codeId: string; excerpt: Excerpt; reason: string }
export interface Theme { codeId: string; name: string; passages: number; sources: number; singleSource: boolean; quotes: Array<{ sourceId: string; quote: string }> }

export interface Observation { id: string; siteKey: string; indicatorId: string; periodId: string; reported: number | null; recounted: number | null; hasSourceDocument: boolean | null; reportedOn: string | null; dueOn: string | null; impossibleValue: boolean | null }
export interface DqaAction { id: string; text: string; siteKey: string; check: string; ownerId: string | null; dueOn: string | null; done: boolean }
export interface CycleView {
  cycle: { id: string; title: string; status: string; settings: { tolerance: number }; observations: Observation[]; actions: DqaAction[] };
  scores: Array<{ siteKey: string; assessed: number; passed: number; score: number | null; failures: Array<{ observationId: string; check: string; reason: string }> }>;
  suggestedActions: Array<{ text: string; siteKey: string; check: string }>;
  sinceLast: Array<{ siteKey: string; score: number | null; change: number | null; isNew: boolean }> | null; updatedAt: string;
}
export interface CycleSummary { id: string; title: string; status: string; sites: number; assessed: number; updatedAt: string }

export interface RoundCell { key: string; label: string; state: string; opensOn: string; closesOn: string }
export type ProtectionState = "NOT_SET" | "ACTIVE" | "DUE";
export interface Protection { lawfulBasis: string; purpose: string; retainUntil: string; viewerIds: string[] }
export interface CohortView {
  protection: ProtectionState; canRecord: string | null;
  cohort: { id: string; name: string; protection?: Protection | null; rounds: Array<{ key: string; label: string; fromDay: number; toDay: number }> };
  people: Array<{ id: string; code: string; enrolledOn: string; exited: boolean; rounds: RoundCell[]; next: string | null }>;
  retention: Array<{ roundKey: string; eligible: number; seen: number; stillOpen: number; estimate: { ok: boolean; value?: { value: number; interval: { low: number; high: number; level: number }; illustrative: boolean; method: string }; problem?: { message: string } } }>;
  change: { pairs: number; leftOut: number; estimate: { ok: boolean; value?: { value: number; interval: { low: number; high: number }; illustrative: boolean; method: string }; problem?: { message: string } } } | null;
}
export interface CohortSummary { id: string; name: string; protection: ProtectionState; rounds: number; people: number }
