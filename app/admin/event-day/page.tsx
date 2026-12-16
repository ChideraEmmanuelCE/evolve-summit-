"use client";
import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, RefreshCw, ClipboardCheck, Plus, Search, CalendarClock, UserRound, CheckCircle2, AlertTriangle, LockKeyhole, X } from "lucide-react";

type Task = { id:string; title:string; description:string|null; category:string; owner:string|null; due_at:string|null; priority:string; status:string; notes:string|null; created_at:string; updated_at:string };
type Summary = { total:number; pending:number; inProgress:number; blocked:number; completed:number };
const categories = ["programme","production","venue","speakers","attendees","safety","communications","sponsors","other"];
const statuses = ["pending","in_progress","completed","blocked","cancelled"];
const statusLabel:Record<string,string> = {pending:"Pending",in_progress:"In progress",completed:"Completed",blocked:"Blocked",cancelled:"Cancelled"};
const dateLabel = (value:string|null) => value ? new Date(value).toLocaleString("en-NG",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}) : "No deadline";
const emptySummary:Summary = {total:0,pending:0,inProgress:0,blocked:0,completed:0};

export default function EventDayPage() {
 const [token,setToken]=useState("");
 const [rows,setRows]=useState<Task[]>([]);
 const [summary,setSummary]=useState<Summary>(emptySummary);
 const [loaded,setLoaded]=useState(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [message,setMessage]=useState("");
 const [query,setQuery]=useState("");
 const [filter,setFilter]=useState("active");
 const [showForm,setShowForm]=useState(false);
 const [saving,setSaving]=useState(false);
 const [title,setTitle]=useState("");
 const [description,setDescription]=useState("");
 const [category,setCategory]=useState("production");
 const [owner,setOwner]=useState("");
 const [dueAt,setDueAt]=useState("");
 const [priority,setPriority]=useState("normal");
 const [notes,setNotes]=useState<Record<string,string>>({});
 const [savingNote,setSavingNote]=useState<string|null>(null);

 async function load() {
  setBusy(true);setError("");
  try {
   const response=await fetch("/api/admin/event-day",{headers:{Authorization:`Bearer ${token}`},cache:"no-store"});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||"Could not load event-day operations.");
   setRows(data.tasks||[]);setSummary(data.summary||emptySummary);setLoaded(true);
  } catch(e) {setError(e instanceof Error?e.message:"Event-day control room unavailable.");}
  finally {setBusy(false);}
 }
 async function createTask(event:FormEvent<HTMLFormElement>) {
  event.preventDefault();setSaving(true);setError("");setMessage("");
  try {
   const response=await fetch("/api/admin/event-day",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`},body:JSON.stringify({title,description,category,owner,priority,due_at:dueAt?new Date(dueAt).toISOString():null})});
   const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not create task.");
   setTitle("");setDescription("");setOwner("");setDueAt("");setPriority("normal");setCategory("production");setShowForm(false);
   setMessage("Task added to the event-day register.");await load();
  } catch(e) {setError(e instanceof Error?e.message:"Could not create task.");}
  finally {setSaving(false);}
 }
 async function updateTask(id:string,patch:Record<string,string>) {
  setError("");setMessage("");
  try {
   const response=await fetch("/api/admin/event-day",{method:"PATCH",headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`},body:JSON.stringify({id,...patch})});
   const data=await response.json();if(!response.ok)throw new Error(data.error||"Task update failed.");
   setRows(current=>current.map(row=>row.id===id?data.task:row));setMessage("Task updated.");
   if(patch.notes!==undefined)setSavingNote(null);
  } catch(e) {setError(e instanceof Error?e.message:"Task update failed.");}
 }
 const visible=useMemo(()=>rows.filter(row=>{
  const matchesFilter=filter==="all"|| (filter==="active"? !["completed","cancelled"].includes(row.status):row.status===filter);
  const matchesQuery=[row.title,row.description,row.owner,row.category,row.notes].join(" ").toLowerCase().includes(query.trim().toLowerCase());
  return matchesFilter&&matchesQuery;
 }),[rows,filter,query]);
 const counts=[{label:"OPEN TASKS",value:summary.pending+summary.inProgress+summary.blocked,detail:"Pending, active or blocked",kind:"open"},{label:"IN PROGRESS",value:summary.inProgress,detail:"Currently being worked on",kind:"progress"},{label:"BLOCKED",value:summary.blocked,detail:"Needs organiser attention",kind:"blocked"},{label:"COMPLETED",value:summary.completed,detail:"Marked complete",kind:"complete"}];
 return <main className="admin-page event-day-page">
  <header className="admin-top"><Link href="/admin" className="admin-back"><ArrowLeft size={15}/> ORGANISER DASHBOARD</Link><span>EVENT DAY / CONTROL ROOM</span></header>
  <section className="admin-shell">
   <div className="admin-heading"><div><span className="admin-kicker">PRIVATE ORGANISER AREA / EVENT OPERATIONS</span><h1>Event-day<br/><em>control room.</em></h1><p>One operational register for programme, production, venue, people and event delivery. Add responsibilities, assign owners and track progress.</p></div><div className="admin-lock"><LockKeyhole size={22}/><span>ORGANISER ONLY</span></div></div>
   {!loaded ? <form className="admin-login" onSubmit={e=>{e.preventDefault();void load();}}><span className="admin-kicker">ADMIN ACCESS</span><h2>Open the control room.</h2><p>Use the organiser token configured for the summit operations dashboard.</p><label>ADMIN ACCESS TOKEN<input type="password" autoComplete="current-password" value={token} onChange={e=>setToken(e.target.value)} required placeholder="Enter organiser token"/></label>{error&&<p className="admin-error" role="alert">{error}</p>}<button className="admin-action" disabled={busy||!token.trim()}>{busy?"LOADING…":"OPEN CONTROL ROOM"}</button></form> : <>
    <div className="event-day-toolbar"><div><span className="admin-kicker">OPERATIONAL RUN SHEET</span><h2>{summary.total} active register items</h2><p>Changes are saved to the event database and included in the operations audit trail.</p></div><div className="admin-actions"><button className="admin-refresh" onClick={()=>setShowForm(v=>!v)}><Plus size={15}/>{showForm?"CLOSE FORM":"ADD TASK"}</button><button className="admin-refresh" onClick={()=>void load()} disabled={busy}><RefreshCw size={15}/> REFRESH</button></div></div>
    {error&&<p className="admin-error" role="alert">{error}</p>}{message&&<p className="admin-success" role="status">{message}</p>}
    {showForm&&<form className="event-task-form" onSubmit={createTask}>
     <div className="event-task-form-head"><div><span className="admin-kicker">NEW RUN-SHEET ITEM</span><h2>Add an operational task</h2></div><button type="button" aria-label="Close task form" onClick={()=>setShowForm(false)}><X size={17}/></button></div>
     <label className="event-field event-field-wide">TASK TITLE<input value={title} onChange={e=>setTitle(e.target.value)} required minLength={4} maxLength={140} placeholder="e.g. Confirm auditorium technical rehearsal"/></label>
     <label className="event-field event-field-wide">DESCRIPTION<textarea value={description} onChange={e=>setDescription(e.target.value)} maxLength={1200} rows={3} placeholder="What needs to happen? Include the expected outcome."/></label>
     <label className="event-field">WORKSTREAM<select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(x=><option key={x} value={x}>{x.replace(/_/g," ").toUpperCase()}</option>)}</select></label>
     <label className="event-field">OWNER / RESPONSIBLE PERSON<input value={owner} onChange={e=>setOwner(e.target.value)} maxLength={100} placeholder="Name or team"/></label>
     <label className="event-field">DUE DATE & TIME<input type="datetime-local" value={dueAt} onChange={e=>setDueAt(e.target.value)}/></label>
     <label className="event-field">PRIORITY<select value={priority} onChange={e=>setPriority(e.target.value)}><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option><option value="critical">Critical</option></select></label>
     <div className="event-task-form-foot"><span>Deadlines are optional. No event date or venue is assumed.</span><button className="admin-action" disabled={saving||title.trim().length<4}>{saving?"SAVING…":"SAVE TASK"}</button></div>
    </form>}
    <div className="event-day-kpis">{counts.map(item=><article key={item.kind} className={item.kind}><small>{item.label}</small><b>{item.value}</b><span>{item.detail}</span></article>)}</div>
    <div className="event-day-list-head"><div><span className="admin-kicker">TASK REGISTER</span><h2>Delivery tracker <small>{visible.length} shown / {rows.length} total</small></h2></div><span className="event-day-updated"><CalendarClock size={14}/> Refreshed {new Date().toLocaleTimeString("en-NG",{hour:"2-digit",minute:"2-digit"})}</span></div>
    <div className="event-day-filters"><label><Search size={15}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search task, owner or workstream"/></label><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="active">Active tasks</option><option value="all">All tasks</option><option value="pending">Pending</option><option value="in_progress">In progress</option><option value="blocked">Blocked</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></div>
    <div className="event-task-list">{visible.map(task=><article key={task.id} className={`event-task-card ${task.status}`}>
     <div className="event-task-main"><div className="event-task-top"><span className="event-task-category">{task.category.replace(/_/g," ")}</span><span className={`event-task-priority ${task.priority}`}>{task.priority} priority</span></div><h3>{task.title}</h3>{task.description&&<p className="event-task-description">{task.description}</p>}<div className="event-task-meta">{task.owner&&<span><UserRound size={13}/>{task.owner}</span>}<span><CalendarClock size={13}/>{dateLabel(task.due_at)}</span><span>Updated {new Date(task.updated_at).toLocaleDateString("en-NG",{day:"2-digit",month:"short"})}</span></div></div>
     <div className="event-task-controls"><label>STATUS<select value={task.status} onChange={e=>void updateTask(task.id,{status:e.target.value})}>{statuses.map(s=><option key={s} value={s}>{statusLabel[s]}</option>)}</select></label><label>PRIORITY<select value={task.priority} onChange={e=>void updateTask(task.id,{priority:e.target.value})}><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option><option value="critical">Critical</option></select></label></div>
     <label className="event-task-notes">OPERATIONAL NOTES<textarea value={notes[task.id]??task.notes??""} onChange={e=>setNotes(v=>({...v,[task.id]:e.target.value}))} maxLength={2000} rows={2} placeholder="Handover notes, blockers or completion details…"/></label><div className="event-task-card-foot"><span>{task.status==="completed"?<><CheckCircle2 size={13}/> Completed</>:task.status==="blocked"?<><AlertTriangle size={13}/> Needs attention</>:<><ClipboardCheck size={13}/> {statusLabel[task.status]}</>}</span><button disabled={savingNote===task.id||(notes[task.id]??task.notes??"")===(task.notes??"")} onClick={async()=>{setSavingNote(task.id);await updateTask(task.id,{notes:notes[task.id]??""});setSavingNote(null);}}>{savingNote===task.id?"SAVING…":"SAVE NOTES"}</button></div>
    </article>)}{visible.length===0&&<div className="event-task-empty"><ClipboardCheck size={25}/><b>No tasks in this view.</b><p>Add a run-sheet item or adjust your filters. The register starts empty until organisers enter confirmed event tasks.</p></div>}</div>
    <div className="admin-list-foot"><span>Private organiser register · Up to 500 most recent items · Audit events are recorded best-effort.</span><button className="admin-logout" onClick={()=>{setLoaded(false);setRows([]);setToken("");setNotes({});}}>LOCK CONTROL ROOM</button></div>
   </>}
  </section>
 </main>;
}
