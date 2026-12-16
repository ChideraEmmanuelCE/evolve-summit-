import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { hasDatabaseConfig, supabaseRequest } from "@/lib/server/supabase-rest";
import { enforcePublicRateLimit } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
const ticketPrices: Record<string, number> = { explorer: 7000, creator: 15000, executive: 55000 };
const ticketNames: Record<string, string> = { explorer: "Explorer", creator: "Creator", executive: "Executive" };
function clean(value: unknown, max = 160) { return typeof value === "string" ? value.trim().replace(/[<>]/g, "").slice(0, max) : ""; }

export async function POST(request: NextRequest) {
  if (process.env.EBS_REGISTRATION_OPEN !== "true") return NextResponse.json({ error: "Registration is not open yet. Please check back after the organisers announce the official launch." }, { status: 503 });
  if (!hasDatabaseConfig()) return NextResponse.json({ error: "Registration is temporarily unavailable." }, { status: 503 });
  const rateLimitResponse = await enforcePublicRateLimit(request, "registration", 5, 900);
  if (rateLimitResponse) return rateLimitResponse;

  try {
    const body = await request.json();
    if (clean(body.company_website, 200)) return NextResponse.json({ ok: true }, { status: 201 });
    const full_name = clean(body.full_name);
    const email = clean(body.email, 254).toLowerCase();
    const phone = clean(body.phone, 30);
    const ticket_type = clean(body.ticket_type, 20).toLowerCase();
    const consentAccepted = body.privacy_consent === true && body.terms_accepted === true;
    if (!consentAccepted) return NextResponse.json({ error: "Please read the privacy notice and accept the event terms before submitting." }, { status: 400 });
    if (full_name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.replace(/\D/g, "").length < 7 || !(ticket_type in ticketPrices)) {
      return NextResponse.json({ error: "Please provide a valid name, email, phone number and ticket selection." }, { status: 400 });
    }
    const reference = `EBS27-${crypto.randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase()}`;
    const rows = await supabaseRequest<Array<{ id: string; reference: string }>>("event_registrations?select=id,reference", {
      method: "POST", headers: { Prefer: "return=representation" },
      body: JSON.stringify({ reference, full_name, email, phone, ticket_type, ticket_price_ngn: ticketPrices[ticket_type], status: "pending", payment_status: "unpaid", privacy_notice_version: "2026-12", privacy_acknowledged_at: new Date().toISOString(), terms_version: "2026-12", terms_accepted_at: new Date().toISOString() })
    });
    const registration = rows[0];
    let ticketQr: string | null = null;
    try { ticketQr = await QRCode.toDataURL(reference, { width: 280, margin: 1, errorCorrectionLevel: "M" }); }
    catch (qrError) { console.error("QR generation failed", qrError); }

    const emailKey = process.env.RESEND_API_KEY;
    const from = process.env.EBS_EMAIL_FROM;
    let emailSent = false;
    if (emailKey && from) {
      const site = process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin;
      const html = `<div style="font-family:Arial,sans-serif;color:#10112f;max-width:600px;margin:auto"><p style="letter-spacing:3px;color:#1755d1">EVOLVE BUSINESS SUMMIT 2027</p><h1>Your registration is recorded.</h1><p>Hello ${full_name.replace(/&/g,"&amp;").replace(/</g,"&lt;")},</p><p>Your attendee reference is <strong>${reference}</strong>. This is a registration acknowledgement, not a paid ticket. Payment is not enabled.</p><p><strong>Ticket:</strong> ${ticketNames[ticket_type]}<br/><strong>Proposed price:</strong> ₦${ticketPrices[ticket_type].toLocaleString("en-NG")}<br/><strong>Event:</strong> March 2027, Nigeria. Exact date and venue to be announced.</p><p>Keep this reference for future event updates. <a href="${site}">Visit the summit website</a>.</p></div>`;
      try {
        const mail = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${emailKey}`, "Content-Type": "application/json" }, body: JSON.stringify({ from, to: [email], subject: "Your EVOLVE Summit registration reference", html }) });
        emailSent = mail.ok;
        if (!mail.ok) console.error("Registration email failed", await mail.text());
      } catch (mailError) { console.error("Registration email error", mailError); }
    }
    return NextResponse.json({ ok: true, registration: { ...registration, ticket_type, ticket_price_ngn: ticketPrices[ticket_type] }, ticketQr, emailSent }, { status: 201 });
  } catch (error) {
    console.error("Registration create failed", error);
    return NextResponse.json({ error: "We could not save your registration. Please try again later." }, { status: 500 });
  }
}
