import Link from "next/link";
const portals=[
 ["Admin Panel","admin","Complete website and school administration control.","🛡️"],
 ["CEO Panel","ceo","Institutional management, oversight and reports.","🏛️"],
 ["Cashier Panel","cashier","Fee collection, accounts, receipts and payment records.","💳"],
 ["Teacher Panel","teacher","Attendance, homework, timetable and academic records.","📚"],
 ["Student Panel","student","Student profile, attendance, fees, results and notices.","🎓"],
 ["Parents Panel","parents","Parent view of attendance, fees, results and notices.","👨‍👩‍👧"],\n ["Social Media & Admission Promotion","social_media","Social posts, campaign media and admission promotion management.","📣"]
];
export default function Portals(){return <main><section className="section"><div className="section-head"><small>SECURE ACCESS</small><h2>Tota Art School Portals</h2><p>Choose the appropriate login portal. Each role has a separate workspace and permissions.</p></div><div className="grid four">{portals.map(([name,slug,desc,icon])=><article className="tile" key={slug}><div style={{fontSize:32}}>{icon}</div><h3>{name}</h3><p>{desc}</p><Link className="button" href={"/portal/"+slug}>Open Login →</Link></article>)}</div><div className="notice">Secure login requires the Supabase project setup and demo-account seeding described in the deployment guide. Demo passwords must be changed on first login.</div><p><Link href="/">← Back to Website</Link></p></section></main>}