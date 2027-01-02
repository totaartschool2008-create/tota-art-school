import {NextResponse} from "next/server"; import {supabaseAdmin} from "@/lib/supabase-admin";
export async function POST(req:Request){
 try{const d=await req.json(); if(!d.payerName||!d.purpose||!d.amount||Number(d.amount)<=0||!d.utr)return NextResponse.json({error:"Required payment details missing."},{status:400});
 const {data,error}=await supabaseAdmin().from("payments").insert({payer_name:String(d.payerName).slice(0,120),purpose:String(d.purpose).slice(0,80),amount:Number(d.amount),utr:String(d.utr).slice(0,80),status:"pending"}).select("reference,status").single();
 if(error)throw error; return NextResponse.json({ok:true,...data});
 }catch{return NextResponse.json({error:"Could not record payment. Check backend setup."},{status:500});}
}
