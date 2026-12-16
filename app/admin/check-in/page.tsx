"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ScanLine, CheckCircle2, XCircle, RefreshCw, RotateCcw, ShieldCheck } from "lucide-react";
type Attendee={reference:string;full_name:string;ticket_type:string;payment_status:string;status:string;checked_in_at:string|null};
export default function CheckInPage(){
 const [token,setToken]=useState("");
 const [reference,setReference]=useState("");
 const [attendee,setAttendee]=useState<Attendee|null>(null);
 const [error,setError]=useState("");
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 const [already,setAlready]=useState(false);
 async function checkIn(e?:React.FormEvent){
  e?.preventDefault();setBusy(true);setError("");setMessage("");setAttendee(null);setAlready(false);
  try{
   const r=await fetch("/api/admin/check-in",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`},body:JSON.stringify({reference})});
   const data=await r.json();
   if(data.attendee)setAttendee(data.attendee);
   if(!r.ok)throw new Error(data.error||"Unable to validate this ticket.");
   setAlready(Boolean(data.alreadyCheckedIn));
   setMessage(data.alreadyCheckedIn?"This ticket was already checked in.":"Admission verified. Attendee checked in.");
  }catch(err){setError(err instanceof Error?err.message:"Check-in failed.");}
  finally{setBusy(false);}
 }
 function nextAttendee(){setReference("");setAttendee(null);setError("");setMessage("");setAlready(false);}
 return <main className="checkin-page"><header><Link href="/admin" className="admin-back"><ArrowLeft size={15}/> ORGANISER DASHBOARD</Link><span>EVOLVE / EVENT OPERATIONS</span></header><section className="checkin-shell"><span className="admin-kicker">GATE OPERATIONS / 01</span><h1>Ticket<br/><em>check-in.</em></h1><p>Validate the attendee reference printed beneath the QR code. Admission is only permitted for confirmed registrations with verified payment.</p><form className="checkin-form" onSubmit={checkIn}><label>ADMIN ACCESS TOKEN<input type="password" autoComplete="current-password" value={token} onChange={e=>setToken(e.target.value)} required placeholder="Enter admin token"/></label><label>ATTENDEE REFERENCE<input autoCapitalize="characters" autoCorrect="off" spellCheck={false} value={reference} onChange={e=>setReference(e.target.value.toUpperCase().replace(/\\s/g,""))} required placeholder="EBS27-XXXXXXXXXX"/></label><button className="admin-action" disabled={busy||!token.trim()||!reference.trim()}>{busy?<RefreshCw size={16}/> : <ScanLine size={16}/>} {busy?"VALIDATING…":"VALIDATE & CHECK IN"}</button></form>
 {error&&<div className="checkin-result failed"><XCircle/><div><b>Admission not confirmed</b><span>{error}</span>{attendee&&<><strong>{attendee.full_name}</strong><small>{attendee.reference} · {attendee.ticket_type.toUpperCase()}</small><small>Payment: {attendee.payment_status} · Registration: {attendee.status}</small></>}</div></div>}
 {attendee&&!error&&<div className={already?"checkin-result previously":"checkin-result success"}>{already?<ShieldCheck/>:<CheckCircle2/>}<div><b>{message}</b><strong>{attendee.full_name}</strong><span>{attendee.ticket_type.toUpperCase()} · {attendee.reference}</span><small>Payment: {attendee.payment_status.toUpperCase()} · Registration: {attendee.status.toUpperCase()}</small>{attendee.checked_in_at&&<small>Checked in: {new Date(attendee.checked_in_at).toLocaleString("en-NG",{dateStyle:"medium",timeStyle:"short"})}</small>}</div></div>}
 {(attendee||error)&&<button type="button" className="checkin-next" onClick={nextAttendee}><RotateCcw size={15}/> CLEAR FOR NEXT ATTENDEE</button>}
 <div className="checkin-note">This is a manual reference-entry workflow. Camera scanning has not been enabled yet. A ticket reference alone does not grant admission; the system checks payment and confirmation status before recording entry.</div></section></main>;
}
