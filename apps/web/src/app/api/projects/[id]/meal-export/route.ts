import { NextRequest } from "next/server";
import { getSessionToken } from "@/lib/session-server";
import { apiBaseUrl } from "@/lib/server/api-gateway";

export const dynamic = "force-dynamic";

/** Files the MEAL modules build (an indicator reference sheet as CSV, an IATI results fragment as XML), forwarded with the session. */
export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const token = await getSessionToken();
  if (!token) return new Response("Unauthorized", { status: 401 });
  const { id } = await context.params;
  const kind = request.nextUrl.searchParams.get("kind");
  const base = `${apiBaseUrl()}/v1/projects/${encodeURIComponent(id)}`;
  let url: string, type: string;
  if (kind === "reference") {
    url = `${base}/indicators/${encodeURIComponent(request.nextUrl.searchParams.get("indicatorId") ?? "")}/reference-sheet?format=csv`;
    type = "text/csv; charset=utf-8";
  } else if (kind === "iati") {
    url = `${base}/iati-results?identifier=${encodeURIComponent(request.nextUrl.searchParams.get("identifier") ?? "")}`;
    type = "application/xml; charset=utf-8";
  } else return new Response("Not found", { status: 404 });
  let upstream: Response;
  try { upstream = await fetch(url, { headers: { authorization: `Bearer ${token}` }, cache: "no-store" }); } catch { return new Response("Service unavailable", { status: 502 }); }
  if (!upstream.ok) {
    const problem = await upstream.json().catch(() => null) as { title?: string; detail?: string } | null;
    return new Response(problem?.detail ?? problem?.title ?? "This file is not available.", { status: upstream.status });
  }
  return new Response(await upstream.arrayBuffer(), { status: 200, headers: { "content-type": type, "content-disposition": upstream.headers.get("content-disposition") ?? "attachment", "x-content-type-options": "nosniff", "cache-control": "private, no-store" } });
}
