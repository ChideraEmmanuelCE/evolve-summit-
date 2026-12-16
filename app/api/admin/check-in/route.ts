import { NextRequest, NextResponse } from "next/server";
import { hasDatabaseConfig, supabaseRequest } from "@/lib/server/supabase-rest";
export const runtime = "nodejs";
function authorized(request: NextRequest) {
  const header = request.headers.get("authorization") || "";
  const adminToken = process.env.EBS_ADMIN_TOKEN;
  const staffToken = process.env.EBS_STAFF_TOKEN;
  return Boolean((adminToken && header === `Bearer ${adminToken}`) || (staffToken && header === `Bearer ${staffToken}`));
}
type Attendee = { id: string; reference: string; full_name: string; ticket_type: string; payment_status: string; status: string; checked_in_at: string | null };
export async function POST(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasDatabaseConfig()) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  try {
    const body = await request.json();
    const reference = typeof body.reference === "string" ? body.reference.trim().toUpperCase().slice(0, 40) : "";
    const operatorName = typeof body.operator_name === "string" ? body.operator_name.trim().replace(/[<>]/g, "").slice(0, 100) : "";
    if (operatorName.length < 2) return NextResponse.json({ error: "Enter the gate operator name or staff label before checking in an attendee." }, { status: 400 });
    if (!/^EBS27-[A-F0-9]{10}$/.test(reference)) return NextResponse.json({ error: "Enter a valid attendee reference." }, { status: 400 });
    const found = await supabaseRequest<Attendee[]>(`event_registrations?select=id,reference,full_name,ticket_type,payment_status,status,checked_in_at&reference=eq.${encodeURIComponent(reference)}&limit=1`);
    const attendee = found[0];
    if (!attendee) return NextResponse.json({ error: "No registration matches this reference." }, { status: 404 });
    if (attendee.payment_status !== "paid" || attendee.status !== "confirmed") {
      return NextResponse.json({ error: "This registration is not eligible for admission. Confirm payment and attendee status first.", attendee }, { status: 409 });
    }
    if (attendee.checked_in_at) return NextResponse.json({ ok: true, alreadyCheckedIn: true, attendee });
    const updated = await supabaseRequest<Attendee[]>(`event_registrations?id=eq.${attendee.id}&checked_in_at=is.null&select=id,reference,full_name,ticket_type,payment_status,status,checked_in_at`, {
      method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ checked_in_at: new Date().toISOString() })
    });
    if (!updated[0]) return NextResponse.json({ error: "This ticket has just been checked in by another staff member. Refresh the record." }, { status: 409 });
    try {
      await supabaseRequest("event_operation_logs", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({
          registration_id: attendee.id,
          reference: attendee.reference,
          attendee_name: attendee.full_name,
          action: "checked_in",
          details: { ticket_type: attendee.ticket_type, operator_name: operatorName }
        })
      });
    } catch (logError) {
      console.error("Check-in audit log could not be written", logError);
    }
    return NextResponse.json({ ok: true, attendee: updated[0] });
  } catch (error) {
    console.error("Check-in failed", error);
    return NextResponse.json({ error: "Check-in could not be completed." }, { status: 500 });
  }
}
