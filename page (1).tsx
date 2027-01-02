"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

type FormData = Record<string, string>;

const initial: FormData = {
  name: "", dob: "", gender: "", bloodGroup: "", category: "", religion: "",
  whatsapp: "", nationality: "", mobile: "", aadhaar: "", email: "",
  session: "2026–2027", desiredClass: "", lastClass: "", lastSchool: "",
  address: "", father: "", mother: "", guardian: "", relation: "",
  annualIncome: "", guardianIs: "", guardianEmail: "", course: "",
};

const fields: Array<[string, string, boolean?]> = [
  ["name", "Name", true], ["dob", "Date of Birth", true], ["gender", "Gender"],
  ["bloodGroup", "Blood Group"], ["category", "Category"], ["religion", "Religion"],
  ["whatsapp", "WhatsApp Number"], ["nationality", "Nationality"],
  ["mobile", "Mobile Number", true], ["aadhaar", "Aadhaar Number (Optional)"],
  ["email", "Email Address"],
];

function Field({name,label,required,value,onChange,type="text"}:{name:string;label:string;required?:boolean;value:string;onChange:(v:string)=>void;type?:string}) {
  return <label className="field"><span>{label}{required ? " *" : ""}</span>
    {name==="gender" ? <select required={required} value={value} onChange={e=>onChange(e.target.value)}><option value="">Select</option><option>Female</option><option>Male</option><option>Other</option></select>
    : <input type={type} required={required} value={value} onChange={e=>onChange(e.target.value)} />}</label>;
}

export default function AdmissionApplicationForm() {
  const [data,setData]=useState<FormData>(initial);
  const [photo,setPhoto]=useState<string>("");
  const [guardianSign,setGuardianSign]=useState<string>("");
  const [studentSign,setStudentSign]=useState<string>("");
  const [submitted,setSubmitted]=useState(false);
  const appNo=useMemo(()=>`TAS-${new Date().getFullYear()}-PENDING`,[]);
  const update=(key:string,value:string)=>setData(old=>({...old,[key]:value}));
  const upload=(file:File|null,setter:(v:string)=>void)=>{if(file) setter(URL.createObjectURL(file));};
  const print=()=>window.print();

  return <main className="admission-page">
    <div className="toolbar no-print">
      <a href="/">← Home</a>
      <div><button type="button" onClick={print}>Print Form</button><button type="button" onClick={print}>Download PDF</button></div>
    </div>
    <form className="paper" onSubmit={e=>{e.preventDefault();setSubmitted(true);window.scrollTo({top:0,behavior:"smooth"});}}>
      <header className="school-head">
        <div className="logo"><Image src="/images/tota-school-logo-supplied.jpg" alt="Tota Art School logo" width={150} height={142} priority /></div>
        <div className="school-details">
          <h1>TOTA ART SCHOOL &amp; CULTURAL ACADEMY</h1>
          <b>ESTD: 2008</b>
          <p>Jibantala Bazar, Ghatakpukur Road, Canning-II, South 24 Parganas – 743502, W.B.</p>
          <p>CONTACT: 7001959346 · 9609451341 · 9064540748 · 7384461752</p>
          <p>Email: totaartschool2008@gmail.com</p>
          <p>Udyam Registered · Ministry of Micro, Small and Medium Enterprises, Government of India</p>
        </div>
        <div className="photo-box">
          {photo ? <img src={photo} alt="Applicant" /> : <><b>STUDENT PHOTO</b><span>Paste / Upload<br/>Passport-size Photo</span><strong>* Mandatory</strong></>}
          <label className="no-print upload-label">Upload Photo *<input type="file" accept="image/*" required={!photo} onChange={e=>upload(e.target.files?.[0]||null,setPhoto)} /></label>
        </div>
      </header>
      <div className="form-title"><b>ADMISSION APPLICATION FORM</b><b>SESSION: 2026–2027</b><b>Application No.: {appNo}</b></div>
      {submitted && <div className="submitted no-print"><b>Application form completed.</b> Please print/download a copy for your records. Next step: proceed to the school payment page. This demo form does not yet save applications to the school database.</div>}

      <Section title="1. BASIC INFORMATION">
        <div className="table-grid three">
          {fields.map(([key,label,required])=><Field key={key} name={key} label={label} required={required} value={data[key]} onChange={v=>update(key,v)} type={key==="dob"?"date":"text"}/>)}
          <div className="field"><span>Photo Upload *</span><div className="readonly-photo">{photo?"Photo attached":"See photo box above"}</div></div>
        </div>
      </Section>
      <Section title="2. EDUCATIONAL INFORMATION">
        <div className="table-grid two">
          <Field name="session" label="Session" value={data.session} onChange={v=>update("session",v)}/>
          <Field name="desiredClass" label="Desired Class of Admission" required value={data.desiredClass} onChange={v=>update("desiredClass",v)}/>
          <Field name="lastClass" label="Last Class" value={data.lastClass} onChange={v=>update("lastClass",v)}/>
          <Field name="lastSchool" label="Last School Name" value={data.lastSchool} onChange={v=>update("lastSchool",v)}/>
        </div>
      </Section>
      <Section title="3. ADDRESS INFORMATION">
        <label className="field"><span>Full Address *</span><textarea required rows={3} value={data.address} onChange={e=>update("address",e.target.value)}/></label>
      </Section>
      <Section title="4. GUARDIAN INFORMATION">
        <div className="table-grid two">
          <Field name="father" label="Father's Name" required value={data.father} onChange={v=>update("father",v)}/>
          <Field name="mother" label="Mother's Name" value={data.mother} onChange={v=>update("mother",v)}/>
          <Field name="guardian" label="Guardian Name" value={data.guardian} onChange={v=>update("guardian",v)}/>
          <Field name="relation" label="Relation" value={data.relation} onChange={v=>update("relation",v)}/>
          <Field name="annualIncome" label="Annual Income" value={data.annualIncome} onChange={v=>update("annualIncome",v)}/>
          <Field name="guardianIs" label="Guardian Is" value={data.guardianIs} onChange={v=>update("guardianIs",v)}/>
          <Field name="guardianEmail" label="Email Address" value={data.guardianEmail} onChange={v=>update("guardianEmail",v)}/>
          <label className="field"><span>Main Subject / Course *</span><select required value={data.course} onChange={e=>update("course",e.target.value)}><option value="">Choose one</option><option>Stage 1 – 3 Years</option><option>Stage 2 – 2 Years</option><option>Stage 3 – 1 Year</option><option>Stage 4 – 6 Months</option><option>Final &amp; Master Level – 6 Months</option><option>Typing</option></select></label>
        </div>
      </Section>
      <div className="note">* Mandatory fields. Please submit the completed form to the school office. Admission is subject to school review and confirmation.</div>
      <div className="signatures">
        <div><b>GUARDIAN SIGNATURE</b>{guardianSign&&<img src={guardianSign} alt="Guardian signature"/>}<label className="no-print">Upload (Optional)<input type="file" accept="image/*" onChange={e=>upload(e.target.files?.[0]||null,setGuardianSign)}/></label></div>
        <div><b>STUDENT SIGNATURE</b>{studentSign&&<img src={studentSign} alt="Student signature"/>}<label className="no-print">Upload (Optional)<input type="file" accept="image/*" onChange={e=>upload(e.target.files?.[0]||null,setStudentSign)}/></label></div>
      </div>
      <div className="office-use"><b>FOR OFFICE USE ONLY:</b> Admission Status: __________________ Fee Receipt No.: __________________ Date: ______________</div>
      <footer className="paper-footer">Tota Art School &amp; Cultural Academy · Admission Application Form</footer>
      {!submitted ? <div className="submit-row no-print"><button type="submit">Submit Application</button></div> : <div className="submit-row no-print"><a href="/payment">Pay to Next →</a><button type="button" onClick={print}>Print / Download PDF</button></div>}
    </form>
    <style jsx>{`
      .admission-page{min-height:100vh;background:#eef0f4;padding:22px 12px 50px;color:#17233d;font:14px Arial,sans-serif}
      .toolbar{max-width:1100px;margin:0 auto 12px;display:flex;justify-content:space-between;align-items:center}
      .toolbar div{display:flex;gap:8px}.toolbar button,.submit-row button,.submit-row a{border:0;border-radius:4px;background:#142b58;color:#fff;padding:11px 18px;font-weight:700;cursor:pointer;text-decoration:none}
      .paper{max-width:1050px;margin:auto;background:#fff;padding:20px 24px 25px;border:1px solid #cbd0da;box-shadow:0 5px 24px #15264a18}
      .school-head{display:grid;grid-template-columns:155px 1fr 135px;gap:12px;align-items:center;border-bottom:3px solid #142b58;padding-bottom:12px}
      .logo img{object-fit:contain;width:145px;height:138px}.school-details{text-align:center}.school-details h1{font-size:22px;letter-spacing:.4px;margin:2px 0 1px;color:#17294c}.school-details b{font-size:13px}.school-details p{font-size:11px;margin:4px 0;color:#333}
      .photo-box{height:150px;border:2px solid #7d8799;background:#f3f5fa;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:5px;gap:8px;font-size:11px}
      .photo-box img{width:100%;height:100px;object-fit:cover}.photo-box strong{color:#a32222}.upload-label{font-size:10px}.upload-label input{display:block;width:120px;font-size:9px}
      .form-title{display:grid;grid-template-columns:1.2fr .8fr 1fr;text-align:center;background:#edf0f7;border:1px solid #7f899a;margin:9px 0 12px;font-size:12px}.form-title b{padding:10px 5px;border-right:1px solid #7f899a}.form-title b:last-child{border:0}
      .section{margin:12px 0}.section h2{background:#142b58;color:white;font-size:13px;padding:7px 10px;margin:0}.table-grid{display:grid;border-left:1px solid #9ba4b4;border-top:1px solid #9ba4b4}.table-grid.three{grid-template-columns:repeat(3,1fr)}.table-grid.two{grid-template-columns:repeat(2,1fr)}
      .field{display:flex;flex-direction:column;gap:6px;padding:8px;border-right:1px solid #9ba4b4;border-bottom:1px solid #9ba4b4;font-size:11px;min-width:0}.field input,.field select,.field textarea{border:0;border-bottom:1px solid #d7dce5;padding:5px 2px;font:13px Arial;color:#1a2944;min-width:0;background:#fff;outline-color:#315b9d}.field textarea{resize:vertical}.readonly-photo{min-height:22px;color:#666}
      .note{border:1px solid #d4b75c;background:#fff9e8;padding:9px;font-size:11px;margin:10px 0}.signatures{display:grid;grid-template-columns:1fr 1fr;border:1px solid #9ba4b4}.signatures>div{min-height:90px;padding:9px;border-right:1px solid #9ba4b4;display:flex;flex-direction:column;gap:8px;font-size:11px}.signatures>div:last-child{border:0}.signatures img{max-width:130px;max-height:45px;object-fit:contain}.signatures label{font-size:10px;color:#555}
      .office-use{text-align:center;font-size:10px;margin:12px 0}.paper-footer{text-align:center;border-top:1px solid #d8c78c;padding-top:8px;font-size:9px;color:#555;margin-top:18px}.submit-row{display:flex;justify-content:center;gap:10px;margin-top:20px}.submitted{background:#edf6e8;border:1px solid #a9c59b;padding:12px;margin:12px 0;font-size:12px}
      @media(max-width:700px){.paper{padding:12px}.school-head{grid-template-columns:85px 1fr 90px;gap:5px}.logo img{width:82px;height:90px}.school-details h1{font-size:13px}.school-details p{font-size:8px}.photo-box{height:112px;font-size:8px}.photo-box img{height:65px}.table-grid.three{grid-template-columns:repeat(2,1fr)}.form-title{font-size:9px}.form-title b{padding:7px 2px}}
      @media print{.admission-page{background:#fff;padding:0}.toolbar,.no-print{display:none!important}.paper{max-width:none;border:0;box-shadow:none;padding:8mm;margin:0}.school-head{grid-template-columns:155px 1fr 135px}.school-details h1{font-size:20px}.field input,.field select,.field textarea{color:#111}.section,.signatures,.form-title{break-inside:avoid}.submit-row{display:none}}
    `}</style>
  </main>;
}

function Section({title,children}:{title:string;children:React.ReactNode}) {
  return <section className="section"><h2>{title}</h2>{children}</section>;
}
