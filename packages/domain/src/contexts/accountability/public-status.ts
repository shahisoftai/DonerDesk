import { isSensitiveCategory } from "./categories.js";
import type { CaseState, FeedbackCase } from "./case-model.js";

export interface PublicStatus { state: CaseState; headline: string; /** What was decided, shown only for ordinary cases that are resolved. */ detail: string | null }

const HEADLINE: Record<CaseState, string> = {
  RECEIVED: "We have received your feedback.",
  ACKNOWLEDGED: "We have read your feedback and will look into it.",
  INVESTIGATING: "We are looking into it.",
  REFERRED: "It has been passed to the team that can deal with it.",
  RESOLVED: "We have recorded what was decided.",
  CLOSED: "This case is closed.",
  SET_ASIDE: "This case is closed.", // the sender is never told a message was judged a test or a duplicate
};

/** What the sender sees when they check with their code. Never who handled it, never the place, and for a sensitive case never the outcome. */
export function publicStatus(c: Pick<FeedbackCase, "state" | "category" | "outcome">): PublicStatus {
  const showOutcome = (c.state === "RESOLVED" || c.state === "CLOSED") && !isSensitiveCategory(c.category) && c.outcome;
  return { state: c.state, headline: HEADLINE[c.state], detail: showOutcome ? c.outcome : null };
}
