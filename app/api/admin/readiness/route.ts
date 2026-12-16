import { NextRequest, NextResponse } from "next/server";
import { hasDatabaseConfig, supabaseRequest } from "@/lib/server/supabase-rest";
export const runtime = "nodejs";
function authorized(request:NextRequest){const token=process.env.EBS_ADMIN_TOKEN;return Boolean(token&&request.headers.get("authorization")===`Bearer ${token}`);}
type Check={id:string;label:string;status:"ready"|"action"|"info";detail:string};
async function tableCheck(path:string):Promise<boolean>{try{await supabaseRequest<unknown[]>(path);return true;}catch{return false;}}
export async function GET(request:NextRequest){
 if(!authorized(request))return NextResponse.json({error:"Organiser access required."},{status:401});
 const checks:Check[]=[];
 const db=hasDatabaseConfig();
 checks.push({id:"database",label:"Supabase server connection",status:db?"ready":"action",detail:db?"Server-side database credentials are configured.":"Configure SUPABASE_URL and SUPABASE_SECRET_KEY."});
 if(db){
  const tests=[
   ["registrations","Attendee registration table","event_registrations?select=id&limit=1","Apply migration 001."],
   ["applications","Sponsor / partner / volunteer applications","summit_applications?select=id&limit=1","Apply migration 002."],
   ["activity","Event operations audit log","event_operation_logs?select=id&limit=1","Apply migration 003."],
   ["rate-limit","Durable public form rate limits","public_rate_limits?select=key_hash&limit=1","Apply migration 004."],
   ["incidents","Incident reporting table","event_incidents?select=id&limit=1","Apply migration 005."],
   ["event-day","Event-day task register","event_day_tasks?select=id&limit=1","Apply migration 008."],
   ["programme","Programme and stage scheduler","event_sessions?select=id&limit=1","Apply migration 010."],
   ["speaker-ops","Speaker register","event_speakers?select=id&limit=1","Apply migration 012."],
   ["stage-crew","Stage crew assignments","event_stage_crew?select=id&limit=1","Apply migration 012."],
   ["stage-handover","Stage handover checklist","event_stage_handover_tasks?select=id&limit=1","Apply migration 012."],
   ["consent","Registration consent columns","event_registrations?select=privacy_notice_version,privacy_acknowledged_at,terms_version,terms_accepted_at&limit=1","Apply migration 006."]
  ] as const;
  const results=await Promise.all(tests.map(async([id,label,path,fix])=>({id,label,ok:await tableCheck(path),fix})));
  for(const item of results)checks.push({id:item.id,label:item.label,status:item.ok?"ready":"action",detail:item.ok?"Database object is reachable.":item.fix});
 }
 const email=Boolean(process.env.RESEND_API_KEY&&process.env.EBS_EMAIL_FROM);
 checks.push({id:"email",label:"Registration email delivery",status:email?"ready":"action",detail:email?"Resend API key and sender are configured.":"Configure RESEND_API_KEY and EBS_EMAIL_FROM; verify the sender domain."});
 checks.push({id:"admin",label:"Organiser dashboard access",status:process.env.EBS_ADMIN_TOKEN?"ready":"action",detail:process.env.EBS_ADMIN_TOKEN?"Organiser token is configured.":"Set a strong EBS_ADMIN_TOKEN."});
 checks.push({id:"staff",label:"Gate staff access",status:process.env.EBS_STAFF_TOKEN?"ready":"action",detail:process.env.EBS_STAFF_TOKEN?"Separate gate staff token is configured.":"Set EBS_STAFF_TOKEN before delegating gate access."});
 checks.push({id:"registration",label:"Public registration switch",status:process.env.EBS_REGISTRATION_OPEN==="true"?"info":"ready",detail:process.env.EBS_REGISTRATION_OPEN==="true"?"Registration is enabled. Confirm event details, prices, privacy notice and database readiness before launch.":"Registration is safely closed by default."});
 checks.push({id:"payments",label:"Payment collection",status:"info",detail:"Payment gateway and automated payment verification are intentionally not enabled."});
 const ready=checks.filter(x=>x.status==="ready").length;
 const action=checks.filter(x=>x.status==="action").length;
 return NextResponse.json({generatedAt:new Date().toISOString(),summary:{total:checks.length,ready,action,info:checks.length-ready-action},checks});
}
