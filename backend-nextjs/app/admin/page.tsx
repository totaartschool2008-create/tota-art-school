import Link from "next/link";
import {redirect} from "next/navigation";
import {getSessionUser} from "@/lib/session";
export default async function Admin(){
 const user=await getSessionUser();
 if(!user)redirect("/portal/admin");
 if(!["admin","ceo"].includes(user.role))redirect("/dashboard/"+user.role);
 return <main><section className="section"><div className="section-head"><small>SECURE CONTENT MANAGEMENT</small><h1>Website & School CMS</h1><p>Signed in as {user.displayName}. Content-management API requests are role-checked on the server.</p></div><div className="grid four">{[["Homepage & Institution Content","/institution-profile"],["Registration Documents","/registration-documents"],["Management Team","/management-team"],["Teaching Staff","/teaching-staff"],["Courses & Subjects","/courses"],["Notices","/notices"],["School Gallery","/gallery"],["Tota Art Gallery Store","/store"],["Fee Structure","/fee-structure"],["Payment Verification","/admin/payments"],["Student & Document Management Studio","/admin/studio"]].map(([title,url])=><Link className="tile" href={url} key={url}><h3>{title}</h3><span>Open →</span></Link>)}</div><p className="status">This CMS landing page provides protected navigation. The content API is connected; full visual CRUD screens for every section remain a separate implementation task.</p></section></main>
}
