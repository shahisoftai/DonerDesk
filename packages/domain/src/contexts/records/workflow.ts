/**
 * Review of entries (Phase 72.4): who moves an entry between states. A list with review turned on starts each entry as DRAFT; the
 * moves are a table, and any change after approval sets it back to DRAFT (as reports do).
 */
export type EntryReviewState = "DRAFT" | "SUBMITTED" | "APPROVED" | "RETURNED";
export type EntryReviewMove = "SUBMIT" | "APPROVE" | "RETURN" | "REOPEN";

export const ENTRY_REVIEW_MOVES: Readonly<Record<EntryReviewMove, { from: readonly EntryReviewState[]; to: EntryReviewState; needsReviewer: boolean; reason: boolean; word: string }>> = {
  SUBMIT: { from: ["DRAFT", "RETURNED"], to: "SUBMITTED", needsReviewer: false, reason: false, word: "Hand in for review" },
  APPROVE: { from: ["SUBMITTED"], to: "APPROVED", needsReviewer: true, reason: false, word: "Approve" },
  RETURN: { from: ["SUBMITTED"], to: "RETURNED", needsReviewer: true, reason: true, word: "Send back" },
  REOPEN: { from: ["APPROVED"], to: "DRAFT", needsReviewer: true, reason: true, word: "Reopen" },
};

export function checkEntryReviewMove(state: EntryReviewState, move: EntryReviewMove, mayReview: boolean, reason: string | undefined): { ok: true; to: EntryReviewState } | { ok: false; why: string } {
  const def = ENTRY_REVIEW_MOVES[move];
  if (!def.from.includes(state)) return { ok: false, why: `This cannot be done while the entry is ${state.toLowerCase()}.` };
  if (def.needsReviewer && !mayReview) return { ok: false, why: "Only a reviewer can do this." };
  if (def.reason && (reason ?? "").trim().length < 5) return { ok: false, why: "Say why, in a few words." };
  return { ok: true, to: def.to };
}
