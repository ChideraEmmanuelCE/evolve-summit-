import { NextRequest,NextResponse } from "next/server";
import {hasDatabaseConfig,supabaseRequest} from "@/lib/server/supabase-rest";
export const runtime="nodejs";
function authorized(request:NextRequest){const token=process.env.EBS_ADMIN_TOKEN;return Boolean(token&&request.headers.get("authorization")===`Bearer ${token}`);}
export async function GET(request:NextRequest){
 if(!authorized(request))return NextResponse.json({error:"Unauthorized"},{status:401});
 if(!hasDatabaseConfig())return NextResponse.json({error:"Database is not configured."},{status:503});
 try{const rows=await supabaseRequest<Array<Record<string,unknown>>>("summit_applications?select=id,application_type,contact_name,organization,email,phone,website,message,status,internal_notes,created_at,updated_at&order=created_at.desc&limit=500");return NextResponse.json({applications:rows,summary:{total:rows.length,sponsor:rows.filter(x=>x.application_type==="sponsor").length,partner:rows.filter(x=>x.application_type==="partner").length,volunteer:rows.filter(x=>x.application_type==="volunteer").length,received:rows.filter(x=>x.status==="received").length}});}
 catch(error){console.error("Admin application list failed",error);return NextResponse.json({error:"Could not load applications."},{status:500});}
}
export async function PATCH(request:NextRequest){
 if(!authorized(request))return NextResponse.json({error:"Unauthorized"},{status:401});
 if(!hasDatabaseConfig())return NextResponse.json({error:"Database is not configured."},{status:503});
 try{const body=await request.json();const id=typeof body.id==="string"?body.id:"";const status=typeof body.status==="string"?body.status:"";const internal_notes=typeof body.internal_notes==="string"?body.internal_notes.trim().slice(0,3000):undefined;
 if(!/^[0-9a-f-]{36}$/i.test(id)||!["received","reviewing","shortlisted","contacted","declined"].includes(status))return NextResponse.json({error:"Invalid application update."},{status:400});
 const payload:Record<string,string>={status};if(internal_notes!==undefined)payload.internal_notes=internal_notes;
 const before=await supabaseRequest<Array<{id:string;application_type:string;contact_name:string;status:string}>>(`summit_applications?id=eq.${encodeURIComponent(id)}&select=id,application_type,contact_name,status&limit=1`);
 if(!before.length)return NextResponse.json({error:"Application not found."},{status:404});
 const rows=await supabaseRequest<Array<{id:string;application_type:string;contact_name:string;status:string}>>(`summit_applications?id=eq.${encodeURIComponent(id)}&select=id,application_type,contact_name,status`,{method:"PATCH",headers:{Prefer:"return=representation"},body:JSON.stringify(payload)});
 if(!rows.length)return NextResponse.json({error:"Application not found."},{status:404});
 try{await supabaseRequest("event_operation_logs",{method:"POST",headers:{Prefer:"return=minimal"},body:JSON.stringify({application_id:rows[0].id,attendee_name:rows[0].contact_name,action:"application_status_updated",details:{application_type:rows[0].application_type,previous_status:before[0].status,new_status:rows[0].status,actor:"organiser"}})});}catch(logError){console.error("Application decision audit log could not be written",logError);}
 return NextResponse.json({ok:true});
 }catch(error){console.error("Admin application update failed",error);return NextResponse.json({error:"Could not update application."},{status:500});}
}
