"use client";
import {useState} from "react";
const API=process.env.NEXT_PUBLIC_APPS_SCRIPT_URL||"";
export function PaymentForm({purpose,amount,upiQrUrl,upiId}:{purpose:string;amount:string;upiQrUrl?:string;upiId?:string}){
 const [form,setForm]=useState({name:"",phone:"",roll:"",course:"",transactionId:"",amount});
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage("");
  const payload={action:"submitPayment",purpose,...form,amount:form.amount||amount};
  try{
   const res=API?await fetch(API,{method:"POST",body:JSON.stringify(payload),headers:{"Content-Type":"text/plain;charset=utf-8"}}):await fetch("/api/payments/submit",{method:"POST",body:JSON.stringify({payerName:form.name,purpose,amount:form.amount||amount,utr:form.transactionId}),headers:{"Content-Type":"application/json"}});
   const data=await res.json();if(!res.ok||!data.ok)throw new Error(data.message||data.error||"Submission failed.");
   setMessage("Application received. Payment status: Pending Verification. Save your reference: "+data.reference);
  }catch(err){setMessage(err instanceof Error?err.message:"Could not submit. Please try again.");}
  finally{setBusy(false);}
 }
 return <form onSubmit={submit}><div className="form-grid">
  <label className="field">Student / Applicant Name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
  <label className="field">Phone Number<input required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label>
  <label className="field">Roll Number (if applicable)<input value={form.roll} onChange={e=>setForm({...form,roll:e.target.value})}/></label>
  <label className="field">Course<input value={form.course} onChange={e=>setForm({...form,course:e.target.value})}/></label>
  <label className="field">Amount (₹)<input type="number" min="1" required value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/></label>
  <label className="field">UPI Transaction / UTR ID<input required value={form.transactionId} onChange={e=>setForm({...form,transactionId:e.target.value})}/></label>
  </div><div className="notice"><b>UPI / QR Payment</b><br/>Scan the verified school QR code or use the published UPI ID. Never share a UPI PIN or OTP.{upiQrUrl&&<img src={upiQrUrl} alt="School UPI QR Code" style={{display:"block",width:220,maxWidth:"100%",margin:"12px auto"}}/>}{upiId&&<p><b>UPI ID:</b> {upiId}</p>}</div>
  <button className="button" disabled={busy}>{busy?"Submitting…":"Submit for Verification"}</button>
  {message&&<p className="status" role="status">{message}</p>}
  <p className="status">A submitted UTR is not proof of payment. Status remains Pending until an authorised administrator checks the bank/UPI statement and accepts it.</p>
 </form>
}