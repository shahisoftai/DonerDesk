import type { PlainDate } from "../workplan/plain-date.js";
import { MAX_NOTE, type CaseState, type FeedbackCase } from "./case-model.js";

/**
 * Every change of state is a row: where it may start, where it goes, what it needs, and what it records. The aggregate asks this table;
 * the screen asks it too, so a button is offered only when the move would be accepted.
 */
export interface MoveInput { handlerId?: string | null; referredTo?: string | null; outcome?: string | null; loopNote?: string | null; reason?: string | null }
export interface MoveDef {
  key: string;
  label: string;
  from: ReadonlyArray<CaseState>;
  to: CaseState;
  /** Returns the missing thing, in words for the person, or null when the input is enough. */
  needs: (c: FeedbackCase, input: MoveInput) => string | null;
  apply: (c: FeedbackCase, input: MoveInput, today: PlainDate) => FeedbackCase;
}

const text = (v: string | null | undefined) => (v ?? "").replace(/\s+/g, " ").trim();
const longEnough = (v: string | null | undefined, min: number) => text(v).length >= min;

export const CASE_MOVES = {
  ACKNOWLEDGE: {
    key: "ACKNOWLEDGE", label: "Mark as acknowledged", from: ["RECEIVED"], to: "ACKNOWLEDGED",
    needs: () => null,
    apply: (c, _i, today) => ({ ...c, state: "ACKNOWLEDGED", acknowledgedOn: today }),
  },
  START: {
    key: "START", label: "Start looking into it", from: ["RECEIVED", "ACKNOWLEDGED", "REFERRED"], to: "INVESTIGATING",
    needs: (c, i) => ((i.handlerId ?? c.handlerId) ? null : "Choose who is looking into it."),
    apply: (c, i, today) => ({ ...c, state: "INVESTIGATING", handlerId: i.handlerId ?? c.handlerId, acknowledgedOn: c.acknowledgedOn ?? today }),
  },
  REFER: {
    key: "REFER", label: "Refer to someone else", from: ["ACKNOWLEDGED", "INVESTIGATING"], to: "REFERRED",
    needs: (_c, i) => (longEnough(i.referredTo, 2) ? null : "Say who it was referred to."),
    apply: (c, i) => ({ ...c, state: "REFERRED", referredTo: text(i.referredTo).slice(0, MAX_NOTE) }),
  },
  RESOLVE: {
    key: "RESOLVE", label: "Record the outcome", from: ["ACKNOWLEDGED", "INVESTIGATING", "REFERRED"], to: "RESOLVED",
    needs: (_c, i) => (longEnough(i.outcome, 10) ? null : "Write what was decided or done (at least a short sentence)."),
    apply: (c, i, today) => ({ ...c, state: "RESOLVED", outcome: text(i.outcome).slice(0, MAX_NOTE), resolvedOn: today, acknowledgedOn: c.acknowledgedOn ?? today }),
  },
  CLOSE: {
    key: "CLOSE", label: "Close the loop", from: ["RESOLVED"], to: "CLOSED",
    needs: (_c, i) => (longEnough(i.loopNote, 5) ? null : "Say how the person was told, or why they could not be."),
    apply: (c, i, today) => ({ ...c, state: "CLOSED", loopNote: text(i.loopNote).slice(0, MAX_NOTE), closedOn: today }),
  },
  SET_ASIDE: {
    key: "SET_ASIDE", label: "Set aside (test, duplicate or not genuine)", from: ["RECEIVED", "ACKNOWLEDGED", "INVESTIGATING", "REFERRED"], to: "SET_ASIDE",
    needs: (_c, i) => (longEnough(i.reason, 10) ? null : "Say why it is being set aside (a short sentence). It is kept, with the reason; nothing is deleted."),
    apply: (c, i, today) => ({ ...c, state: "SET_ASIDE", setAsideReason: text(i.reason).slice(0, MAX_NOTE), closedOn: today }),
  },
  REOPEN: {
    key: "REOPEN", label: "Reopen", from: ["RESOLVED", "CLOSED", "SET_ASIDE"], to: "INVESTIGATING",
    needs: (_c, i) => (longEnough(i.reason, 10) ? null : "Say why it is being reopened."),
    apply: (c) => ({ ...c, state: "INVESTIGATING", resolvedOn: null, closedOn: null, setAsideReason: null }),
  },
} as const satisfies Record<string, MoveDef>;

export type MoveKey = keyof typeof CASE_MOVES;
export const MOVE_KEYS = Object.keys(CASE_MOVES) as MoveKey[];

/** The moves a case can make now (what the screen offers). */
export function movesFrom(state: CaseState): MoveKey[] {
  return MOVE_KEYS.filter((k) => (CASE_MOVES[k].from as ReadonlyArray<CaseState>).includes(state));
}

export type MoveResult = { ok: true; value: FeedbackCase } | { ok: false; reason: string };

export function applyMove(c: FeedbackCase, move: MoveKey, input: MoveInput, today: PlainDate): MoveResult {
  const def: MoveDef = CASE_MOVES[move];
  if (!def.from.includes(c.state)) return { ok: false, reason: "That is not possible at this stage." };
  const missing = def.needs(c, input);
  if (missing) return { ok: false, reason: missing };
  return { ok: true, value: def.apply(c, input, today) };
}

/** The one thing to do next, for the "Do this next" line. */
export function nextMove(state: CaseState): MoveKey | null {
  const order: Record<CaseState, MoveKey | null> = { RECEIVED: "ACKNOWLEDGE", ACKNOWLEDGED: "START", INVESTIGATING: "RESOLVE", REFERRED: "START", RESOLVED: "CLOSE", CLOSED: null, SET_ASIDE: null };
  return order[state];
}
