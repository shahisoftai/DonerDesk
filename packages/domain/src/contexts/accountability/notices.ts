import type { PlainDate } from "../workplan/plain-date.js";
import { CATEGORIES, isSensitiveCategory } from "./categories.js";
import type { FeedbackCase } from "./case-model.js";
import { caseClocks, type CaseClocks } from "./sla.js";

/**
 * What people are told about a case, and when. A notice never carries what the person said. A notice about a sensitive case does not even name its
 * topic: it only says that a sensitive case needs someone. Pure; sending is the application's job.
 */
export type CaseEvent = "ASSIGNED" | "SENSITIVE_RECORDED" | "ACK_DUE_SOON" | "ACK_BREACHED" | "ANS_DUE_SOON" | "ANS_BREACHED";
export interface CaseNotice { title: string; message: string; /** Past its limit, or a sensitive case: "only urgent" people are still emailed. */ urgent: boolean }

const GENERIC = "A sensitive case needs attention";
export function noticeFor(event: CaseEvent, c: Pick<FeedbackCase, "category" | "receivedOn">, dueOn?: PlainDate | null): CaseNotice {
  const sensitive = isSensitiveCategory(c.category);
  const about = sensitive ? "" : ` about "${CATEGORIES[c.category].label.toLowerCase()}"`;
  const due = dueOn ? ` Its limit is ${dueOn}.` : "";
  const open = "Open the project's Feedback page to see it.";
  switch (event) {
    case "ASSIGNED": return { title: sensitive ? "You were given a sensitive case" : "You were given a feedback case", message: `A case${about} received on ${c.receivedOn} is now yours to look into.${due} ${open}`, urgent: sensitive };
    case "SENSITIVE_RECORDED": return { title: "A sensitive case was recorded", message: `A new sensitive case was recorded on ${c.receivedOn}. Only people named for sensitive cases are told. ${open}`, urgent: true };
    case "ACK_DUE_SOON": return { title: sensitive ? GENERIC : "A feedback case needs a first reply soon", message: `A case${about} received on ${c.receivedOn} has not been acknowledged.${due} ${open}`, urgent: sensitive };
    case "ACK_BREACHED": return { title: sensitive ? GENERIC : "A feedback case is past its time to acknowledge", message: `A case${about} received on ${c.receivedOn} was not acknowledged in time.${due} ${open}`, urgent: true };
    case "ANS_DUE_SOON": return { title: sensitive ? GENERIC : "A feedback case needs an answer soon", message: `A case${about} received on ${c.receivedOn} has no recorded outcome yet.${due} ${open}`, urgent: sensitive };
    case "ANS_BREACHED": return { title: sensitive ? GENERIC : "A feedback case is past its time to answer", message: `A case${about} received on ${c.receivedOn} still has no recorded outcome.${due} ${open}`, urgent: true };
  }
}

export interface DueReminder { /** Stable, so a reminder is sent once per step and state. */ key: string; event: CaseEvent; dueOn: PlainDate }

/**
 * The reminders a case is owed today: only for a step still running (never for one already taken, late or not), and only when it is due within
 * the usual days or past its day. A case that is closed or set aside is owed none.
 */
export function remindersDue(c: Pick<FeedbackCase, "state" | "category" | "receivedOn" | "acknowledgedOn" | "resolvedOn">, today: PlainDate, clocks: CaseClocks = caseClocks(c, today)): DueReminder[] {
  if (c.state === "CLOSED" || c.state === "SET_ASIDE") return [];
  const out: DueReminder[] = [];
  const step = (prefix: "ACK" | "ANS", clock: CaseClocks["acknowledge"]) => {
    if (clock.done) return;
    if (clock.state === "DUE_SOON") out.push({ key: `${prefix}:DUE_SOON`, event: `${prefix}_DUE_SOON`, dueOn: clock.dueOn });
    if (clock.state === "BREACHED") out.push({ key: `${prefix}:BREACHED`, event: `${prefix}_BREACHED`, dueOn: clock.dueOn });
  };
  step("ACK", clocks.acknowledge);
  // Nobody is asked to answer a case that has not even been acknowledged: the first reply is the step that is chased.
  if (clocks.acknowledge.done) step("ANS", clocks.resolve);
  return out;
}
