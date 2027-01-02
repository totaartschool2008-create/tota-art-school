import Image from "next/image";

export default function InstitutionProfile(){
 return <main style={{maxWidth:920,margin:"40px auto",padding:"24px",fontFamily:"Arial,sans-serif",lineHeight:1.7,color:"#17233d"}}>
  <a href="/">← Home</a>
  <header style={{display:"flex",gap:22,alignItems:"center",margin:"24px 0",flexWrap:"wrap"}}>
   <Image src="/images/tota-school-logo-supplied.jpg" alt="Tota Art School logo" width={150} height={142}/>
   <div><h1 style={{margin:"0 0 5px"}}>TOTA ART SCHOOL &amp; CULTURAL ACADEMY</h1><b>Established 2008</b><p>Jibantala Bazar, Ghatakpukur Road, Canning-II, South 24 Parganas – 743502, West Bengal</p><p>7001959346 · 9609451341 · 9064540748 · 7384461752<br/>totaartschool2008@gmail.com</p></div>
  </header>
  <h2>Institutional Registration Information</h2>
  <p><b>Udyam Registration Number:</b> UDYAM-WB-18-0118091</p>
  <p><b>Enterprise name:</b> TOTA ART SCHOOL &amp; CULTURAL ACADEMY</p>
  <p><b>Enterprise type:</b> Micro · Major activity: Services · NIC: Cultural Education (85420)</p>
  <p><b>Udyam registration date:</b> 11 January 2025</p>
  <p><b>Date of incorporation/registration of enterprise recorded on Udyam certificate:</b> 11 March 2008</p>
  <p><b>Official enterprise contact in Udyam certificate:</b> 7001959346 · totaartschool2008@gmail.com</p>
  <div style={{padding:16,background:"#fff8e8",border:"1px solid #ddc98d",borderRadius:6,marginTop:22}}>
   <b>Important clarification</b>
   <p>The supplied Society Registration document is marked “DRAFT — FOR REVIEW, COMPLETION AND SIGNATURE”; it is not a final society registration certificate. A separate final certificate was not supplied.</p>
   <p>The supplied materials do not include an SBSKK accreditation/affiliation certificate. Therefore, this page does not describe the institution as accredited by SBSKK or claim a separate government recognition/approval.</p>
  </div>
 </main>;
}
