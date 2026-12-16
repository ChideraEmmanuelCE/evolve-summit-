import { NextRequest, NextResponse } from "next/server";
import { hasDatabaseConfig, supabaseRequest } from "@/lib/server/supabase-rest";
export const runtime = "nodejs";
function authorized(request: NextRequest) {
  const token = process.env.EBS_ADMIN_TOKEN;
  return Boolean(token && request.headers.get("authorization") === `Bearer ${token}`);
}
type Registration = { id:string; reference:string; ticket_type:string; ticket_price_ngn:number; status:string; payment_status:string; checked_in_at:string|null; created_at:string };
type Application = { application_type:string; status:string; created_at:string };
export async function GET(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({error:"Unauthorized"},{status:401});
  if (!hasDatabaseConfig()) return NextResponse.json({error:"Database is not configured."},{status:503});
  try {
    const [registrations, applications] = await Promise.all([
      supabaseRequest<Registration[]>("event_registrations?select=id,reference,ticket_type,ticket_price_ngn,status,payment_status,checked_in_at,created_at&order=created_at.desc&limit=5000"),
      supabaseRequest<Application[]>("summit_applications?select=application_type,status,created_at&order=created_at.desc&limit=5000")
    ]);
    const paid=registrations.filter(x=>x.payment_status==="paid");
    const ticketTypes=["explorer","creator","executive"];
    const now=new Date();
    const daily=Array.from({length:14},(_,i)=>{
      const day=new Date(now);day.setUTCHours(0,0,0,0);day.setUTCDate(day.getUTCDate()-(13-i));
      const key=day.toISOString().slice(0,10);
      return {date:key,label:day.toLocaleDateString("en-NG",{day:"2-digit",month:"short",timeZone:"UTC"}),count:registrations.filter(x=>x.created_at.slice(0,10)===key).length};
    });
    return NextResponse.json({
      generatedAt:now.toISOString(),
      totals:{registrations:registrations.length,paid:paid.length,unpaid:registrations.filter(x=>x.payment_status==="unpaid"||x.payment_status==="pending").length,checkedIn:registrations.filter(x=>Boolean(x.checked_in_at)).length,revenueNgn:paid.reduce((sum,x)=>sum+Number(x.ticket_price_ngn||0),0),applications:applications.length},
      tickets:ticketTypes.map(type=>({type,count:registrations.filter(x=>x.ticket_type===type).length,paid:registrations.filter(x=>x.ticket_type===type&&x.payment_status==="paid").length})),
      registrationStates:["pending","confirmed","cancelled","refunded"].map(status=>({status,count:registrations.filter(x=>x.status===status).length})),
      paymentStates:["unpaid","pending","paid","failed","refunded"].map(status=>({status,count:registrations.filter(x=>x.payment_status===status).length})),
      applications:["sponsor","partner","volunteer"].map(type=>({type,count:applications.filter(x=>x.application_type===type).length})),
      applicationStates:["received","reviewing","shortlisted","contacted","declined"].map(status=>({status,count:applications.filter(x=>x.status===status).length})),
      daily
    });
  } catch(error) {
    console.error("Operations report failed",error);
    return NextResponse.json({error:"Could not generate the operations report."},{status:500});
  }
}
