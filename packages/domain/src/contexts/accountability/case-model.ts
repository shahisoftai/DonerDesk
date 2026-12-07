import type { PlainDate } from "../workplan/plain-date.js";
import type { CategoryKey } from "./categories.js";
import type { ChannelKey } from "./channels.js";

export const CASE_STATES = ["RECEIVED", "ACKNOWLEDGED", "INVESTIGATING", "REFERRED", "RESOLVED", "CLOSED", "SET_ASIDE"] as const;
export type CaseState = (typeof CASE_STATES)[number];

/** A piece of feedback and where it stands. It holds no name or contact: those live in a restricted record of their own. */
export interface FeedbackCase {
  id: string;
  projectId: string;
  channel: ChannelKey;
  category: CategoryKey;
  /** What was said, in the sender's words. */
  summary: string;
  receivedOn: PlainDate;
  /** A place from the organisation's one place tree. */
  placeId: string | null;
  anonymous: boolean;
  state: CaseState;
  loggedById: string | null;
  handlerId: string | null;
  acknowledgedOn: PlainDate | null;
  resolvedOn: PlainDate | null;
  closedOn: PlainDate | null;
  /** What was decided and done. Required to resolve. */
  outcome: string | null;
  /** How the person was told (or why they could not be). Required to close. */
  loopNote: string | null;
  referredTo: string | null;
  /** Why a test, duplicate or not genuine case was set aside. Never deleted: the record and its reason stay. */
  setAsideReason?: string | null;
  /** The reminders already sent for this case (`ACK:BREACHED` ...), so each goes out once. */
  reminded?: string[];
}

export const MAX_SUMMARY = 2000;
export const MAX_NOTE = 1000;
