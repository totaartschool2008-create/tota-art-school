import {NextResponse} from "next/server";
import {createHmac,timingSafeEqual} from "node:crypto";
import {supabaseAdmin} from "@/lib/supabase-admin";
export async function POST(req:Request){
 const secret=process.env.CASHFREE_WEBHOOK_SECRET;
 if(!secret)return NextResponse.json({error:"Webhook secret not configured"},{status:503});
 const raw=await req.text();
 const timestamp=req.headers.get("x-webhook-timestamp")||"";
 const signature=req.headers.get("x-webhook-signature")||"";
 const expected=createHmac("sha256",secret).update(timestamp+raw).digest("base64");
 const a=Buffer.from(signature),b=Buffer.from(expected);
 if(a.length!==b.length||!timingSafeEqual(a,b))return NextResponse.json({error:"Invalid webhook signature"},{status:401});
 try{
  const event=JSON.parse(raw);const data=event.data||{};
  const orderId=data.order?.order_id||data.order_id;
  const payment=data.payment||{};
  if(!orderId)return NextResponse.json({received:true});
  const db=supabaseAdmin();
  const {data:local}=await db.from("fee_payments_cashfree").select("amount").eq("order_id",orderId).maybeSingle();
  if(!local)return NextResponse.json({error:"Unknown order"},{status:404});
  const paymentStatus=String(payment.payment_status||data.payment_status||"").toUpperCase();
  if(paymentStatus==="SUCCESS"&&Number(payment.payment_amount)!==Number(local.amount))return NextResponse.json({error:"Payment amount mismatch"},{status:400});
  const status=paymentStatus==="SUCCESS"?"PAID":paymentStatus==="FAILED"?"FAILED":paymentStatus||"PENDING";
  const {error}=await db.from("fee_payments_cashfree").update({status,cf_payment_id:payment.cf_payment_id?String(payment.cf_payment_id):null,raw_event:event,updated_at:new Date().toISOString()}).eq("order_id",orderId);
  if(error)throw error;
  return NextResponse.json({received:true});
 }catch{return NextResponse.json({error:"Webhook processing failed"},{status:400});}
}
