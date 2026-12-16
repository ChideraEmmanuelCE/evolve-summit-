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


export async function PATCH(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasDatabaseConfig()) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  try {
    const body = await request.json();
    const id = typeof body.id === "string" ? body.id : "";
    if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Invalid attendee record." }, { status: 400 });

    if (body.action === "cancel") {
      const rows = await supabaseRequest<Array<{ id: string; status: string; reference: string; full_name: string }>>(
        "event_registrations?id=eq." + encodeURIComponent(id) + "&status=eq.pending&payment_status=in.(unpaid,pending)&checked_in_at=is.null&select=id,status,reference,full_name",
        { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ status: "cancelled" }) }
      );
      if (!rows[0]) return NextResponse.json({ error: "This registration cannot be cancelled. Only unpaid, pending and not-yet-checked-in registrations are eligible." }, { status: 409 });
      try { await supabaseRequest("event_operation_logs", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ registration_id: rows[0].id, reference: rows[0].reference, attendee_name: rows[0].full_name, action: "registration_cancelled", details: {} }) }); } catch (logError) { console.error("Cancellation audit log could not be written", logError); }
      return NextResponse.json({ ok: true, status: rows[0].status });
    }

    if (body.action === "update") {
      const full_name = typeof body.full_name === "string" ? body.full_name.trim().replace(/[<>]/g, "").slice(0, 120) : "";
      const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 254) : "";
      const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 30) : "";
      if (full_name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.replace(/\D/g, "").length < 7) {
        return NextResponse.json({ error: "Enter a valid name, email address and phone number." }, { status: 400 });
      }
      const rows = await supabaseRequest<Array<{ id: string; reference: string; full_name: string }>>(
        "event_registrations?id=eq." + encodeURIComponent(id) + "&select=id,reference,full_name",
        { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ full_name, email, phone }) }
      );
      if (!rows[0]) return NextResponse.json({ error: "Attendee record not found." }, { status: 404 });
      try { await supabaseRequest("event_operation_logs", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ registration_id: rows[0].id, reference: rows[0].reference, attendee_name: rows[0].full_name, action: "attendee_updated", details: { updated_fields: ["full_name", "email", "phone"] } }) }); } catch (logError) { console.error("Attendee update audit log could not be written", logError); }
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Unsupported attendee action." }, { status: 400 });
  } catch (error) {
    console.error("Admin attendee update failed", error);
    return NextResponse.json({ error: "Could not update attendee record." }, { status: 500 });
  }
}
