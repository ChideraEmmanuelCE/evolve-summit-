import { NextRequest, NextResponse } from "next/server";
import { hasDatabaseConfig, supabaseRequest } from "@/lib/server/supabase-rest";
export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  const token = process.env.EBS_ADMIN_TOKEN;
  if (!token || request.headers.get("authorization") !== `Bearer ${token}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasDatabaseConfig()) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  try {
    const rows = await supabaseRequest<Array<Record<string, unknown>>>("event_registrations?select=reference,full_name,email,phone,ticket_type,ticket_price_ngn,status,payment_status,checked_in_at,created_at&order=created_at.desc&limit=5000");
    const columns = ["reference","full_name","email","phone","ticket_type","ticket_price_ngn","status","payment_status","checked_in_at","created_at"];
    const quote = (value: unknown) => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const csv = [columns.join(","), ...rows.map(row => columns.map(key => quote(row[key])).join(","))].join("\r\n");
    return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="evolve-summit-attendees.csv"', "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Attendee export failed", error);
    return NextResponse.json({ error: "Export could not be generated." }, { status: 500 });
  }
}
