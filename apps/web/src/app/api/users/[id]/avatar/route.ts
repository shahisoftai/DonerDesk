import { NextRequest } from "next/server";
import { getSessionToken } from "@/lib/session-server";
import { apiBaseUrl } from "@/lib/server/api-gateway";

export const dynamic = "force-dynamic";

/** A profile picture for the signed-in person (the browser cannot send the bearer header itself). Revalidated by tag, so a new picture shows at once. */
export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const token = await getSessionToken();
  if (!token) return new Response("Unauthorized", { status: 401 });
  const { id } = await context.params;
  try {
    const headers: Record<string, string> = { authorization: `Bearer ${token}` };
    const tag = request.headers.get("if-none-match");
    if (tag) headers["if-none-match"] = tag;
    const upstream = await fetch(`${apiBaseUrl()}/v1/users/${encodeURIComponent(id)}/avatar`, { headers, cache: "no-store" });
    if (upstream.status === 304) return new Response(null, { status: 304, headers: { "cache-control": "private, no-cache" } });
    if (!upstream.ok) return new Response("No picture", { status: upstream.status });
    const out = new Headers({ "content-type": upstream.headers.get("content-type") ?? "image/png", "x-content-type-options": "nosniff", "cache-control": "private, no-cache" });
    const etag = upstream.headers.get("etag");
    if (etag) out.set("etag", etag);
    return new Response(await upstream.arrayBuffer(), { status: 200, headers: out });
  } catch {
    return new Response("Service unavailable", { status: 502 });
  }
}
