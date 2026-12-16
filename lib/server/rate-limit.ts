import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { supabaseRequest } from "@/lib/server/supabase-rest";

type RateLimitResult = { allowed: boolean; retry_after_seconds: number };

export async function enforcePublicRateLimit(
  request: NextRequest,
  route: "registration" | "application",
  maxRequests = 5,
  windowSeconds = 900
): Promise<NextResponse | null> {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const address = request.headers.get("x-real-ip") || request.headers.get("cf-connecting-ip") || forwarded || "unknown";
  const userAgent = request.headers.get("user-agent") || "unknown";
  const keyHash = createHash("sha256")
    .update(`${route}:${address}:${userAgent}`)
    .digest("hex");

  try {
    const rows = await supabaseRequest<RateLimitResult[]>("rpc/consume_public_rate_limit", {
      method: "POST",
      body: JSON.stringify({
        p_key_hash: keyHash,
        p_window_seconds: windowSeconds,
        p_max_requests: maxRequests
      })
    });
    if (rows[0]?.allowed) return null;
    const retryAfter = Math.max(1, Number(rows[0]?.retry_after_seconds) || windowSeconds);
    return NextResponse.json(
      { error: "Too many submissions. Please wait before trying again." },
      { status: 429, headers: { "Retry-After": String(retryAfter), "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Public form rate limit could not be checked", error);
    return NextResponse.json(
      { error: "Submissions are temporarily unavailable. Please try again later." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
