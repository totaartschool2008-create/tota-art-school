(() => {
  "use strict";
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const readFile = file => new Promise((resolve,reject)=>{ if(!file) return resolve(""); const r=new FileReader(); r.onload=()=>resolve(r.result); r.onerror=reject; r.readAsDataURL(file); });
  const readCompressedImage = file => new Promise((resolve,reject)=>{if(!file)return resolve("");const r=new FileReader();r.onerror=reject;r.onload=()=>{const im=new Image();im.onerror=reject;im.onload=()=>{const scale=Math.min(1,1400/Math.max(im.width,im.height));const c=document.createElement("canvas");c.width=Math.round(im.width*scale);c.height=Math.round(im.height*scale);c.getContext("2d").drawImage(im,0,0,c.width,c.height);resolve(c.toDataURL("image/jpeg",.72));};im.src=r.result;};r.readAsDataURL(file);});
  const key = "tota_students_local_v1";
  const getStudents = () => { try{return JSON.parse(localStorage.getItem(key)||"[]")}catch{return []} };
  const putStudents = rows => localStorage.setItem(key,JSON.stringify(rows));
  const makeId = () => "TAS-"+new Date().getFullYear()+"-"+Math.random().toString(36).slice(2,7).toUpperCase();

  // Real page navigation: one destination section is shown at a time, never anchor-scroll the long homepage.
  const routeIds = ["home","about","recognition","academics","admission","students","fees","gallery","events","documents","studio","portal","location","contact"];
  function showRoute(id, update=true){
    if(!routeIds.includes(id)) id="home";
    document.body.classList.add("route-mode");
    document.body.classList.toggle("home-route",id==="home");
    routeIds.forEach(r=>{const el=document.getElementById(r); if(el){el.classList.toggle("route-active",r===id); el.setAttribute("aria-hidden",r===id?"false":"true");}});
    $$(".navlinks a").forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+id));
    $("#navlinks")?.classList.remove("open");
    if(update && location.hash!=="#"+id) history.pushState({route:id},"","#"+id);
    window.scrollTo({top:0,behavior:"instant"});
  }
  document.addEventListener("click",e=>{
    const a=e.target.closest('a[href^="#"]'); if(!a) return;
    const id=a.getAttribute("href").slice(1); if(routeIds.includes(id)){e.preventDefault();showRoute(id);}
  });
  window.addEventListener("popstate",()=>showRoute(location.hash.slice(1)||"home",false));
  showRoute(location.hash.slice(1)||"home",false);

  // Background slideshow, using the school photos already present in the supplied ZIP.
  const hero=$("#home"); const slides=["slide-one","slide-two","slide-three","slide-four","slide-five","slide-six"];
  let customSlides=[];try{customSlides=JSON.parse(localStorage.getItem("tota_hero_images")||"[]");}catch{}
  if(customSlides.length){const style=document.createElement("style");style.textContent=customSlides.map((u,i)=>`.hero.custom-slide-${i}{background-image:url('${u}')}`).join("\n");document.head.append(style);}
  let slideIndex=0;setInterval(()=>{if(!hero)return;hero.classList.remove(...slides,...customSlides.map((_,i)=>`custom-slide-${i}`));if(customSlides.length)hero.classList.add(`custom-slide-${slideIndex%customSlides.length}`);else hero.classList.add(slides[slideIndex%slides.length]);slideIndex++;},5200);

  // Admission course part selection.
  function setParts(course,wrap,select){let parts=[];if(course.startsWith("Stage 1"))parts=["D1","D2","D3"];if(course.startsWith("Stage 2"))parts=["A1","A2"];select.innerHTML='<option value="">Select part</option>'+parts.map(p=>`<option>${p}</option>`).join("");wrap.style.display=parts.length?"flex":"none";select.required=parts.length>0;}
  const ac=$("#admissionCourse"), apw=$("#admissionPartWrap"), ap=$("#admissionPart");ac?.addEventListener("change",()=>setParts(ac.value,apw,ap));
  const lc=$("#ledgerCourse"),lp=$("#ledgerPart");lc?.addEventListener("change",()=>setParts(lc.value,{style:{set display(v){lp.parentElement.style.display=v},get display(){return lp.parentElement.style.display}}},lp));
  // keep generated class/part in desired_class field expected by existing admission handler
  function syncAdmissionClass(){const desired=$("#admissionForm [name=desired_class]");if(desired&&ac)desired.value=ac.value+(ap?.value?" / "+ap.value:"");}
  ac?.addEventListener("change",syncAdmissionClass);ap?.addEventListener("change",syncAdmissionClass);$("#admissionForm")?.addEventListener("submit",syncAdmissionClass,true);

  // Management profiles (photo/contact can be completed by Admin later).
  const members={
    momin:["Momin Ali Khan","মমিন আলী খান","President","Institutional leadership, policy and oversight"],
    rowsonara:["Rowsonare Khatun","রওশন আরা খাতুন","Vice President","Assists the President and supports institutional administration"],
    iqbal:["Iqbal Hossain Tarafdar","ইকবাল হোসেন তরফদার","Secretary","Official coordination, records and administration"],
    siraj:["Sirajuddin Khan","সিরাজুদ্দিন খান","Joint Secretary","Supports secretarial coordination"],
    ziarul:["Ziarul Molla","জিয়ারুল মোল্লা","Accounts Management","Accounts and financial record coordination"],
    roupali:["Roupali Saha","রূপালি সাহা","Social Media Handling & Promotion","Social media and admission promotion"],
    ashraful:["Ashraful Laskar","আশরাফুল লস্কর","Executive Member","Executive committee responsibilities"],
    extra1:["Additional Member","নাম পরে যুক্ত হবে","To be assigned","Profile details to be added by Admin"],
    extra2:["Additional Member","নাম পরে যুক্ত হবে","To be assigned","Profile details to be added by Admin"]
  };
  $$("[data-member]").forEach(btn=>btn.addEventListener("click",()=>{const m=members[btn.dataset.member];const panel=$("#memberProfile");panel.innerHTML=`<h3>${esc(m[0])}</h3><p><b>${esc(m[1])}</b></p><p><b>Designation:</b> ${esc(m[2])}</p><p><b>Responsibilities:</b> ${esc(m[3])}</p><div class="profile-upload-placeholder">Photo, email and phone details: Admin upload / entry pending.</div>`;panel.classList.remove("hidden");panel.scrollIntoView({behavior:"smooth",block:"nearest"});}));

  // Studio tabs
  $$("[data-studio-tab]").forEach(btn=>btn.addEventListener("click",()=>{$$("[data-studio-tab]").forEach(b=>b.setAttribute("aria-pressed",String(b===btn)));["students","documents","designer","settings"].forEach(t=>$("#studio-"+t)?.classList.toggle("hidden",t!==btn.dataset.studioTab));}));

  // Student ledger: browser-local prototype; replace with Supabase tables before production.
  function renderLedger(){const rows=getStudents();const q=($("#studentSearch")?.value||"").toLowerCase();const body=$("#studentLedgerRows");if(!body)return;body.innerHTML=rows.filter(r=>[r.student_name,r.student_id,r.roll_number].join(" ").toLowerCase().includes(q)).map(r=>`<tr><td>${esc(r.student_name)}</td><td>${esc(r.student_id)}</td><td>${esc(r.course)} ${esc(r.course_part)}</td><td>${esc(r.roll_number)}</td><td>${esc(r.registration_number)}</td><td>${esc(r.session)}</td><td><button type="button" class="copy-btn" data-delete-student="${esc(r.student_id)}">Delete</button></td></tr>`).join("")||'<tr><td colspan="7">No student records saved in this browser.</td></tr>';const select=$("#documentStudent");if(select){const current=select.value;select.innerHTML='<option value="">Select student from ledger</option>'+rows.map(r=>`<option value="${esc(r.student_id)}">${esc(r.student_name)} — ${esc(r.student_id)}</option>`).join("");select.value=current;}}
  $("#studentEntryForm")?.addEventListener("submit",async e=>{e.preventDefault();const form=e.currentTarget;const d=Object.fromEntries(new FormData(form));try{const photo=await readCompressedImage(d.photo);const rows=getStudents();const student={...d,student_id:d.student_id||makeId(),roll_number:d.roll_number||("TAS-"+new Date().getFullYear()+"-"+String(rows.length+1).padStart(4,"0")),photo,created_at:new Date().toISOString()};delete student.photo;student.photoData=photo;rows.unshift(student);putStudents(rows);$("#studentEntryMsg").textContent="Saved to this browser's local ledger. Connect Supabase before using this for official records.";form.reset();renderLedger();}catch(err){$("#studentEntryMsg").textContent="Could not save student: "+err.message;}});
  $("#studentSearch")?.addEventListener("input",renderLedger);
  $("#studentLedgerRows")?.addEventListener("click",e=>{const b=e.target.closest("[data-delete-student]");if(!b)return;putStudents(getStudents().filter(r=>r.student_id!==b.dataset.deleteStudent));renderLedger();});
  renderLedger();

  // Document preview / print / PDF. This is a template renderer with three signatures.
  let currentDocument="";
  $("#documentForm")?.addEventListener("input",()=>{const f=$("#documentForm");const total=Number(f.elements.total_marks.value),got=Number(f.elements.obtained_marks.value);if(total>0)f.elements.percentage.value=(got/total*100).toFixed(2)+"%";});
  $("#documentForm")?.addEventListener("submit",async e=>{e.preventDefault();const form=e.currentTarget,d=Object.fromEntries(new FormData(form));const student=getStudents().find(r=>r.student_id===d.student_ref);if(!student){$("#documentMsg").textContent="Please save/select a student in Student Ledger first.";return;}const signatures={};for(const n of ["president_signature","secretary_signature","affiliation_signature"])signatures[n]=await readFile(d[n]);const kind={id:"STUDENT IDENTITY CARD",admit:"EXAMINATION ADMIT CARD",marksheet:"STUDENT MARKSHEET & RESULT CARD"}[d.document_type];const details=d.document_type==="id"?[["Student ID",student.student_id],["Course",student.course],["Class / Part",student.course_part],["Session",student.session],["Roll Number",student.roll_number]]:d.document_type==="admit"?[["Roll Number",student.roll_number],["Registration Number",student.registration_number],["Exam",d.exam_name],["Exam Date",d.exam_date],["Exam Centre",d.exam_centre],["Course",student.course],["Class / Part",student.course_part]]:[["Roll Number",student.roll_number],["Registration Number",student.registration_number],["Subject",d.subject_name],["Total Marks",d.total_marks],["Obtained Marks",d.obtained_marks],["Percentage",d.percentage],["Grade / Result",d.grade_result],["Session",student.session]];const photo=student.photoData?`<img src="${student.photoData}" alt="Student photo">`:"";const schoolLogo=localStorage.getItem("tota_custom_logo")||"assets/tota-art-school-logo.png";currentDocument=`<article class="tas-generated-doc"><header class="generated-head"><img src="${schoolLogo}" alt="School logo"><div><h2>TOTA ART SCHOOL &amp; CULTURAL ACADEMY</h2><p style="text-align:center">তোতা আর্ট স্কুল অ্যান্ড কালচারাল একাডেমি</p><p style="text-align:center">Jibantala Bazar, Canning-II, South 24 Parganas, WB – 743502</p><p style="text-align:center">7001959346 / 9609451341</p></div>${photo}</header><div class="doc-kind">${kind}</div><h3>${esc(student.student_name)}</h3><div class="generated-fields">${details.map(([k,v])=>`<p><b>${esc(k)}:</b> ${esc(v||"—")}</p>`).join("")}</div><div class="generated-signatures">${[["President",signatures.president_signature],["Secretary",signatures.secretary_signature],["Suro Bharati Sangeet Kala Kendra President",signatures.affiliation_signature]].map(([n,img])=>`<div>${img?`<img src="${img}" alt="${esc(n)} signature">`:`<div style="height:48px"></div>`}<b>${esc(n)}</b></div>`).join("")}</div><p style="text-align:center;margin-top:22px">Official document · Generated from Tota Art School student record</p></article>`;const preview=$("#documentPreview");preview.innerHTML=currentDocument;const settings=JSON.parse(localStorage.getItem("tota_design_settings")||"{}");const doc=preview.querySelector(".tas-generated-doc");doc.style.setProperty("--doc-colour",settings.colour||"#172b5b");doc.style.setProperty("--doc-border",settings.border||"#c8d2e3");doc.style.setProperty("--doc-font",settings.font||"Arial");doc.style.setProperty("--doc-size",(settings.size||14)+"px");doc.style.backgroundColor=settings.background||"#ffffff";$("#documentMsg").textContent="Preview generated. Check every field and signature before printing.";});
  $("#printStudioDoc")?.addEventListener("click",()=>{if(!currentDocument){alert("Generate the document preview first.");return;}window.print();});
  $("#downloadStudioPdf")?.addEventListener("click",async()=>{const el=$("#documentPreview .tas-generated-doc");if(!el){alert("Generate the document preview first.");return;}if(!window.html2canvas||!window.jspdf){alert("PDF libraries are not available. Use Print → Save as PDF.");return;}const canvas=await html2canvas(el,{scale:2,backgroundColor:"#ffffff"});const pdf=new window.jspdf.jsPDF("p","mm","a4");const w=190,h=canvas.height*w/canvas.width;pdf.addImage(canvas.toDataURL("image/png"),"PNG",10,10,w,Math.min(h,277));pdf.save("Tota-Art-School-Student-Document.pdf");});

  // Template style editor and draggable dynamic fields.
  const drop=$("#designerDrop");$$(".field-palette [draggable=true]").forEach(el=>{el.addEventListener("dragstart",e=>e.dataTransfer.setData("text/plain",el.dataset.field));});drop?.addEventListener("dragover",e=>e.preventDefault());drop?.addEventListener("drop",e=>{e.preventDefault();const name=e.dataTransfer.getData("text/plain");if(name){const span=document.createElement("span");span.className="dropped-field";span.textContent="{{"+name+"}}";drop.append(span);}});
  $("#saveDesign")?.addEventListener("click",async()=>{const settings={template:$("#designTemplate").value,font:$("#designFont").value,size:Number($("#designFontSize").value),colour:$("#designColour").value,background:$("#designBackground").value,border:$("#designBorder").value};localStorage.setItem("tota_design_settings",JSON.stringify(settings));const file=$("#designLogo").files[0];if(file){localStorage.setItem("tota_custom_logo",await readCompressedImage(file));}$("#designMsg").textContent="Template style settings saved in this browser. Full visual canvas/template CRUD needs the production editor backend.";});
  $("#heroImages")?.addEventListener("change",async e=>{const files=[...e.target.files].slice(0,8);const data=await Promise.all(files.map(readCompressedImage));try{localStorage.setItem("tota_hero_images",JSON.stringify(data));}catch(err){$("#designMsg").textContent="Browser storage is full. Upload fewer/smaller images.";return;}$("#designMsg").textContent=`${data.length} slideshow image(s) saved in this browser. Refresh the page to apply them.`;});
})();
