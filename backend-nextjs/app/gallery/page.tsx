import Link from "next/link";
const photos=[
 ["School Main Banner","/images/school/homepage-main.webp","Homepage identity banner"],
 ["School Exterior & Road View","/images/school/campus-approach.webp","School exterior and approach road"],
 ["Campus Front View","/images/school/campus-front-1.webp","Front view of the school building"],
 ["Campus Front View with Vehicle","/images/school/campus-front-2.webp","Another exterior view"],
 ["School Signage & Surroundings","/images/school/campus-front-3.webp","School signboard and surroundings"],
 ["Art Classroom","/images/school/classroom.webp","Interior classroom and art space"]
];
export default function Gallery(){return <main><section className="section"><div className="section-head"><small>OUR SCHOOL · CAMPUS · ART</small><h1>School Gallery</h1><p>Photos supplied for Tota Art School & Cultural Academy.</p></div><div className="grid four">{photos.map(([name,src,desc])=><article className="tile" key={src}><img src={src} alt={name} style={{width:"100%",height:190,objectFit:"cover",borderRadius:6}}/><h3>{name}</h3><p>{desc}</p></article>)}</div><p><Link className="button secondary" href="/">← Back to Homepage</Link></p></section></main>}
