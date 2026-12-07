import { isPlainDate, type PlainDate } from "../workplan/plain-date.js";
import { CHANNELS, isChannelKey, type ChannelKey } from "./channels.js";
import { isCategoryKey, type CategoryKey } from "./categories.js";
import { MAX_SUMMARY, type FeedbackCase } from "./case-model.js";

export interface NewCaseInput {
  channel: string;
  category: string;
  summary: string;
  receivedOn: string;
  placeId?: string | null;
  anonymous?: boolean;
  /** True when the person gave a way to reach them back (kept apart from the case). */
  hasContact?: boolean;
}

export type CaseProblemCode = "CHANNEL_UNKNOWN" | "CATEGORY_UNKNOWN" | "SUMMARY_EMPTY" | "SUMMARY_TOO_LONG" | "DATE_INVALID" | "DATE_IN_FUTURE" | "ANONYMOUS_WITH_CONTACT";
export interface CaseProblem { code: CaseProblemCode; message: string }
export type CaseCheck = { ok: true; value: { channel: ChannelKey; category: CategoryKey; summary: string; receivedOn: PlainDate; placeId: string | null; anonymous: boolean } } | { ok: false; problem: CaseProblem };

const no = (code: CaseProblemCode, message: string): CaseCheck => ({ ok: false, problem: { code, message } });

/** The cleaned new case, or the one thing to fix. An anonymous case never carries a contact. */
export function checkNewCase(input: NewCaseInput, today: PlainDate): CaseCheck {
  if (!isChannelKey(input.channel)) return no("CHANNEL_UNKNOWN", "Choose how this feedback arrived.");
  if (!isCategoryKey(input.category)) return no("CATEGORY_UNKNOWN", "Choose what the feedback is about.");
  const summary = input.summary.replace(/\s+/g, " ").trim();
  if (!summary) return no("SUMMARY_EMPTY", "Write what was said.");
  if (summary.length > MAX_SUMMARY) return no("SUMMARY_TOO_LONG", `Keep it to ${MAX_SUMMARY} characters; add the rest as a note.`);
  if (!isPlainDate(input.receivedOn)) return no("DATE_INVALID", "Give the day it arrived.");
  if (input.receivedOn > today) return no("DATE_IN_FUTURE", "The day it arrived cannot be in the future.");
  if (input.anonymous && input.hasContact) return no("ANONYMOUS_WITH_CONTACT", "An anonymous case cannot hold contact details.");
  return { ok: true, value: { channel: input.channel, category: input.category, summary, receivedOn: input.receivedOn, placeId: input.placeId ?? null, anonymous: input.anonymous === true } };
}

/** Whether a reply can reach the sender: through the channel, or through the follow-up code of an anonymous case. */
export function canReplyTo(c: Pick<FeedbackCase, "channel" | "anonymous">, hasContact: boolean): boolean {
  if (c.anonymous) return true; // by follow-up code
  return hasContact || CHANNELS[c.channel].canReply;
}
