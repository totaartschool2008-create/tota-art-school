import {NextResponse} from "next/server";
import {supabaseAdmin} from "@/lib/supabase-admin";
export async function GET(req:Request){
 const id=new URL(req.url).searchParams.get("order_id");
 const clientId=process.env.CASHFREE_CLIENT_ID,secret=process.env.CASHFREE_CLIENT_SECRET;
 if(!id||!clientId||!secret)return NextResponse.json({error:"Order reference or Cashfree configuration missing."},{status:400});
 const base=process.env.CASHFREE_ENV==="production"?"https://api.cashfree.com/pg":"https://sandbox.cashfree.com/pg";
 try{
  const r=await fetch(`${base}/orders/${encodeURIComponent(id)}/payments`,{headers:{"x-client-id":clientId,"x-client-secret":secret,"x-api-version":process.env.CASHFREE_API_VERSION||"2025-01-01"},cache:"no-store"});
  const data=await r.json();if(!r.ok)return NextResponse.json({error:"Cashfree verification request failed."},{status:502});
  const {data:local}=await supabaseAdmin().from("fee_payments_cashfree").select("amount").eq("order_id",id).maybeSingle();
  if(!local)return NextResponse.json({error:"Payment order not found."},{status:404});
  const p=Array.isArray(data)?data.find((x:any)=>String(x.payment_status).toUpperCase()==="SUCCESS"&&Number(x.payment_amount)===Number(local.amount)):null;
  const success=!!p;
  if(success){await supabaseAdmin().from("fee_payments_cashfree").update({status:"PAID",cf_payment_id:String(p.cf_payment_id||""),raw_event:{verification:{payment_status:p.payment_status,cf_payment_id:p.cf_payment_id}},updated_at:new Date().toISOString()}).eq("order_id",id);}
  return NextResponse.json({ok:true,verified:success,status:success?"PAID":"NOT_CONFIRMED"});
 }catch{return NextResponse.json({error:"Cashfree verification unavailable."},{status:502});}
}
