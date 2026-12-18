"use client";

import { OPEN_COOKIE_SETTINGS } from "../domain/consent-events.ts";

import { Tx } from "@/components/i18n/Tx";
/** A footer button that opens the cookie question again, so the choice can be changed as easily as it was made. */
export function CookieSettingsLink({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS))}><Tx s="Cookie settings" /></button>
  );
}
