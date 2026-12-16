import { NextRequest, NextResponse } from "next/server";
import { hasDatabaseConfig, supabaseRequest } from "@/lib/server/supabase-rest";

export const runtime = "nodejs";

const ticketPrices: Record<string, number> = {
  explorer: 7000,
  creator: 15000,
  executive: 55000
};

function clean(value: unknown, max = 160) {
  return typeof value === "string" ? value.trim().replace(/[<>]/g, "").slice(0, max) : "";
}

export async function POST(request: NextRequest) {
  if (process.env.EBS_REGISTRATION_OPEN !== "true") {\n    return NextResponse.json({ error: "Registration is not open yet. Please check back after the organisers announce the official launch." }, { status: 503 });\n  }\n  if (!hasDatabaseConfig()) {
    return NextResponse.json({ error: "Registration is not open yet. Please check back after official launch." }, { status: 503 });
  }

  try {
    const body = await request.json();
    // Honeypot field for basic automated-spam filtering.
    if (clean(body.company_website, 200)) return NextResponse.json({ ok: true }, { status: 201 });

    const full_name = clean(body.full_name);
    const email = clean(body.email, 254).toLowerCase();
    const phone = clean(body.phone, 30);
    const ticket_type = clean(body.ticket_type, 20).toLowerCase();

    if (full_name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.replace(/\D/g, "").length < 7 || !(ticket_type in ticketPrices)) {
      return NextResponse.json({ error: "Please provide valid attendee details and select a ticket." }, { status: 400 });
    }

    const reference = `EBS27-${crypto.randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase()}`;
    const rows = await supabaseRequest<Array<{ id: string; reference: string }>>("event_registrations?select=id,reference", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        reference,
        full_name,
        email,
        phone,
        ticket_type,
        ticket_price_ngn: ticketPrices[ticket_type],
        status: "pending",
        payment_status: "unpaid"
      })
    });
    return NextResponse.json({ ok: true, registration: rows[0] }, { status: 201 });
  } catch (error) {
    console.error("Registration create failed", error);
    return NextResponse.json({ error: "We could not save your registration. Please try again later." }, { status: 500 });
  }
}
