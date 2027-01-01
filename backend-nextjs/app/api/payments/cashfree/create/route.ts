import {NextResponse} from "next/server";
import {randomUUID} from "node:crypto";
import {supabaseAdmin} from "@/lib/supabase-admin";
export async function POST(req:Request){
 try{
  const clientId=process.env.CASHFREE_CLIENT_ID, secret=process.env.CASHFREE_CLIENT_SECRET;
  if(!clientId||!secret)return NextResponse.json({error:"Cashfree is not configured. Add server-side merchant credentials."},{status:503});
  const d=await req.json(); const amount=Number(d.amount);
  if(!d.rollOrRegistration||!Number.isFinite(amount)||amount<=0)return NextResponse.json({error:"Valid roll/registration number and amount are required."},{status:400});
  const db=supabaseAdmin();
  const lookup=String(d.rollOrRegistration).trim().slice(0,80);
  let {data:student}=await db.from("student_ledger").select("id,full_name,roll_number,registration_number,mobile,email").eq("roll_number",lookup).maybeSingle();
  if(!student){const found=await db.from("student_ledger").select("id,full_name,roll_number,registration_number,mobile,email").eq("registration_number",lookup).maybeSingle();student=found.data;}
  if(!student)return NextResponse.json({error:"Student record not found. Contact the school office."},{status:404});
  const orderId=`TOTA_${randomUUID().replace(/-/g,"").slice(0,20)}`;
  const origin=new URL(req.url).origin;
  const phone=String(student.mobile||d.phone||"").replace(/\D/g,"").slice(-10);if(phone.length!==10)return NextResponse.json({error:"A valid 10-digit mobile number is required in the student record or payment form."},{status:400});
  const payload={order_id:orderId,order_amount:amount,order_currency:"INR",customer_details:{customer_id:student.id,customer_name:student.full_name,customer_phone:phone,customer_email:student.email||d.email||"fees@totaartschool.in"},order_meta:{return_url:`${origin}/payment/return?order_id=${orderId}`,notify_url:`${origin}/api/payments/cashfree/webhook`}};
  const base=process.env.CASHFREE_ENV==="production"?"https://api.cashfree.com/pg":"https://sandbox.cashfree.com/pg";
  const res=await fetch(`${base}/orders`,{method:"POST",headers:{"Content-Type":"application/json","x-client-id":clientId,"x-client-secret":secret,"x-api-version":process.env.CASHFREE_API_VERSION||"2025-01-01","x-request-id":randomUUID()},body:JSON.stringify(payload),cache:"no-store"});
  const result=await res.json();if(!res.ok)return NextResponse.json({error:"Cashfree order creation failed.",details:result},{status:502});
  const {error}=await db.from("fee_payments_cashfree").insert({student_id:student.id,order_id:orderId,amount,currency:"INR",status:"ACTIVE",customer_name:student.full_name,customer_phone:payload.customer_details.customer_phone,customer_email:payload.customer_details.customer_email});
  if(error)throw error;
  return NextResponse.json({ok:true,orderId, paymentSessionId:result.payment_session_id, orderAmount:amount, student:{name:student.full_name,roll:student.roll_number,registration:student.registration_number}});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Unable to create payment order."},{status:500});}
}
