import { NextRequest, NextResponse } from "next/server";
import { hasDatabaseConfig, supabaseRequest } from "@/lib/server/supabase-rest";

export const runtime = "nodejs";

function authorized(request: NextRequest) {
  const token = process.env.EBS_ADMIN_TOKEN;
  return Boolean(token && request.headers.get("authorization") === `Bearer ${token}`);
}
function escapeHtml(value: unknown) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

export async function POST(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Organiser access required." }, { status: 401 });
  if (!hasDatabaseConfig()) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  const emailKey = process.env.RESEND_API_KEY;
  const from = process.env.EBS_EMAIL_FROM;
  if (!emailKey || !from) return NextResponse.json({ error: "Email delivery is not configured. Set RESEND_API_KEY and EBS_EMAIL_FROM first." }, { status: 503 });

  try {
    const body = await request.json();
    const id = typeof body.id === "string" ? body.id : "";
    if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Invalid attendee record." }, { status: 400 });
    const rows = await supabaseRequest<Array<{ id: string; reference: string; full_name: string; email: string; ticket_type: string; ticket_price_ngn: number; status: string }>>(
      "event_registrations?id=eq." + encodeURIComponent(id) + "&select=id,reference,full_name,email,ticket_type,ticket_price_ngn,status&limit=1"
    );
    const attendee = rows[0];
    if (!attendee) return NextResponse.json({ error: "Attendee record not found." }, { status: 404 });
    if (attendee.status === "cancelled") return NextResponse.json({ error: "This registration has been cancelled. Its acknowledgement cannot be resent." }, { status: 409 });

    const ticketNames: Record<string, string> = { explorer: "Explorer", creator: "Creator", executive: "Executive" };
    const ticketName = ticketNames[attendee.ticket_type] || "Summit attendee";
    const site = process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin;
    const html = `<div style="font-family:Arial,sans-serif;color:#10112f;max-width:600px;margin:auto"><p style="letter-spacing:3px;color:#1755d1">EVOLVE BUSINESS SUMMIT 2027</p><h1>Your registration acknowledgement</h1><p>Hello ${escapeHtml(attendee.full_name)},</p><p>Your attendee reference is <strong>${escapeHtml(attendee.reference)}</strong>.</p><p><strong>Ticket category:</strong> ${escapeHtml(ticketName)}<br/><strong>Proposed price:</strong> ₦${Number(attendee.ticket_price_ngn || 0).toLocaleString("en-NG")}<br/><strong>Event:</strong> March 2027, Nigeria. Exact date and venue to be announced.</p><p>This message is an acknowledgement of registration only. It is not a paid ticket or confirmation of admission. Payment is not enabled.</p><p><a href="${escapeHtml(site)}">Visit the summit website</a>.</p></div>`;
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${emailKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [attendee.email], subject: "Your EVOLVE Summit registration acknowledgement", html })
    });
    if (!response.ok) {
      console.error("Admin acknowledgement resend failed", await response.text());
      return NextResponse.json({ error: "The email provider could not send the acknowledgement. Check the sender configuration and try again." }, { status: 502 });
    }
    try {
      const recipientDomain = attendee.email.split("@")[1]?.toLowerCase() || "unknown";
      await supabaseRequest("event_operation_logs", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({
          registration_id: attendee.id,
          reference: attendee.reference,
          attendee_name: attendee.full_name,
          action: "acknowledgement_resent",
          details: { recipient_domain: recipientDomain, ticket_type: attendee.ticket_type, actor: "organiser" }
        })
      });
    } catch (logError) {
      console.error("Acknowledgement resend audit log could not be written", logError);
    }
    return NextResponse.json({ ok: true, message: `Acknowledgement sent to ${attendee.email}.` });
  } catch (error) {
    console.error("Admin acknowledgement resend failed", error);
    return NextResponse.json({ error: "Could not resend the acknowledgement." }, { status: 500 });
  }
}
