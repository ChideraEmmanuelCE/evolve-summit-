import { NextRequest, NextResponse } from "next/server";
import { hasDatabaseConfig, supabaseRequest } from "@/lib/server/supabase-rest";
export const runtime = "nodejs";
function authorized(request: NextRequest) { const token=process.env.EBS_ADMIN_TOKEN; return Boolean(token && request.headers.get("authorization")===`Bearer ${token}`); }
const clean=(v:unknown,n:number)=>typeof v==="string"?v.trim().replace(/[<>]/g,"").slice(0,n):"";
const types=["keynote","panel","masterclass","workshop","networking","break","performance","other"];
const statuses=["draft","confirmed","live","completed","cancelled"];
type Session={id:string;title:string;session_type:string;description:string|null;speaker_names:string|null;moderator:string|null;stage_room:string|null;start_at:string|null;end_at:string|null;status:string;notes:string|null;created_at:string;updated_at:string};
function overlap(a:Session,b:Session){if(!a.start_at||!a.end_at||!b.start_at||!b.end_at)return false;return new Date(a.start_at)<new Date(b.end_at)&&new Date(b.start_at)<new Date(a.end_at);}
function participants(session:Session){return [session.speaker_names||"",session.moderator||""].join(";").split(/[;\\n]|\\s+&\\s+|\\s+and\\s+/i).map(x=>x.trim().toLowerCase()).filter(Boolean);}
function conflicts(rows:Session[]){const output:{session_id:string;conflicts_with:string;conflict_type:"room"|"speaker";label:string}[]=[];for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){const a=rows[i],b=rows[j];if(a.id===b.id||a.status==="cancelled"||b.status==="cancelled"||!overlap(a,b))continue;
 if(a.stage_room&&b.stage_room&&a.stage_room.trim().toLowerCase()===b.stage_room.trim().toLowerCase())output.push({session_id:a.id,conflicts_with:b.id,conflict_type:"room",label:a.stage_room});
 const peopleA=participants(a),peopleB=participants(b),shared=[...new Set(peopleA.filter(name=>peopleB.includes(name)))];for(const name of shared)output.push({session_id:a.id,conflicts_with:b.id,conflict_type:"speaker",label:name});
 }return output;}
async function audit(session:Session,action:string,details:Record<string,unknown>){try{await supabaseRequest("event_operation_logs",{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({reference:session.id,attendee_name:session.speaker_names||"Programme team",action,details:{session_title:session.title,session_type:session.session_type,stage_room:session.stage_room,...details}})});}catch(e){console.error("Programme audit log failed",e);}}
export async function GET(request:NextRequest){
 if(!authorized(request))return NextResponse.json({error:"Organiser access required."},{status:401});
 if(!hasDatabaseConfig())return NextResponse.json({error:"Database is not configured."},{status:503});
 try{const sessions=await supabaseRequest<Session[]>("event_sessions?select=*&order=start_at.asc.nullslast,created_at.asc&limit=500");return NextResponse.json({sessions,conflicts:conflicts(sessions),summary:{total:sessions.filter(x=>x.status!=="cancelled").length,scheduled:sessions.filter(x=>x.start_at&&x.end_at&&x.status!=="cancelled").length,unscheduled:sessions.filter(x=>(!x.start_at||!x.end_at)&&x.status!=="cancelled").length,confirmed:sessions.filter(x=>x.status==="confirmed").length}});}
 catch(e){console.error("Programme list failed",e);return NextResponse.json({error:"Could not load the programme. Confirm the programme scheduler migration has been applied."},{status:500});}
}
export async function POST(request:NextRequest){
 if(!authorized(request))return NextResponse.json({error:"Organiser access required."},{status:401});
 if(!hasDatabaseConfig())return NextResponse.json({error:"Database is not configured."},{status:503});
 try{const body=await request.json();const title=clean(body.title,160),session_type=clean(body.session_type,30).toLowerCase(),description=clean(body.description,1500),speaker_names=clean(body.speaker_names,500),moderator=clean(body.moderator,160),stage_room=clean(body.stage_room,120),notes=clean(body.notes,2000);
 const start=typeof body.start_at==="string"&&body.start_at?new Date(body.start_at):null,end=typeof body.end_at==="string"&&body.end_at?new Date(body.end_at):null;
 if(title.length<4||!types.includes(session_type)||(Boolean(start)!==Boolean(end))||(start&&(!Number.isFinite(start.getTime())||!Number.isFinite(end!.getTime())||end!.getTime()<=start.getTime())))return NextResponse.json({error:"Enter a session title and valid type. Start and end must both be supplied, with end after start."},{status:400});
 const rows=await supabaseRequest<Session[]>("event_sessions?select=*",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify({title,session_type,description:description||null,speaker_names:speaker_names||null,moderator:moderator||null,stage_room:stage_room||null,start_at:start?.toISOString()||null,end_at:end?.toISOString()||null,notes:notes||null})});
 if(!rows[0])return NextResponse.json({error:"Session was not created."},{status:500});
 const all=await supabaseRequest<Session[]>("event_sessions?select=*&limit=500");const found=conflicts(all).filter(x=>x.session_id===rows[0].id||x.conflicts_with===rows[0].id);
 await audit(rows[0],"programme_session_created",{actor:"organiser",conflict_count:found.length});
 return NextResponse.json({ok:true,session:rows[0],conflicts:found},{status:201});
 }catch(e){console.error("Programme session creation failed",e);return NextResponse.json({error:"Could not create session. Check that the programme scheduler migration is applied."},{status:500});}
}
export async function PATCH(request:NextRequest){
 if(!authorized(request))return NextResponse.json({error:"Organiser access required."},{status:401});
 if(!hasDatabaseConfig())return NextResponse.json({error:"Database is not configured."},{status:503});
 try{const body=await request.json(),id=clean(body.id,36);if(!/^[0-9a-f-]{36}$/i.test(id))return NextResponse.json({error:"Invalid session record."},{status:400});
 const before=await supabaseRequest<Session[]>(`event_sessions?id=eq.${encodeURIComponent(id)}&select=*&limit=1`);if(!before[0])return NextResponse.json({error:"Session not found."},{status:404});
 const patch:Record<string,unknown>={};
 if(body.status!==undefined){const s=clean(body.status,20).toLowerCase();if(!statuses.includes(s))return NextResponse.json({error:"Invalid session status."},{status:400});patch.status=s;}
 for(const [key,max] of [["title",160],["description",1500],["speaker_names",500],["moderator",160],["stage_room",120],["notes",2000]] as const){if(body[key]!==undefined){const v=clean(body[key],max);patch[key]=v||null;}}
 if(body.start_at!==undefined||body.end_at!==undefined){const rawStart=body.start_at===undefined?before[0].start_at:body.start_at;const rawEnd=body.end_at===undefined?before[0].end_at:body.end_at;const start=typeof rawStart==="string"&&rawStart?new Date(rawStart):null,end=typeof rawEnd==="string"&&rawEnd?new Date(rawEnd):null;if(Boolean(start)!==Boolean(end)||(start&&(!Number.isFinite(start.getTime())||!Number.isFinite(end!.getTime())||end!.getTime()<=start.getTime())))return NextResponse.json({error:"Start and end must both be valid, with end after start."},{status:400});patch.start_at=start?.toISOString()||null;patch.end_at=end?.toISOString()||null;}
 if(body.session_type!==undefined){const t=clean(body.session_type,30).toLowerCase();if(!types.includes(t))return NextResponse.json({error:"Invalid session type."},{status:400});patch.session_type=t;}
 if(!Object.keys(patch).length)return NextResponse.json({error:"No supported changes supplied."},{status:400});
 const updated=await supabaseRequest<Session[]>(`event_sessions?id=eq.${encodeURIComponent(id)}&select=*`,{method:"PATCH",headers:{Prefer:"return=representation"},body:JSON.stringify(patch)});if(!updated[0])return NextResponse.json({error:"Session update failed."},{status:500});
 const all=await supabaseRequest<Session[]>("event_sessions?select=*&limit=500");const found=conflicts(all).filter(x=>x.session_id===id||x.conflicts_with===id);
 await audit(updated[0],"programme_session_updated",{actor:"organiser",previous_status:before[0].status,new_status:updated[0].status,changed_fields:Object.keys(patch),conflict_count:found.length});
 return NextResponse.json({ok:true,session:updated[0],conflicts:found});
 }catch(e){console.error("Programme session update failed",e);return NextResponse.json({error:"Could not update this session."},{status:500});}
}
