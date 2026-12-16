import { NextRequest, NextResponse } from "next/server";
import { hasDatabaseConfig, supabaseRequest } from "@/lib/server/supabase-rest";
export const runtime="nodejs";
const clean=(value:unknown,max=200)=>typeof value==="string"?value.trim().replace(/[<>]/g,"").slice(0,max):"";
const allowed=["sponsor","partner","volunteer"];
export async function POST(request:NextRequest){
 if(!hasDatabaseConfig())return NextResponse.json({error:"Enquiry submissions are not available yet. Please check back soon."},{status:503});
 try{
  const body=await request.json();
  if(clean(body.company_website,250))return NextResponse.json({ok:true},{status:201});
  const application_type=clean(body.application_type,20).toLowerCase();
  const contact_name=clean(body.contact_name,120);
  const organization=clean(body.organization,160);
  const email=clean(body.email,254).toLowerCase();
  const phone=clean(body.phone,30);
  const website=clean(body.website,300);
  const message=clean(body.message,2000);
  if(!allowed.includes(application_type)||contact_name.length<2||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||phone.replace(/\D/g,"").length<7||message.length<20){
   return NextResponse.json({error:"Please complete the required fields with valid contact details and a message of at least 20 characters."},{status:400});
  }
  const rows=await supabaseRequest<Array<{id:string;created_at:string}>>("summit_applications?select=id,created_at",{
   method:"POST",headers:{Prefer:"return=representation"},
   body:JSON.stringify({application_type,contact_name,organization:organization||null,email,phone,website:website||null,message,status:"received"})
  });
  const row=rows[0];
  return NextResponse.json({ok:true,reference:`EV-${row.id.replace(/-/g,"").slice(0,10).toUpperCase()}`},{status:201});
 }catch(error){console.error("Summit application submission failed",error);return NextResponse.json({error:"We could not save your enquiry. Please try again later."},{status:500});}
}
