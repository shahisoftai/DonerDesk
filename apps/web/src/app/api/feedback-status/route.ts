import { NextRequest } from "next/server";
import { apiBaseUrl } from "@/lib/server/api-gateway";

export const dynamic = "force-dynamic";
const headers = { "content-type": "application/json; charset=utf-8", "cache-control": "private, no-store", "x-robots-tag": "noindex, nofollow" };

/** How a case is going, for someone holding its follow-up code. Nothing is forwarded but the code. */
export async function POST(request: NextRequest) {
  const body = await request.text();
  if (body.length > 500) return Response.json({ title: "That is not a code." }, { status: 413 });
  try {
    const upstream = await fetch(`${apiBaseUrl()}/public/feedback-status`, { method: "POST", headers: { "content-type": "application/json" }, body, cache: "no-store" });
    return new Response(await upstream.text(), { status: upstream.status, headers });
  } catch { return Response.json({ title: "Service unavailable" }, { status: 502 }); }
}
