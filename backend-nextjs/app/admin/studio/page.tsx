import {redirect} from "next/navigation";
import Link from "next/link";
import {getSessionUser} from "@/lib/session";
import StudioClient from "./StudioClient";
export const dynamic="force-dynamic";
export default async function AdminStudio(){const user=await getSessionUser();if(!user)redirect("/portal/admin");if(!["admin","ceo"].includes(user.role))redirect("/dashboard/"+user.role);return <main><div className="section-head"><Link href="/admin">← Admin Dashboard</Link><p>Signed in as {user.displayName}</p></div><StudioClient/></main>}
