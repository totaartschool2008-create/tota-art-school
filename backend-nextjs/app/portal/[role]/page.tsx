"use client";
import Link from "next/link";
import {useState} from "react";
const roles:Record<string,{title:string;desc:string;features:string[]}> = {
 admin:{title:"Admin Panel",desc:"Super Admin — complete school, website and user administration.",features:["All panels and all student/staff records","Website CMS, navigation content and gallery","Admissions, courses, fees and payment verification","User creation, role permissions and audit logs"]},
 ceo:{title:"CEO & Managing Director",desc:"Institutional management with no website-code or deployment permissions.",features:["Admissions, students, staff and academics","Operational approvals and institutional reports","Finance and payment oversight","Not allowed to edit website code, deployment or core configuration"]},
 cashier:{title:"Cashier Panel",desc:"Finance and fee collection only.",features:["Admission and monthly fee records","Payment review, receipts and accounting","Income, expense and finance reports"]},
 teacher:{title:"Teacher Panel",desc:"Assigned-class academic workspace.",features:["Assigned students and profiles","Attendance, homework and marks","Results and academic notices"]},
 student:{title:"Student Panel",desc:"Private student account.",features:["Update own permitted profile fields and upload own photo/documents","View own attendance, fees, results and certificates","Notices and homework"]},
 parents:{title:"Parents Panel",desc:"Linked child/children account.",features:["View linked child's fee and payment status","Results, attendance, certificates and notices","No access to other students' records"]},
 social_media:{title:"Social Media & Admission Promotion",desc:"Management Team role for social media handling and admission promotion.",features:["Prepare and save Facebook / Instagram / YouTube post drafts","Upload campaign media and captions","Admission promotion and event announcements","No access to student private records, finance or website settings"]}
};
export default function Portal({params}:{params:Promise<{role:string}>}){
 const [role,setRole]=useState(""),[password,setPassword]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[force,setForce]=useState(false),[newPassword,setNewPassword]=useState("");
 const [item,setItem]=useState<typeof roles[string]|null>(null);
 async function login(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage("");try{const r=await fetch("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:role,password})});const d=await r.json();if(!r.ok)throw Error(d.error);setForce(!!d.forcePasswordChange);setMessage(d.forcePasswordChange?"Demo password accepted. Set a new password before continuing.":"Login successful.");if(!d.forcePasswordChange)window.location.href="/dashboard/"+d.role;}catch(err){setMessage(err instanceof Error?err.message:"Login failed.");}finally{setBusy(false);}}
 async function updatePassword(e:React.FormEvent){e.preventDefault();setBusy(true);try{const r=await fetch("/api/auth/password",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({newPassword})});const d=await r.json();if(!r.ok)throw Error(d.error);setForce(false);setMessage("Password updated. Opening your dashboard…");window.location.href="/dashboard/"+key;}catch(err){setMessage(err instanceof Error?err.message:"Password update failed.");}finally{setBusy(false);}}
 const key=typeof window!=="undefined"?window.location.pathname.split("/").pop()||"":""; const info=roles[key];
 return <main><div className="form-wrap"><Link href="/portals">← All Portals</Link><h1>{info?.title||"Portal Login"}</h1><p>{info?.desc}</p>
 {!force?<form onSubmit={login}><label className="field">Demo Username<input required autoComplete="username" value={role} onChange={e=>setRole(e.target.value)} placeholder="e.g. admin@1234"/></label><label className="field" style={{marginTop:14}}>Password<input required type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="button" disabled={busy} style={{marginTop:18}}>{busy?"Please wait…":"Login"}</button></form>:
 <form onSubmit={updatePassword}><h3>Change your temporary password</h3><label className="field">New password (minimum 12 characters)<input required minLength={12} type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)}/></label><button className="button" disabled={busy} style={{marginTop:18}}>Update Password</button></form>}
 {message&&<div className="notice" role="status">{message}</div>}
 <h3>Workspace permissions</h3><ul>{(info?.features||[]).map(f=><li key={f}>{f}</li>)}</ul>
 <p className="status">Demo usernames and initial passwords are listed in docs/BACKEND-SETUP-AND-SECURITY.md. Demo accounts must be seeded after Supabase setup. Change the password on first login; never use demo passwords on a public production site.</p></div></main>
}
