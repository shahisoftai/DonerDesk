"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Goes to another address from the browser. A server `redirect()` thrown after the page has begun to stream made React report error #310 in the
 * console on the wizard's first open; this does the same move without that error. The address must be in the app (a single leading slash).
 */
export function ClientRedirect({ href }: { href: string }) {
  const router = useRouter();
  useEffect(() => { if (/^\/(?!\/)/.test(href)) router.replace(href); }, [href, router]);
  return <p role="status" className="mx-auto max-w-xl p-6 text-sm">…</p>;
}
