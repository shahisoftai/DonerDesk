import { NextRequest } from "next/server";
import { getSessionToken } from "@/lib/session-server";
import { apiBaseUrl } from "@/lib/server/api-gateway";

export const dynamic = "force-dynamic";

/** An entry's history as a file (Phase 72.4): built by the API under the person's own access; this forwards the download with the session. */
export async function GET(_request: NextRequest, { params }: { params: Promise<{ entryId: string }> }) {
  const { entryId } = await params;
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(entryId)) return new Response("Not found", { status: 404 });
  const token = await getSessionToken();
  if (!token) return new Response("Unauthorized", { status: 401 });
  let upstream: Response;
  try { upstream = await fetch(`${apiBaseUrl()}/v1/list-entries/${entryId}/history.csv`, { headers: { authorization: `Bearer ${token}` }, cache: "no-store" }); } catch { return new Response("Service unavailable", { status: 502 }); }
  if (!upstream.ok) return new Response("The history is not available", { status: upstream.status });
  return new Response(await upstream.arrayBuffer(), { status: 200, headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": 'attachment; filename="history.csv"', "x-content-type-options": "nosniff", "cache-control": "private, no-store" } });
}
