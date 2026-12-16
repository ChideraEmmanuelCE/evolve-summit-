import { NextRequest, NextResponse } from "next/server";
import { hasDatabaseConfig, supabaseRequest } from "@/lib/server/supabase-rest";
export const runtime = "nodejs";
function authorized(request: NextRequest) {
  const header = request.headers.get("authorization") || "";
  const adminToken = process.env.EBS_ADMIN_TOKEN;
  const staffToken = process.env.EBS_STAFF_TOKEN;
  return Boolean((adminToken && header === `Bearer ${adminToken}`) || (staffToken && header === `Bearer ${staffToken}`));
}
export async function GET(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasDatabaseConfig()) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  try {
    const logs = await supabaseRequest<Array<Record<string, unknown>>>(
      "event_operation_logs?select=id,reference,attendee_name,action,details,created_at&order=created_at.desc&limit=100"
    );
    return NextResponse.json({ activity: logs });
  } catch (error) {
    console.error("Event activity fetch failed", error);
    return NextResponse.json({ error: "Could not load event activity." }, { status: 500 });
  }
}
