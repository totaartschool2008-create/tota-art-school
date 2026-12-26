import Link from "next/link";
import {redirect} from "next/navigation";
import {getSessionUser} from "@/lib/session";
import {ROLE_LABELS} from "@/lib/roles";
const links=[
 ["Students & Admission","/student-directory"],["Courses & Subjects","/courses"],["Fee Structure","/fee-structure"],
 ["Payment Records","/payment"],["Notices","/notices"],["School Gallery","/gallery"],
 ["Management Team","/management-team"],["Social Media Workspace","/social-media"],["Website CMS","/admin"]
];
export default async function Dashboard({params}:{params:Promise<{role:string}>}){
 const {role}=await params;const user=await getSessionUser();
 if(!user)redirect("/portal/"+role);
 if(user.forcePasswordChange)redirect("/portal/"+role);
 if(user.role!==role&&user.role!=="admin")redirect("/dashboard/"+user.role);
 return <main><section className="section"><div className="section-head"><small>SECURE WORKSPACE</small><h1>{ROLE_LABELS[user.role]} Dashboard</h1><p>Signed in as {user.displayName||user.email}</p></div><div className="grid four">{links.map(([label,url])=><Link className="tile" href={url} key={url}><h3>{label}</h3><span>Open →</span></Link>)}</div><form action="/api/auth/logout" method="post"><button className="button secondary">Logout</button></form><p className="status">Access to protected records is enforced by server-side role checks. Dashboard shortcuts do not grant permissions.</p></section></main>
}
