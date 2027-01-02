import Link from "next/link";
import {redirect} from "next/navigation";
import {getSessionUser} from "@/lib/session";
import {ROLE_LABELS, ROLE_FAMILY} from "@/lib/roles";
const links=[
 ["ERP Management Modules","/erp"],["Students & Admission","/student-directory"],["Courses & Subjects","/courses"],["Fee Structure","/fee-structure"],
 ["Payment Records","/payment"],["Notices & Events","/notices"],["School Gallery","/gallery"],["Management Team","/management-team"],["Social Media Workspace","/social-media"],["Website CMS","/admin"]
];
export default async function Dashboard({params}:{params:Promise<{role:string}>}){
 const {role}=await params;const user=await getSessionUser();
 if(!user)redirect("/portal/"+role);
 if(user.forcePasswordChange)redirect("/portal/"+role);
 if(user.role!==role&&user.role!=="admin")redirect("/dashboard/"+user.role);
 return <main><section className="section"><div className="section-head"><small>SECURE WORKSPACE · {ROLE_FAMILY[user.role].toUpperCase()} ACCESS</small><h1>{ROLE_LABELS[user.role]} Dashboard</h1><p>Signed in as {user.displayName||user.email}</p></div><div className="grid four">{links.map(([label,url])=><Link className="tile" href={url} key={url}><h3>{label}</h3><span>Open →</span></Link>)}</div><form action="/api/auth/logout" method="post"><button className="button secondary">Logout</button></form><p className="status">Dashboard shortcuts are not security boundaries. Each protected operation must enforce server-side role and permission checks.</p></section></main>
}
