import { NextRequest, NextResponse } from "next/server";
import { hasDatabaseConfig, supabaseRequest } from "@/lib/server/supabase-rest";

export const runtime = "nodejs";
function authorized(request: NextRequest) {
  const token = process.env.EBS_ADMIN_TOKEN;
  return Boolean(token && request.headers.get("authorization") === `Bearer ${token}`);
}
const clean = (value: unknown, max: number) => typeof value === "string" ? value.trim().replace(/[<>]/g, "").slice(0, max) : "";
const categories = ["programme", "production", "venue", "speakers", "attendees", "safety", "communications", "sponsors", "other"];
const priorities = ["low", "normal", "high", "critical"];
const statuses = ["pending", "in_progress", "completed", "blocked", "cancelled"];
type Task = { id:string; title:string; description:string|null; category:string; owner:string|null; due_at:string|null; priority:string; status:string; notes:string|null; created_at:string; updated_at:string };

async function logAction(task: Task, action: string, details: Record<string, unknown>) {
  try {
    await supabaseRequest("event_operation_logs", {
      method: "POST", headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ action, attendee_name: task.owner || "Event operations", reference: task.id, details: { task_title: task.title, category: task.category, ...details } })
    });
  } catch (error) { console.error("Event-day task audit log could not be written", error); }
}

export async function GET(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Organiser access required." }, { status: 401 });
  if (!hasDatabaseConfig()) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  try {
    const tasks = await supabaseRequest<Task[]>("event_day_tasks?select=*&order=due_at.asc.nullslast,created_at.asc&limit=500");
    return NextResponse.json({ tasks, summary: {
      total: tasks.filter(x => x.status !== "cancelled").length,
      pending: tasks.filter(x => x.status === "pending").length,
      inProgress: tasks.filter(x => x.status === "in_progress").length,
      blocked: tasks.filter(x => x.status === "blocked").length,
      completed: tasks.filter(x => x.status === "completed").length
    }});
  } catch (error) {
    console.error("Event-day control room fetch failed", error);
    return NextResponse.json({ error: "Could not load event-day operations. Confirm the event-day tasks migration has been applied." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Organiser access required." }, { status: 401 });
  if (!hasDatabaseConfig()) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  try {
    const body = await request.json();
    const title = clean(body.title, 140);
    const description = clean(body.description, 1200);
    const category = clean(body.category, 30).toLowerCase();
    const owner = clean(body.owner, 100);
    const priority = clean(body.priority, 20).toLowerCase();
    const dueAt = typeof body.due_at === "string" && body.due_at ? new Date(body.due_at) : null;
    if (title.length < 4 || !categories.includes(category) || !priorities.includes(priority) || (body.due_at && (!dueAt || Number.isNaN(dueAt.getTime())))) {
      return NextResponse.json({ error: "Enter a task title, valid category and priority. Check the optional due date." }, { status: 400 });
    }
    const rows = await supabaseRequest<Task[]>("event_day_tasks?select=*", {
      method: "POST", headers: { Prefer: "return=representation" },
      body: JSON.stringify({ title, description: description || null, category, owner: owner || null, priority, due_at: dueAt?.toISOString() || null })
    });
    if (!rows[0]) return NextResponse.json({ error: "Task was not created." }, { status: 500 });
    await logAction(rows[0], "event_day_task_created", { actor: "organiser" });
    return NextResponse.json({ ok: true, task: rows[0] }, { status: 201 });
  } catch (error) {
    console.error("Event-day task creation failed", error);
    return NextResponse.json({ error: "Could not create the task. Check that the event-day tasks migration has been applied." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Organiser access required." }, { status: 401 });
  if (!hasDatabaseConfig()) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  try {
    const body = await request.json();
    const id = clean(body.id, 36);
    if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Invalid task record." }, { status: 400 });
    const before = await supabaseRequest<Task[]>(`event_day_tasks?id=eq.${encodeURIComponent(id)}&select=*&limit=1`);
    if (!before[0]) return NextResponse.json({ error: "Task not found." }, { status: 404 });
    const patch: Record<string, unknown> = {};
    if (body.status !== undefined) {
      const status = clean(body.status, 20).toLowerCase();
      if (!statuses.includes(status)) return NextResponse.json({ error: "Invalid task status." }, { status: 400 });
      patch.status = status;
    }
    if (body.notes !== undefined) patch.notes = clean(body.notes, 2000) || null;
    if (body.owner !== undefined) patch.owner = clean(body.owner, 100) || null;
    if (body.priority !== undefined) {
      const priority = clean(body.priority, 20).toLowerCase();
      if (!priorities.includes(priority)) return NextResponse.json({ error: "Invalid task priority." }, { status: 400 });
      patch.priority = priority;
    }
    if (!Object.keys(patch).length) return NextResponse.json({ error: "No supported task changes supplied." }, { status: 400 });
    const rows = await supabaseRequest<Task[]>(`event_day_tasks?id=eq.${encodeURIComponent(id)}&select=*`, {
      method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify(patch)
    });
    if (!rows[0]) return NextResponse.json({ error: "Task update failed." }, { status: 500 });
    await logAction(rows[0], "event_day_task_updated", { actor: "organiser", previous_status: before[0].status, new_status: rows[0].status, changed_fields: Object.keys(patch) });
    return NextResponse.json({ ok: true, task: rows[0] });
  } catch (error) {
    console.error("Event-day task update failed", error);
    return NextResponse.json({ error: "Could not update this task." }, { status: 500 });
  }
}
