import Link from "next/link";
const items=["General Notice","Admission Notice","Exam & Result Notice","Tender Notice","Events & Competition"];
export default function Notices(){return <main><section className="section"><div className="section-head"><small>UPDATES</small><h1>Notice Board</h1><p>Notice categories are ready. Actual notices will appear after authorised publication.</p></div><div className="grid four">{items.map((x,i)=><article className="tile" key={x}><span>0{i+1}</span><h3>{x}</h3><p>No notice published yet.</p></article>)}</div><Link href="/">← Homepage</Link></section></main>}
