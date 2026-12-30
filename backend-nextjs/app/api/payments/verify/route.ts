import {NextResponse} from "next/server"; import {supabaseAdmin} from "@/lib/supabase-admin"; import {requirePermission} from "@/lib/session";
export async function POST(req:Request){
 const {user}=await requirePermission("payments.verify"); if(!user)return NextResponse.json({error:"Forbidden"},{status:403});
 try{const {reference,status,notes}=await req.json();if(!["accepted","rejected"].includes(status))return NextResponse.json({error:"Invalid status"},{status:400});
 const db=supabaseAdmin();const {data,error}=await db.from("payments").update({status,notes:notes||null,verified_by:user.id,verified_at:new Date().toISOString()}).eq("reference",reference).eq("status","pending").select("reference,status").single();
 if(error)throw error;await db.from("audit_logs").insert({actor:user.id,action:"payment."+status,target_type:"payment",target_id:reference});
 return NextResponse.json({ok:true,data});
 }catch{return NextResponse.json({error:"Payment update failed."},{status:500});}
}
