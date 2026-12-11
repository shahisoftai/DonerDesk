import { chooseFromListAction } from "@/lib/actions/lists";
import type { FillContext } from "./field-types";

/** The online source of choices for a "choose from a list" question. Offline and public pages pass none, and the question says so. */
export const chooseFromOnline: NonNullable<FillContext["chooseFrom"]> = async (listId, search) => {
  const r = await chooseFromListAction(listId, search);
  return r.ok ? { ok: true, choices: r.value } : { ok: false, message: r.error.message };
};
