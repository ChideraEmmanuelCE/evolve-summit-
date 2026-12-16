import { NextRequest, NextResponse } from "next/server";
import { hasDatabaseConfig, supabaseRequest } from "@/lib/server/supabase-rest";

export const runtime = "nodejs";

function authorized(request: NextRequest) {
  const token = process.env.EBS_ADMIN_TOKEN;
  const header = request.headers.get("authorization") || "";
  return Boolean(token && header === `Bearer ${token}`);
}

export async function GET(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasDatabaseConfig()) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });

  try {
    const rows = await supabaseRequest<Array<Record<string, unknown>>>(
      "event_registrations?select=id,reference,full_name,email,phone,ticket_type,ticket_price_ngn,status,payment_status,checked_in_at,created_at&order=created_at.desc&limit=500"
    );
    const paid = rows.filter(row => row.payment_status === "paid");
    return NextResponse.json({
      registrations: rows,
      summary: {
        total: rows.length,
        paid: paid.length,
        pending: rows.filter(row => row.payment_status === "unpaid" || row.payment_status === "pending").length,
        checkedIn: rows.filter(row => Boolean(row.checked_in_at)).length,
        revenueNgn: paid.reduce((sum, row) => sum + Number(row.ticket_price_ngn || 0), 0)
      }
    });
  } catch (error) {
    console.error("Admin registrations fetch failed", error);
    return NextResponse.json({ error: "Could not load registrations." }, { status: 500 });
  }
}
