import Link from "next/link";
import {supabaseAdmin} from "@/lib/supabase-admin";
export const dynamic="force-dynamic";
export default async function ManagementTeam(){
 let rows:any[]=[];
 try{const {data}=await supabaseAdmin().from("staff_profiles").select("*").eq("staff_type","management").eq("active",true).eq("published",true).order("sort_order");rows=data||[];}catch{}
 const slots=Array.from({length:9},(_,i)=>rows.find(x=>x.slot_no===i+1)||{id:`slot-${i+1}`,slot_no:i+1,full_name:`Management Member ${i+1}`,designation:"Profile awaiting Admin publication",qualification:"",biography:"",mobile:"",email:"",photo_url:""});
 return <main><section className="section"><div className="section-head"><small>OUR PEOPLE</small><h1>Management Staff</h1><p>Meet the nine members of the institutional management team. Public details appear after Admin publication.</p></div><div className="grid three">{slots.map((p:any)=><article className="tile" key={p.id}>{p.photo_url?<img src={p.photo_url} alt={p.full_name} style={{width:"100%",height:210,objectFit:"cover",borderRadius:8}}/>:<div className="avatar">{p.full_name.split(" ").map((x:string)=>x[0]).join("").slice(0,3)}</div>}<h3>{p.full_name}</h3><p>{p.designation}</p>{p.published&&<Link href={`/team/${p.id}`}>View Profile →</Link>}</article>)}</div><Link href="/">← Homepage</Link></section></main>;
}
