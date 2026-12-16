"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import jsQR from "jsqr";
import Link from "next/link";
import { ArrowLeft, ScanLine, CheckCircle2, XCircle, RefreshCw, RotateCcw, ShieldCheck, Clock3, Search, Download } from "lucide-react";
type Attendee={reference:string;full_name:string;ticket_type:string;payment_status:string;status:string;checked_in_at:string|null};
type Activity={id:string;reference:string|null;attendee_name:string|null;action:string;created_at:string;details:Record<string,unknown>};
export default function CheckInPage(){
 const [token,setToken]=useState("");
 const [operatorName,setOperatorName]=useState("");
 const [reference,setReference]=useState("");
 const [attendee,setAttendee]=useState<Attendee|null>(null);
 const [error,setError]=useState("");
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 const [already,setAlready]=useState(false);
 const [activity,setActivity]=useState<Activity[]>([]);
 const [activityError,setActivityError]=useState("");
 const [activityBusy,setActivityBusy]=useState(false);
 const [activityQuery,setActivityQuery]=useState("");
 const [lastActivityAt,setLastActivityAt]=useState<string|null>(null);
 const [scannerActive,setScannerActive]=useState(false);
 const [scanError,setScanError]=useState("");
 const videoRef=useRef<HTMLVideoElement|null>(null);
 const canvasRef=useRef<HTMLCanvasElement|null>(null);
 useEffect(()=>{
  if(!scannerActive)return;
  let stream:MediaStream|null=null;
  let frame=0;
  let active=true;
  let raf=0;
  const start=async()=>{
   try{
    if(!navigator.mediaDevices?.getUserMedia)throw new Error("Camera access is not supported by this browser. Enter the reference manually.");
    stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:"environment"},width:{ideal:1280},height:{ideal:720}}});
    if(!active){stream?.getTracks().forEach(track=>track.stop());return;}
    const video=videoRef.current;
    const canvas=canvasRef.current;
    const context=canvas?.getContext("2d",{willReadFrequently:true});
    if(!video||!canvas||!context)throw new Error("Camera preview could not be started.");
    video.srcObject=stream;
    await video.play();
    const scan=()=>{
     if(!active||!video.videoWidth||!video.videoHeight){raf=requestAnimationFrame(scan);return;}
     frame++;
     if(frame%3===0){
      canvas.width=video.videoWidth;canvas.height=video.videoHeight;
      context.drawImage(video,0,0,canvas.width,canvas.height);
      const pixels=context.getImageData(0,0,canvas.width,canvas.height);
      const result=jsQR(pixels.data,pixels.width,pixels.height,{inversionAttempts:"attemptBoth"});
      if(result){
       const match=result.data.trim().toUpperCase().match(/EBS27-[A-F0-9]{10}/);
       if(match){setReference(match[0]);setScanError("");setScannerActive(false);return;}
       setScanError("This QR code is not an EVOLVE Summit attendee reference.");
       setScannerActive(false);return;
      }
     }
     raf=requestAnimationFrame(scan);
    };
    raf=requestAnimationFrame(scan);
   }catch(error){
    setScanError(error instanceof Error?error.message:"Unable to access the camera.");
    setScannerActive(false);
   }
  };
  void start();
  return ()=>{active=false;cancelAnimationFrame(raf);stream?.getTracks().forEach(track=>track.stop());if(videoRef.current)videoRef.current.srcObject=null;};
 },[scannerActive]);
 async function loadActivity(){
  if(!token.trim())return;
  setActivityBusy(true);setActivityError("");
  try{const r=await fetch("/api/admin/gate-activity",{headers:{Authorization:`Bearer ${token}`},cache:"no-store"});const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not load gate activity.");setActivity(d.activity||[]);setLastActivityAt(new Date().toISOString());}
  catch(e){setActivityError(e instanceof Error?e.message:"Activity unavailable.");}
  finally{setActivityBusy(false);}
 }
 const filteredActivity=useMemo(()=>activity.filter(item=>[item.attendee_name,item.reference,item.action].join(" ").toLowerCase().includes(activityQuery.trim().toLowerCase())),[activity,activityQuery]);
 useEffect(()=>{
  if(!token.trim())return;
  const timer=window.setInterval(()=>{void loadActivity();},30000);
  return ()=>window.clearInterval(timer);
 },[token]);
 function exportActivity(){
  const columns=["created_at","attendee_name","reference","action"];
  const quote=(value:unknown)=>{const raw=String(value??"");const safe=/^[\t\r ]*[=+@-]/.test(raw)?"'"+raw:raw;return '"' + safe.replace(/"/g,'""') + '"';};
  const csv=[columns.join(","),...filteredActivity.map(item=>columns.map(key=>quote(item[key as keyof Activity])).join(","))].join("\r\n");
  const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));const anchor=document.createElement("a");anchor.href=url;anchor.download="evolve-summit-gate-check-ins.csv";anchor.click();URL.revokeObjectURL(url);
 }
 async function checkIn(e?:React.FormEvent){
  e?.preventDefault();setBusy(true);setError("");setMessage("");setAttendee(null);setAlready(false);
  try{
   const r=await fetch("/api/admin/check-in",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`},body:JSON.stringify({reference,operator_name:operatorName})});
   const data=await r.json();
   if(data.attendee)setAttendee(data.attendee);
   if(!r.ok)throw new Error(data.error||"Unable to validate this ticket.");
   setAlready(Boolean(data.alreadyCheckedIn));
   setMessage(data.alreadyCheckedIn?"This ticket was already checked in.":"Admission verified. Attendee checked in.");
  }catch(err){setError(err instanceof Error?err.message:"Check-in failed.");}
  finally{setBusy(false);}
 }
 function nextAttendee(){setReference("");setAttendee(null);setError("");setMessage("");setAlready(false);}
 return <main className="checkin-page"><header><Link href="/admin" className="admin-back"><ArrowLeft size={15}/> ORGANISER DASHBOARD</Link><Link href="/admin/report-incident" className="admin-back">REPORT INCIDENT</Link><span>EVOLVE / EVENT OPERATIONS</span></header><section className="checkin-shell"><span className="admin-kicker">GATE OPERATIONS / 01</span><h1>Ticket<br/><em>check-in.</em></h1><p>Validate the attendee reference printed beneath the QR code. Admission is only permitted for confirmed registrations with verified payment.</p><form className="checkin-form" onSubmit={checkIn}><label>GATE STAFF / ADMIN TOKEN<input type="password" autoComplete="current-password" value={token} onChange={e=>setToken(e.target.value)} required placeholder="Enter gate or admin token"/></label><label>GATE OPERATOR NAME / STAFF LABEL<input autoComplete="name" value={operatorName} onChange={e=>setOperatorName(e.target.value)} required minLength={2} maxLength={100} placeholder="Enter your name or assigned staff label"/></label><label>ATTENDEE REFERENCE<input autoCapitalize="characters" autoCorrect="off" spellCheck={false} value={reference} onChange={e=>setReference(e.target.value.toUpperCase().replace(/\\s/g,""))} required placeholder="EBS27-XXXXXXXXXX"/></label><button className="admin-action" disabled={busy||!token.trim()||operatorName.trim().length<2||!reference.trim()}>{busy?<RefreshCw size={16}/> : <ScanLine size={16}/>} {busy?"VALIDATING…":"VALIDATE & CHECK IN"}</button></form>
 <div className="checkin-scanner-control"><button type="button" onClick={()=>{setScanError("");setScannerActive(v=>!v);}}><ScanLine size={16}/>{scannerActive?"CLOSE CAMERA SCANNER":"SCAN QR WITH CAMERA"}</button><span>Camera scanning requires browser permission. Manual reference entry remains available.</span></div>
 {scannerActive&&<div className="checkin-camera"><video ref={videoRef} playsInline muted/><canvas ref={canvasRef} hidden/><div className="checkin-camera-frame"><i/></div><span>ALIGN THE ATTENDEE QR CODE INSIDE THE FRAME</span></div>}
 {scanError&&<p className="checkin-scan-error" role="alert">{scanError}</p>}
 {error&&<div className="checkin-result failed"><XCircle/><div><b>Admission not confirmed</b><span>{error}</span>{attendee&&<><strong>{attendee.full_name}</strong><small>{attendee.reference} · {attendee.ticket_type.toUpperCase()}</small><small>Payment: {attendee.payment_status} · Registration: {attendee.status}</small></>}</div></div>}
 {attendee&&!error&&<div className={already?"checkin-result previously":"checkin-result success"}>{already?<ShieldCheck/>:<CheckCircle2/>}<div><b>{message}</b><strong>{attendee.full_name}</strong><span>{attendee.ticket_type.toUpperCase()} · {attendee.reference}</span><small>Payment: {attendee.payment_status.toUpperCase()} · Registration: {attendee.status.toUpperCase()}</small>{attendee.checked_in_at&&<small>Checked in: {new Date(attendee.checked_in_at).toLocaleString("en-NG",{dateStyle:"medium",timeStyle:"short"})}</small>}</div></div>}
 {(attendee||error)&&<button type="button" className="checkin-next" onClick={nextAttendee}><RotateCcw size={15}/> CLEAR FOR NEXT ATTENDEE</button>}
 <section className="checkin-activity"><div className="checkin-activity-head"><div><span className="admin-kicker">GATE OPERATIONS / LIVE LOG</span><h2><Clock3 size={19}/> Recent check-ins</h2><small className="checkin-activity-meta">{activity.length} most recent records{lastActivityAt?" · Updated "+new Date(lastActivityAt).toLocaleTimeString("en-NG",{hour:"2-digit",minute:"2-digit"}):" · Not yet loaded"}</small></div><div className="checkin-activity-actions"><button type="button" onClick={exportActivity} disabled={!filteredActivity.length}><Download size={14}/> EXPORT</button><button type="button" onClick={()=>void loadActivity()} disabled={!token.trim()||activityBusy}><RefreshCw size={14}/> {activityBusy?"UPDATING":"REFRESH"}</button></div></div><label className="checkin-activity-search"><Search size={15}/><input value={activityQuery} onChange={e=>setActivityQuery(e.target.value)} placeholder="Find an attendee or reference"/></label>{activityError&&<p className="admin-error">{activityError}</p>}{activity.length===0?<p className="checkin-activity-empty">No check-in activity loaded. Enter your gate token and refresh the log.</p>:filteredActivity.length===0?<p className="checkin-activity-empty">No check-ins match this search.</p>:<div className="checkin-activity-list">{filteredActivity.map(item=><article key={item.id}><span className="checkin-activity-mark"><CheckCircle2 size={15}/></span><div><b>{item.attendee_name||"Attendee"}</b><small>{item.reference||"No reference"} · {String(item.action).replace(/_/g," ").toUpperCase()}{typeof item.details?.operator_name==="string"?" · BY "+item.details.operator_name:""}</small></div><time>{new Date(item.created_at).toLocaleString("en-NG",{dateStyle:"medium",timeStyle:"short"})}</time></article>)}</div>}</section>
 <div className="checkin-note">Camera scanning and manual reference entry are both available. The operator label is entered by the staff member and is not an independently verified staff identity. A ticket reference alone does not grant admission; the system checks payment and confirmation status before recording entry.</div></section></main>;
}
