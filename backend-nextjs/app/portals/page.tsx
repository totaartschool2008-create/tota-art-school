import Link from "next/link";
const portals=[
 ["Admin Panel","admin","Complete system administration and security controls.","🛡️"],
 ["Manager Panel","manager","Institutional operations, admissions, staff and academic oversight.","🏛️"],
 ["Teacher Panel","teacher","Assigned classes, attendance, homework and assessment.","📚"],
 ["Staff Panel","staff","Assigned department tasks and approved support workflows.","🗂️"],
 ["CEO & Managing Director","ceo","Executive oversight dashboard with manager-family permissions.","🏢"],
 ["Cashier Panel","cashier","Fees, payment reconciliation, receipts and accounts.","💳"],
 ["Student Panel","student","Own profile, attendance, fees, results and notices.","🎓"],
 ["Parent Panel","parents","Linked child information, fees, results and notices.","👨‍👩‍👧"],
 ["Social Media & Admission Promotion","social_media","Campaign drafts, gallery proposals and admission promotion.","📣"]
];
export default function Portals(){return <main><section className="section"><div className="section-head"><small>SECURE ACCESS</small><h2>Tota Art School Portals</h2><p>Four primary role families with dedicated specialist workspaces. Each account receives only its assigned permissions.</p></div><div className="grid four">{portals.map(([name,slug,desc,icon])=><article className="tile" key={slug}><div style={{fontSize:32}}>{icon}</div><h3>{name}</h3><p>{desc}</p><Link className="button" href={"/portal/"+slug}>Open Login →</Link></article>)}</div><div className="notice">Login requires your configured Supabase project and seeded accounts. Temporary demo credentials must be changed before production use.</div><p><Link href="/">← Back to Website</Link></p></section></main>}
