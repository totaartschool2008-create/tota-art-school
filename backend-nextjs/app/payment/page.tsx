import {PaymentForm} from "../components";
import CashfreeCheckout from "../cashfree-checkout";
import Link from "next/link";
import {supabaseAdmin} from "@/lib/supabase-admin";
export const dynamic="force-dynamic";
export default async function Payment(){let qr="",upi="";try{const {data}=await supabaseAdmin().from("public_site_settings").select("setting_key,setting_value").in("setting_key",["upi_qr_url","upi_id"]);for(const x of data||[]){if(x.setting_key==="upi_qr_url")qr=x.setting_value?.url||"";if(x.setting_key==="upi_id")upi=x.setting_value?.value||""}}catch{}return <main><div className="form-wrap"><Link href="/">← Home</Link><h1>Online Fees Payment</h1><p>Use your school Roll Number or Registration Number for online payment.</p></div><CashfreeCheckout/><section className="section soft"><h2>UPI / QR Payment (Manual Verification)</h2><p>Scan the school's verified QR and submit the UTR. Admin / Cashier will reconcile it against the account statement.</p><PaymentForm purpose="School Fee" amount="" upiQrUrl={qr} upiId={upi}/></section></main>}
