import type { ReactNode } from "react";
import { Tx } from "./Tx";

/**
 * A text prop (a title, a label, a hint) shown in the person's language: a plain string is looked up like any `<Tx>` sentence, anything else
 * (an element, a number) is shown as it is. A sentence with no translation reads in English, so a gap never breaks a screen.
 */
export function txNode(value: ReactNode): ReactNode {
  return typeof value === "string" && /\p{L}/u.test(value) ? <Tx s={value} /> : value;
}
