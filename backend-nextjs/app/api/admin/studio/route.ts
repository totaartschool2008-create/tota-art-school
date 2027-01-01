import {NextResponse} from "next/server";
import {supabaseAdmin} from "@/lib/supabase-admin";
import {getSessionUser} from "@/lib/session";

const TABLES = ["staff_profiles","student_ledger","school_documents","school_events","affiliate_institutes","diploma_exam_settings","document_templates","public_site_settings","generated_documents","class_fee_structure"] as const;
type TableName = typeof TABLES[number];
async function adminOnly(){
 const user=await getSessionUser();
 return user && ["admin","ceo"].includes(user.role) ? user : null;
}
export async function GET(req:Request){
 const user=await adminOnly(); if(!user)return NextResponse.json({error:"Forbidden"},{status:403});
 const url=new URL(req.url); const table=url.searchParams.get("table") as TableName|null;
 if(table && !TABLES.includes(table))return NextResponse.json({error:"Invalid table"},{status:400});
 const db=supabaseAdmin();
 if(table){
  const sortColumn=["school_events","generated_documents"].includes(table)?"created_at":table==="public_site_settings"?"setting_key":"updated_at";
  const {data,error}=await db.from(table).select("*").order(sortColumn,{ascending:false}).limit(500);
  if(error)return NextResponse.json({error:error.message},{status:500});
  return NextResponse.json({data});
 }
 const results:Record<string,unknown>={};
 for(const t of TABLES){const sortColumn=["school_events","generated_documents"].includes(t)?"created_at":t==="public_site_settings"?"setting_key":"updated_at";const {data,error}=await db.from(t).select("*").order(sortColumn,{ascending:false}).limit(500);results[t]=error?[]:data;}
 return NextResponse.json({data:results});
}
export async function POST(req:Request){
 const user=await adminOnly(); if(!user)return NextResponse.json({error:"Forbidden"},{status:403});
 try{
  const d=await req.json(); const table=d.table as TableName;
  if(!TABLES.includes(table)||!d.values||typeof d.values!=="object")return NextResponse.json({error:"Invalid request"},{status:400});
  const values={...d.values};
  delete values.id; delete values.created_at; delete values.updated_at;
  if(table==="public_site_settings") values.updated_by=user.id;
  if(table==="class_fee_structure") values.updated_by=user.id;
  if(table==="document_templates") values.updated_by=user.id;
  if(table==="generated_documents") values.created_by=user.id;
  let query=supabaseAdmin().from(table);
  if(table==="public_site_settings"){if(!values.setting_key)return NextResponse.json({error:"setting_key required"},{status:400});query=query.upsert({...values,updated_at:new Date().toISOString()},{onConflict:"setting_key"});}
  else if(table==="diploma_exam_settings") query=query.upsert({...values,updated_by:user.id,updated_at:new Date().toISOString()},{onConflict:"id"});
  else if(table==="document_templates") query=query.upsert({...values,updated_at:new Date().toISOString()},{onConflict:"document_type"});
  else if(table==="class_fee_structure") query=query.upsert({...values,updated_at:new Date().toISOString()},{onConflict:"session,course"});
  else if(d.id) query=query.update({...values,updated_at:new Date().toISOString()}).eq("id",d.id);
  else query=query.insert(values);
  const {data,error}=await query.select("*").single();
  if(error)throw error;
  await supabaseAdmin().from("audit_logs").insert({actor:user.id,action:`studio.${table}.${d.id?"update":"create"}`,target_type:table,target_id:String(data.id||values.setting_key||"")});
  return NextResponse.json({ok:true,data});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Save failed"},{status:400});}
}
export async function DELETE(req:Request){
 const user=await adminOnly(); if(!user)return NextResponse.json({error:"Forbidden"},{status:403});
 try{const d=await req.json();const table=d.table as TableName;
  if(!TABLES.includes(table)||!d.id)return NextResponse.json({error:"Invalid request"},{status:400});
  const {error}=await supabaseAdmin().from(table).delete().eq("id",d.id);if(error)throw error;
  await supabaseAdmin().from("audit_logs").insert({actor:user.id,action:`studio.${table}.delete`,target_type:table,target_id:String(d.id)});
  return NextResponse.json({ok:true});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Delete failed"},{status:400});}
}
