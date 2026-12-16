import { NextRequest, NextResponse } from "next/server";
import { hasDatabaseConfig, supabaseRequest } from "@/lib/server/supabase-rest";
export const runtime = "nodejs";
function role(request: NextRequest): "admin" | "staff" | null {
  const header = request.headers.get("authorization") || "";
  if (process.env.EBS_ADMIN_TOKEN && header === `Bearer ${process.env.EBS_ADMIN_TOKEN}`) return "admin";
  if (process.env.EBS_STAFF_TOKEN && header === `Bearer ${process.env.EBS_STAFF_TOKEN}`) return "staff";
  return null;
}
const clean = (value: unknown, max: number) => typeof value === "string" ? value.trim().replace(/[<>]/g, "").slice(0, max) : "";
const categories = ["safety","medical","accessibility","venue","technical","security","other"];
const severities = ["low","medium","high","critical"];
const statuses = ["open","monitoring","resolved"];
type Incident = { id:string; incident_reference:string; category:string; severity:string; summary:string; description:string; location:string|null; reported_by:string|null; status:string; resolution_note:string|null; created_at:string; updated_at:string };
export async function GET(request: NextRequest) {
  if (role(request) !== "admin") return NextResponse.json({ error: "Organiser access required." }, { status: 401 });
  if (!hasDatabaseConfig()) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  try {
    const incidents = await supabaseRequest<Incident[]>("event_incidents?select=*&order=created_at.desc&limit=300");
    return NextResponse.json({ incidents, summary: { total: incidents.length, open: incidents.filter(x=>x.status==="open").length, highPriority: incidents.filter(x=>["high","critical"].includes(x.severity)&&x.status!=="resolved").length, resolved: incidents.filter(x=>x.status==="resolved").length } });
  } catch (error) {
    console.error("Incident list failed", error);
    return NextResponse.json({ error: "Could not load incident reports." }, { status: 500 });
  }
}
export async function POST(request: NextRequest) {
  if (!role(request)) return NextResponse.json({ error: "Gate staff or organiser access required." }, { status: 401 });
  if (!hasDatabaseConfig()) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  try {
    const body = await request.json();
    const category = clean(body.category, 30).toLowerCase();
    const severity = clean(body.severity, 20).toLowerCase();
    const summary = clean(body.summary, 120);
    const description = clean(body.description, 2000);
    const location = clean(body.location, 120);
    const reportedBy = clean(body.reported_by, 100);
    if (!categories.includes(category) || !severities.includes(severity) || summary.length < 5 || description.length < 15) {
      return NextResponse.json({ error: "Choose a valid category and severity, add a short summary and provide at least 15 characters of detail." }, { status: 400 });
    }
    const incident_reference = `EBS-INC-${crypto.randomUUID().replace(/-/g,"").slice(0,8).toUpperCase()}`;
    const rows = await supabaseRequest<Incident[]>("event_incidents?select=*", { method:"POST", headers:{Prefer:"return=representation"}, body:JSON.stringify({incident_reference,category,severity,summary,description,location:location||null,reported_by:reportedBy||null}) });
    return NextResponse.json({ ok:true, incident:rows[0] }, { status:201 });
  } catch (error) {
    console.error("Incident submission failed", error);
    return NextResponse.json({ error: "Could not record this incident." }, { status:500 });
  }
}
export async function PATCH(request: NextRequest) {
  if (role(request) !== "admin") return NextResponse.json({ error: "Organiser access required." }, { status: 401 });
  if (!hasDatabaseConfig()) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  try {
    const body = await request.json();
    const id = clean(body.id, 36);
    const status = clean(body.status, 20).toLowerCase();
    const resolution_note = clean(body.resolution_note, 1500);
    if (!/^[0-9a-f-]{36}$/i.test(id) || !statuses.includes(status)) return NextResponse.json({ error:"Invalid incident update." }, { status:400 });
    const rows = await supabaseRequest<Incident[]>(`event_incidents?id=eq.${encodeURIComponent(id)}&select=*`, { method:"PATCH", headers:{Prefer:"return=representation"}, body:JSON.stringify({status,resolution_note:resolution_note||null}) });
    if (!rows[0]) return NextResponse.json({ error:"Incident not found." }, { status:404 });
    return NextResponse.json({ ok:true, incident:rows[0] });
  } catch (error) {
    console.error("Incident update failed", error);
    return NextResponse.json({ error:"Could not update incident." }, { status:500 });
  }
}
