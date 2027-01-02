"use client";

import { useMemo, useState } from "react";

const steps = [
  { title: "Registration Documents", status: "পুরোনো V2-তে নেই — নথি জমা বাকি", items: ["Registration Certificate (PDF / পরিষ্কার ছবি)", "Registration Number ও Registration Authority", "Registered Institution Name, Registration Date ও Registered Address", "Validity (যদি থাকে)", "অন্যান্য Registration Documents", "ISO / MSME / Trade Licence / Affiliation / Recognition Certificate (যদি থাকে)"], note: "সার্টিফিকেটে যা লেখা আছে হুবহু তাই ব্যবহার হবে। প্রমাণ ছাড়া কোনও স্বীকৃতি বা অনুমোদনের দাবি প্রকাশ করা হবে না।" },
  { title: "School Identity & Contact", status: "আংশিক — ঠিকানা ও প্রতিষ্ঠার সাল পুরোনো হোমপেজে আছে; নিশ্চিতকরণ বাকি", items: ["Final School Logo ও School Full Name", "প্রতিষ্ঠার সঠিক তারিখ / সাল নিশ্চিতকরণ", "সম্পূর্ণ ঠিকানা নিশ্চিতকরণ", "Official Mobile ও WhatsApp Number", "Official Email", "Google Maps Location Link", "Facebook, YouTube ও Instagram Links"], note: "পুরোনো V2-তে Jibantala, PO Mallickati, PS Jibantala, South 24 Parganas, West Bengal – 743502 এবং Established 2008 লেখা আছে। দুটিই স্কুল থেকে চূড়ান্তভাবে নিশ্চিত করতে হবে।" },
  { title: "Founder, Chairman, Principal & CEO", status: "নতুন সংযোজন — তথ্য বাকি", items: ["Founder, Chairman & Principal: সম্পূর্ণ নাম ও পদবি", "পরিষ্কার Profile Photo; প্রকাশযোগ্য Mobile (ঐচ্ছিক)", "শিক্ষাগত যোগ্যতা, অভিজ্ঞতা ও প্রতিষ্ঠানের উদ্দেশ্য / ভবিষ্যৎ পরিকল্পনা", "Principal’s Message", "CEO & Managing Director: সম্পূর্ণ নাম ও Profile Photo", "CEO-এর প্রকাশযোগ্য Mobile, শিক্ষাগত যোগ্যতা, অভিজ্ঞতা ও দায়িত্ব", "CEO’s Message (থাকলে)" ] },
  { title: "Management Team", status: "নাম ও প্রস্তাবিত পদ দেওয়া আছে; ছবি ও চূড়ান্ত তথ্য বাকি", items: ["Roupali Saha — Social Media & Admission Enhancement: ছবি, বানান ও পদ নিশ্চিতকরণ", "Ziarul Molla — Accounts Maintenance: ছবি, বানান ও পদ নিশ্চিতকরণ", "Ashraful Laskar — Admission Process: ছবি, বানান ও পদ নিশ্চিতকরণ", "প্রত্যেকের সংক্ষিপ্ত পরিচিতি ও প্রকাশযোগ্য Mobile (অনুমতি থাকলে)" ] },
  { title: "Eight Teaching Staff Profiles", status: "নতুন সংযোজন — আটজনের তথ্য বাকি", items: ["প্রতিটি শিক্ষকের ছবি ও সম্পূর্ণ নাম", "Designation ও Subject / Course", "শিক্ষাগত যোগ্যতা ও অভিজ্ঞতা", "Mobile Number (প্রকাশ করতে চাইলে)", "মোট ৮টি শিক্ষক প্রোফাইল" ] },
  { title: "Course & Subject Finalization", status: "বেশিরভাগ আগে থেকেই আছে — Typing-এর নাম ও চূড়ান্ত অনুমোদন বাকি", items: ["Stage 1 — 3 Years; Stage 2 — 2 Years; Stage 3 — 1 Year", "Stage 4 — 6 Months; Final & Master Level — 6 Months", "Assistant Teacher Promotion Opportunity — চাকরির নিশ্চয়তা নয়", "Drawing & Sketching; Pencil Drawing & Sketching; Pencil Shading; Only Sketching", "Pastel Colour & Painting; Water Colour & Painting; Acrylic Colour Painting; Sketch & Painting; Colouring & Painting", "Design & Creative Project; Art & Craft", "Canvas Drawing; Canvas Sketching; Canvas Art Line; Standing Drawing, Painting, Sketching & Colouring", "Typing-এর তিনটি বিভাগের চূড়ান্ত নাম", "কোনও বিষয় বাদ / নতুন যোগ হবে কি না" ] },
  { title: "Admission Form & Student Documents", status: "Admission Process আছে; পূর্ণ Form ও upload workflow বাকি", items: ["আগের Admission Form PDF / নমুনা (থাকলে)", "Student Name, Date of Birth ও Student Photo", "Guardian Name, Phone ও Address", "Course ও Previous Academic Details", "Signature এবং অন্যান্য প্রয়োজনীয় তথ্য", "চূড়ান্ত Admission Form Design" ] },
  { title: "Student ID Card & Certificate Design", status: "Student ID পেজ আছে; পূর্ণ ডিজাইন ও certificate workflow বাকি", items: ["পুরোনো ID Card Sample / Design", "School Logo, Principal Signature ও CEO Signature", "ID Card Fee নিশ্চিতকরণ", "কার্ডে থাকবে এমন তথ্যের তালিকা", "Certificate Sample ও Certificate Types", "Certificate Number-এর নিয়ম", "QR Verification Design Preference" ] },
  { title: "QR Payment Details", status: "QR payment submission skeleton আছে; আসল QR ও নীতিমালা বাকি", items: ["আসল School UPI QR Code Image ও QR-এ প্রদর্শিত প্রতিষ্ঠানের নাম", "Admission Fee ₹650 নিশ্চিতকরণ", "Monthly Fee ₹120 নিশ্চিতকরণ", "Student ID Card Fee: ₹130 না ₹140 — চূড়ান্ত সিদ্ধান্ত", "Payment Reference কে যাচাই করবেন", "Accepted Receipt Design", "Rejected Payment-এ শিক্ষার্থীকে জানানোর পদ্ধতি"], note: "UTR / Transaction ID দিলেই payment accepted হবে না। অনুমোদিত ব্যক্তি লেনদেন যাচাই না করা পর্যন্ত Pending থাকবে। UPI PIN, OTP বা Password কখনও জমা দেবেন না।" },
  { title: "Tota Art Gallery — Products & Policies", status: "Store page ও category skeleton আছে; product management / order system বাকি", items: ["Normal Drawing Pencils; Colour Pencils; Charcoal", "Pastel Colours; Acrylic Colours; Water Colours", "White Notebook; Colouring Notebook; Canvas", "Brushes ও অন্যান্য Art Materials", "প্রতি পণ্যের Name, Photo, Category, Description, Price ও Stock", "Pickup না Home Delivery", "Delivery Charge Policy", "Return / Refund Policy"], note: "Admin Product Listing, stock, cart, order tracking ও payment verification backend-এ এখনও সম্পূর্ণভাবে সংযুক্ত নয়।" },
  { title: "School Gallery & Campus Photos", status: "পুরোনো V2-তে gallery preview আছে; আসল ছবি ও event details বাকি", items: ["School Exterior ও Classroom Photos", "Drawing Class ও Painting Class Photos", "Student Artwork", "Competition, Workshop ও Annual Event Photos", "School Activities Photos", "সম্ভব হলে প্রতিটি ছবির Event Name ও Date", "শিক্ষার্থীর শনাক্তযোগ্য ছবি প্রকাশের আগে Guardian Consent" ] },
  { title: "Academic & Institutional Information", status: "নতুন সংযোজন — নথি / নীতিমালা বাকি", items: ["Academic Calendar ও Course-wise Timetable", "Final Subject Combination ও Holiday List", "Examination System ও Result System", "School Rules & Regulations ও Code of Conduct", "Student Welfare Information", "Grievance Redressal Information", "Governing Body Details (থাকলে)", "Faculty Publications, MOU ও Policy Documents (থাকলে)"], note: "যে তথ্য বা নথি নেই, সেটি ফাঁকা / Pending থাকবে; অনুমান করে লেখা হবে না।" },
  { title: "Notices, Feedback & Complaints", status: "হোমপেজে notice category আছে; Admin publishing workflow বাকি", items: ["General, Admission ও Exam Notices", "Result Notice ও Tender Notice", "Events & Competition Updates", "Feedback Policy", "Complaint Procedure", "Audit Reports (থাকলে)", "Admin থেকে notice upload / edit / publish workflow" ] },
  { title: "Login & User Management", status: "পাঁচটি login interface prototype আছে; secure authentication ও permissions বাকি", items: ["Super Admin — সম্পূর্ণ নিয়ন্ত্রণ", "CEO — Management", "Cashier — Accounts & Payments", "Teacher — Academic Management", "Student ও Parents — পৃথক / নির্ধারিত access", "প্রত্যেক role-এর পৃথক permission ও account provisioning", "নিরাপদ password setup, password hashing, session control ও audit log"], note: "পুরোনো V2-তে Admin, CEO, Cashier, Teacher ও Student/Parents interface আছে; Super Admin role এবং বাস্তব secure login এখনও বাস্তবায়িত নয়। কোনও password এই checklist-এ লিখবেন না।" }
];

export default function InformationChecklistPage() {
  const [done, setDone] = useState<number[]>([]);
  const count = useMemo(() => done.length, [done]);
  const toggle = (index: number) => setDone(current => current.includes(index) ? current.filter(x => x !== index) : [...current, index]);
  return <main style={{minHeight:"100vh",background:"#fbfaf6",color:"#17251f",padding:"34px 5% 70px",fontFamily:"Arial,sans-serif"}}>
    <div style={{maxWidth:1100,margin:"0 auto"}}>
      <a href="/" style={{color:"#174c3b",fontWeight:700}}>← Tota Art School Home</a>
      <p style={{letterSpacing:3,color:"#78983d",fontSize:12,fontWeight:700,marginTop:28}}>INFORMATION COLLECTION · ADD-ON</p>
      <h1 style={{fontSize:"clamp(30px,5vw,48px)",margin:"8px 0 12px"}}>Tota Art School — Final Information Collection Checklist</h1>
      <p style={{lineHeight:1.7,color:"#68766e",maxWidth:820}}>১৪টি ধাপে প্রতিষ্ঠানের তথ্য, নথি, ছবি ও নীতিমালা সংগ্রহের তালিকা। প্রতিটি ধাপের পাশে টিক দিয়ে নিজের অগ্রগতি চিহ্নিত করতে পারবেন।</p>
      <section style={{background:"#eef4df",padding:22,borderRadius:10,margin:"26px 0",border:"1px solid #dce7c7"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap"}}><strong>তথ্য জমা দেওয়ার অগ্রগতি</strong><strong style={{fontSize:24}}>{count}/14</strong></div>
        <div style={{height:10,background:"#dce4d0",borderRadius:20,overflow:"hidden",marginTop:13}}><div style={{height:"100%",width:`${count/14*100}%`,background:"#47763e",transition:"width .2s"}} /></div>
        <p style={{fontSize:12,color:"#53634f",marginBottom:0}}>এই tracker-এর টিক এই পেজের বর্তমান session-এর জন্য; এটি সার্ভারে জমা বা Admin-কে পাঠানো হয় না।</p>
      </section>
      <div style={{display:"grid",gap:14}}>
        {steps.map((step,index)=><section key={step.title} style={{background:"white",border:"1px solid #e5e8df",borderRadius:9,padding:"20px 22px",boxShadow:"0 2px 10px #17251f08"}}>
          <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"flex-start",flexWrap:"wrap"}}>
            <div><div style={{fontSize:11,color:"#78983d",fontWeight:800}}>ধাপ {index+1}</div><h2 style={{fontSize:21,margin:"5px 0 7px"}}>{step.title}</h2><div style={{fontSize:12,color:"#68766e"}}>{step.status}</div></div>
            <label style={{display:"flex",alignItems:"center",gap:8,fontSize:13,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap"}}><input type="checkbox" checked={done.includes(index)} onChange={()=>toggle(index)} /> সম্পূর্ণ চিহ্নিত করুন</label>
          </div>
          <ul style={{paddingLeft:21,lineHeight:1.85,fontSize:14,marginBottom:step.note?8:0}}>{step.items.map(item=><li key={item}>{item}</li>)}</ul>
          {step.note&&<p style={{background:"#f3f5ed",padding:12,borderRadius:6,fontSize:12,lineHeight:1.7,color:"#53634f",marginBottom:0}}>{step.note}</p>}
        </section>)}
      </div>
      <section style={{marginTop:25,padding:20,border:"1px solid #e5e8df",borderRadius:9,background:"#fff"}}>
        <h2 style={{marginTop:0}}>তথ্য পাঠানোর নিয়ম</h2>
        <ol style={{lineHeight:1.9,fontSize:14}}><li>মেসেজে ধাপের নাম লিখুন, যেমন “ধাপ ১ — Registration Documents”।</li><li>সংশ্লিষ্ট PDF / ছবি একই মেসেজে আপলোড করুন।</li><li>যে তথ্য লিখে দিতে হবে, তা মেসেজে লিখুন।</li><li>কোন তথ্য পাওয়া গেছে, অস্পষ্ট বা বাকি—তা যাচাই করে জানানো হবে।</li><li>এক ধাপের তথ্য আগে দিলে আবার পাঠানোর দরকার নেই।</li></ol>
        <p style={{fontSize:12,color:"#68766e",marginBottom:0}}>গোপন তথ্য পাঠাবেন না: UPI PIN, OTP, ব্যাংক / কার্ডের গোপন তথ্য, login password। শিক্ষার্থীর তথ্য ও ছবি ব্যবহারে প্রয়োজনীয় অভিভাবক সম্মতি নিশ্চিত করুন।</p>
      </section>
    </div>
  </main>;
}
