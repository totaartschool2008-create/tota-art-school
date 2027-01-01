import Link from "next/link";
import {supabaseAdmin} from "@/lib/supabase-admin";
export const dynamic="force-dynamic";
export default async function TeamProfile({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;let p:any=null;
 try{const {data}=await supabaseAdmin().from("staff_profiles").select("*").eq("id",slug).eq("published",true).eq("active",true).maybeSingle();p=data;}catch{}
 if(!p)return <main><section className="form-wrap"><h1>Profile not found</h1><Link href="/management-team">Management Team</Link></section></main>;
 return <main><section className="form-wrap"><Link href={p.staff_type==="teaching"?"/teaching-staff":"/management-team"}>← Back to team</Link>{p.photo_url?<img src={p.photo_url} alt={p.full_name} style={{width:220,height:220,objectFit:"cover",borderRadius:12}}/>:<div className="avatar">{p.full_name.split(" ").map((x:string)=>x[0]).join("")}</div>}<h1>{p.full_name}</h1><h3>{p.designation}</h3>{p.qualification&&<p><b>Qualification:</b> {p.qualification}</p>}{p.biography&&<p>{p.biography}</p>}{p.mobile&&<p><b>Contact:</b> {p.mobile}</p>}{p.email&&<p><b>Email:</b> {p.email}</p>}</section></main>;
}
