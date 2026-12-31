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
    if(id==="studio"){
      let session=null;try{session=JSON.parse(localStorage.getItem("tas_demo_session_v2")||"null")}catch{}
      if(!session || session.type!=="management" || session.role!=="Admin") id="portal";
    }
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
    alamgir:["Alamgir Sardar","আলমগীর সর্দার","Executive Member","Executive committee responsibilities"],
    extra2:["Executive Member 3","নাম নিশ্চিত হলে যুক্ত হবে","Executive Member","Name and profile details await confirmation"]
  };
  $$("[data-member]").forEach(btn=>btn.addEventListener("click",()=>{const m=members[btn.dataset.member];const panel=$("#memberProfile");panel.innerHTML=`<h3>${esc(m[0])}</h3><p><b>${esc(m[1])}</b></p><p><b>Designation:</b> ${esc(m[2])}</p><p><b>Responsibilities:</b> ${esc(m[3])}</p><div class="profile-upload-placeholder">Photo, email and phone details: Admin upload / entry pending.</div>`;panel.classList.remove("hidden");panel.scrollIntoView({behavior:"smooth",block:"nearest"});}));

  // Studio tabs
  $$('[data-studio-tab]').forEach(btn=>btn.addEventListener('click',()=>{$$('[data-studio-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));['students','documents','designer','settings'].forEach(t=>$('#studio-'+t)?.classList.toggle('hidden',t!==btn.dataset.studioTab));}));

  // Student Entry: admission-created records are looked up by Student ID and never retyped.
  function findStudent(value){const q=String(value||'').trim().toLowerCase();return getStudents().find(r=>[r.student_id,r.roll_number,r.registration_number].some(v=>String(v||'').toLowerCase()===q));}
  function studentCard(r){if(!r)return 'Student not found. Check the Student ID / Roll Number.';return `<div class="student-detail-row">${r.photoData?`<img src="${r.photoData}" alt="Student photo">`:''}<div><b>${esc(r.student_name)}</b><p>Student ID: ${esc(r.student_id)} · Roll: ${esc(r.roll_number)} · Registration: ${esc(r.registration_number)}</p><p>DOB: ${esc(r.dob||'—')} · Course: ${esc(r.course||'—')} ${esc(r.course_part||'')} · Class: ${esc(r.desired_class||r.course_part||'—')}</p><p>Session: ${esc(r.session||'—')} · Phone: ${esc(r.phone||'—')}</p><p>Father: ${esc(r.father_name||'—')} · Mother: ${esc(r.mother_name||'—')} · Address: ${esc(r.address||'—')}</p></div></div>`;}
  let activeLedgerStudent=null;
  function lookupLedgerStudent(){const q=$('#ledgerStudentLookup')?.value,student=findStudent(q),box=$('#ledgerStudentAutoDetails');activeLedgerStudent=student||null;if(box)box.innerHTML=student?studentCard(student):'Student record not found in this browser ledger. Submit the admission form in this same browser first, or connect the production student database.';$('#saveLedgerStudent').disabled=!student;return student;}
  $('#lookupLedgerStudent')?.addEventListener('click',lookupLedgerStudent);
  $('#ledgerStudentLookup')?.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();lookupLedgerStudent();}});
  $('#studentEntryForm')?.addEventListener('submit',async e=>{e.preventDefault();if(!activeLedgerStudent){$('#studentEntryMsg').textContent='Search a valid Student ID first.';return;}try{const replacement=await readCompressedImage($('#ledgerPhotoReplace')?.files?.[0]);const rows=getStudents(),idx=rows.findIndex(r=>r.student_id===activeLedgerStudent.student_id);if(idx<0)throw new Error('Student record no longer exists. Search again.');if(replacement)rows[idx].photoData=replacement;rows[idx].entry_purpose=$('#entryPurpose').value;rows[idx].ledger_saved_at=new Date().toISOString();putStudents(rows);activeLedgerStudent=rows[idx];$('#studentEntryMsg').textContent='Student details loaded from admission and saved to the local ledger. No duplicate name entry was required.';renderLedger();$('#ledgerStudentAutoDetails').innerHTML=studentCard(activeLedgerStudent);const purpose=$('#entryPurpose').value;if(purpose!=='student'){$('#documentType').value=purpose;$('#documentStudentSearch').value=activeLedgerStudent.student_id;$('#lookupDocumentStudent')?.click();$$('[data-studio-tab]').find(b=>b.dataset.studioTab==='documents')?.click();}}catch(err){$('#studentEntryMsg').textContent='Could not save: '+err.message;}});
  function renderLedger(){const rows=getStudents(),q=String($('#studentSearch')?.value||'').toLowerCase(),body=$('#studentLedgerRows');if(!body)return;body.innerHTML=rows.filter(r=>[r.student_id,r.roll_number,r.registration_number].join(' ').toLowerCase().includes(q)).map(r=>`<tr><td>${esc(r.student_name)}</td><td>${esc(r.student_id)}</td><td>${esc(r.course)} ${esc(r.course_part||'')}</td><td>${esc(r.roll_number)}</td><td>${esc(r.registration_number)}</td><td>${esc(r.session)}</td><td><button type="button" class="text-link" data-view-student="${esc(r.student_id)}">View</button></td></tr>`).join('')||'<tr><td colspan="7">No student records saved in this browser.</td></tr>';}
  $('#studentSearch')?.addEventListener('input',()=>{renderLedger();const r=findStudent($('#studentSearch').value),box=$('#ledgerStudentDetail');if(box){box.innerHTML=r?studentCard(r):'';box.classList.toggle('hidden',!r);}});
  $('#studentLedgerRows')?.addEventListener('click',e=>{const view=e.target.closest('[data-view-student]');if(view){const r=findStudent(view.dataset.viewStudent),box=$('#ledgerStudentDetail');box.innerHTML=studentCard(r);box.classList.remove('hidden');}});
  renderLedger();

  // Admission success hand-off: keep the complete admission payload in the local demo ledger.
  window.addEventListener('tas:admission-saved',e=>{const d=e.detail||{},rows=getStudents();if(rows.some(r=>r.application_ref===d.application_ref))return;const seq=String(rows.length+1).padStart(5,'0');const student={...d,student_id:d.student_id||('TAS-STU-'+new Date().getFullYear()+'-'+seq),roll_number:d.roll_number||('TAS-R-'+new Date().getFullYear()+'-'+seq),registration_number:d.registration_number||d.application_ref,student_name:d.student_name||'',photoData:d.photoData||d.studentPhotoData||'',created_at:new Date().toISOString()};rows.unshift(student);try{putStudents(rows);renderLedger();}catch(err){console.warn('Student record could not be cached locally',err);}});

  // Document Generator: ID/Roll lookup fills every available student field automatically.
  function loadDocumentStudent(){const q=$('#documentStudentSearch')?.value,student=findStudent(q),box=$('#documentStudentDetail'),hidden=$('#documentStudent');if(hidden)hidden.value=student?.student_id||'';if(box)box.innerHTML=student?studentCard(student):'Student not found in this browser ledger. Complete admission in this same browser first.';if(student){$('#documentSubject').value=student.course||'Drawing';}return student;}
  $('#lookupDocumentStudent')?.addEventListener('click',loadDocumentStudent);
  $('#documentStudentSearch')?.addEventListener('change',loadDocumentStudent);
  $('#documentStudentSearch')?.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();loadDocumentStudent();}});
  $('#examCentreType')?.addEventListener('change',e=>$('#otherCentreWrap')?.classList.toggle('hidden',e.target.value!=='Other'));
  let currentDocument='';
  function getGradeFromPercentage(pct){if(pct>=95)return 'A++';if(pct>=90)return 'A+';if(pct>=85)return 'B';if(pct>=75)return 'C';return 'D';}
  $('#documentForm')?.addEventListener('input',()=>{const f=$('#documentForm'),total=Number(f.elements.total_marks.value),got=Number(f.elements.obtained_marks.value);if(total>0&&got>=0&&got<=total&&f.elements.obtained_marks.value!==''){const pct=got/total*100;f.elements.percentage.value=pct.toFixed(2)+'%';f.elements.grade_result.value=getGradeFromPercentage(pct);}else{f.elements.percentage.value='';f.elements.grade_result.value='';}});
  $('#documentForm')?.addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget,d=Object.fromEntries(new FormData(form)),student=findStudent(d.student_ref);if(!student){$('#documentMsg').textContent='Enter a valid Student ID or Roll Number and search first.';return;}if(d.document_type!=='id'&&!d.exam_date){$('#documentMsg').textContent='Select the examination date.';return;}if(d.exam_centre_type==='Other'&&!d.exam_centre_other?.trim()){ $('#documentMsg').textContent='Enter the other examination centre name.';return;}if(d.document_type==='marksheet'&&(!d.total_marks||d.obtained_marks===''||Number(d.obtained_marks)>Number(d.total_marks))){$('#documentMsg').textContent='Enter valid total marks and obtained marks (not above total marks).';return;}const signatures={principal:localStorage.getItem('tas_sig_principal')||'',secretary:localStorage.getItem('tas_sig_secretary')||'',affiliation:localStorage.getItem('tas_sig_affiliation')||''};const kind={id:'STUDENT IDENTITY CARD',admit:'EXAMINATION ADMIT CARD',marksheet:'STUDENT MARKSHEET & RESULT CARD'}[d.document_type],centre=d.exam_centre_type==='Other'?d.exam_centre_other:'Tota Art School';const details=d.document_type==='id'?[['Student ID',student.student_id],['Roll Number',student.roll_number],['Registration Number',student.registration_number],['Date of Birth',student.dob],['Course / Subject',student.course],['Class / Part',student.course_part],['Session',student.session],['Phone',student.phone]]:d.document_type==='admit'?[['Student ID',student.student_id],['Roll Number',student.roll_number],['Registration Number',student.registration_number],['Examination',d.exam_name],['Exam Date',d.exam_date],['Exam Centre',centre],['Subject',student.course],['Course / Part',student.course_part],['Session',student.session]]:[['Student ID',student.student_id],['Roll Number',student.roll_number],['Registration Number',student.registration_number],['Examination',d.exam_name],['Exam Date',d.exam_date],['Exam Centre',centre],['Subject',student.course],['Total Marks',d.total_marks],['Obtained Marks',d.obtained_marks],['Percentage',d.percentage],['Grade / Result',d.grade_result],['Session',student.session]];const photo=student.photoData?`<img src="${student.photoData}" alt="Student photo">`:'';const schoolLogo=localStorage.getItem('tota_custom_logo')||'assets/tota-art-school-logo.png',settings=JSON.parse(localStorage.getItem('tota_design_settings')||'{}'),bg=localStorage.getItem('tota_bg_'+d.document_type)||'';const sigs=d.document_type==='id'?[['Principal',signatures.principal],['Secretary',signatures.secretary]]:[['Principal',signatures.principal],['Secretary',signatures.secretary],['Affiliated Authority',signatures.affiliation]];currentDocument=`<article class="tas-generated-doc doc-${esc(d.document_type)}" style="background-image:${bg?`linear-gradient(#ffffffd9,#ffffffd9),url('${bg}')`:'none'}"><header class="generated-head"><img src="${schoolLogo}" alt="School logo"><div><h2>TOTA ART SCHOOL &amp; CULTURAL ACADEMY</h2><p style="text-align:center">তোতা আর্ট স্কুল অ্যান্ড কালচারাল একাডেমি</p><p style="text-align:center">Jibantala Bazar, Canning-II, South 24 Parganas, WB – 743502</p><p style="text-align:center">7001959346 / 9609451341</p></div>${photo}</header><div class="doc-kind">${kind}</div><h3>${esc(student.student_name)}</h3><div class="generated-fields">${details.map(([k,v])=>`<p><b>${esc(k)}:</b> ${esc(v||'—')}</p>`).join('')}</div><div class="generated-signatures ${d.document_type==='id'?'two-signatures':''}">${sigs.map(([n,img])=>`<div>${img?`<img src="${img}" alt="${esc(n)} signature">`:'<div style="height:48px"></div>'}<b>${esc(n)}</b></div>`).join('')}</div><p style="text-align:center;margin-top:22px">Official document · Generated from Tota Art School student record</p></article>`;const preview=$('#documentPreview');preview.innerHTML=currentDocument;const doc=preview.querySelector('.tas-generated-doc');doc.style.setProperty('--doc-colour',settings.colour||'#172b5b');doc.style.setProperty('--doc-border',settings.border||'#c8d2e3');doc.style.setProperty('--doc-font',settings.font||'Arial');doc.style.setProperty('--doc-size',(settings.size||14)+'px');doc.style.backgroundColor=settings.background||'#ffffff';$('#documentMsg').textContent='Preview generated. Student details and Admin-uploaded signatures are included where available.';});
  $("#printStudioDoc")?.addEventListener("click",()=>{const el=$("#documentPreview .tas-generated-doc");if(!el){alert("Generate the document preview first.");return;}const w=window.open("","_blank");if(!w){alert("Allow pop-ups to print the document.");return;}const printableHtml=el.outerHTML.replace('src="assets/tota-art-school-logo.png"',`src="${new URL("assets/tota-art-school-logo.png",window.location.href).href}"`);w.document.write(`<!doctype html><html><head><title>Tota Art School Document</title><style>@page{size:A4;margin:10mm}*{box-sizing:border-box}body{margin:0;font-family:Arial}.tas-generated-doc{width:190mm;min-height:277mm;padding:12mm;border:2px solid #c8d2e3;background-size:cover;background-position:center;color:#18233d}.generated-head{display:grid;grid-template-columns:25mm 1fr 25mm;gap:4mm;align-items:center;border-bottom:3px solid #172b5b;padding-bottom:5mm}.generated-head img{max-width:25mm;max-height:25mm;object-fit:contain}.generated-head h2{text-align:center;font-size:16pt}.doc-kind{text-align:center;margin:8mm 0;padding:3mm;background:#172b5b;color:#fff;font-weight:bold}.generated-fields{display:grid;grid-template-columns:1fr 1fr;gap:4mm}.generated-fields p{border-bottom:1px solid #ccd3e0;padding:3mm}.generated-signatures{display:grid;grid-template-columns:repeat(3,1fr);gap:8mm;margin-top:25mm;text-align:center}.generated-signatures.two-signatures{grid-template-columns:repeat(2,1fr)}.generated-signatures img{max-width:35mm;max-height:18mm;object-fit:contain;display:block;margin:auto}.generated-signatures div{border-top:1px solid #333;padding-top:2mm}</style></head><body>${printableHtml}<script>window.onload=()=>setTimeout(()=>window.print(),350)<\/script></body></html>`);w.document.close();});
  $("#downloadStudioPdf")?.addEventListener("click",async()=>{const el=$("#documentPreview .tas-generated-doc");if(!el){alert("Generate the document preview first.");return;}if(!window.html2canvas||!window.jspdf){alert("PDF library unavailable. Use Print → Save as PDF.");return;}const canvas=await html2canvas(el,{scale:2,backgroundColor:"#ffffff",useCORS:true});const pdf=new window.jspdf.jsPDF("p","mm","a4");const w=190,h=canvas.height*w/canvas.width;pdf.addImage(canvas.toDataURL("image/png"),"PNG",10,10,w,Math.min(h,277));pdf.save("Tota-Art-School-Student-Document.pdf");});

  
  // Supabase Admin Login + existing Student/Parent Demo Login
  const roleNames=["Admin","President","Vice President","Secretary","Joint Secretary","Accounts Manager","Social Media Handling & Promotion","Executive Member 1","Executive Member 2","Executive Member 3"];
  const demoUsersKey="tas_demo_login_users_v2",sessionKey="tas_demo_session_v2";

  function readUsers(){
    try{return JSON.parse(localStorage.getItem(demoUsersKey)||"{}")}
    catch{return {}}
  }
  function writeUsers(v){
    localStorage.setItem(demoUsersKey,JSON.stringify(v));
  }
  function seedUsers(){
    const u=readUsers();
    roleNames.forEach(role=>{
      const k="management:"+role;
      if(!u[k])u[k]={role,type:"management",login_id:"TOTA2026",password:"TOTA@1234",first_login:true};
    });
    writeUsers(u);
  }
  seedUsers();

  // Restore Admin dashboard after page refresh.
  try{
    const active=JSON.parse(localStorage.getItem(sessionKey)||"null");
    if(active?.type==="management"&&active.role==="Admin"){
      $("#studio")?.classList.remove("hidden");
      $("#signedInPanel")?.classList.remove("hidden");
      $("#signedInTitle").textContent=
        active.actual_role==="super_admin"?"Super Admin Dashboard":"Admin Dashboard";
      $("#signedInInfo").textContent="Signed in as "+(active.login_id||"Admin")+".";
      let link=$("#openAdminStudio");
      if(!link){
        link=document.createElement("a");
        link.id="openAdminStudio";
        link.className="btn primary";
        link.href="#studio";
        link.textContent="Open Student & Document Management Studio";
        $("#signedInPanel")?.append(link);
      }
    }
  }catch{}


$("#loginType")?.addEventListener("change", e => {
  const type = e.target.value;
  const roleSelect = $("#loginRole");

  // Show Management roles only for Management login
  if (roleSelect) {
    const roleContainer = roleSelect.closest("label") || roleSelect.parentElement;
    roleContainer?.classList.toggle("hidden", type !== "management");
  }

  // Update login ID placeholder
  const emailInput = $("#loginForm [name=email]");
  if (emailInput) {
    if (type === "management") {
      emailInput.placeholder = "Management Login ID / Email";
    } else if (type === "student") {
      emailInput.placeholder = "Student ID or Roll Number";
    } else if (type === "parent") {
      emailInput.placeholder = "Parent Login ID";
    }
  }
});

// Apply correct visibility when the page first loads
$("#loginType")?.dispatchEvent(new Event("change"));


  $("#loginForm")?.addEventListener("submit",async e=>{
    e.preventDefault();

    const d=Object.fromEntries(new FormData(e.currentTarget));
    const type=d.login_type;
    const role=d.role;

    // REAL SUPABASE LOGIN FOR ADMIN
    if(type==="management"&&role==="Admin"){
      const db=window.TAS_SUPABASE;

      if(!db){
        $("#loginMsg").textContent="Supabase connection is unavailable. Please refresh and try again.";
        return;
      }

      $("#loginMsg").textContent="Verifying Admin login...";

      try{
        const {data,error}=await db.auth.signInWithPassword({
          email:String(d.email||"").trim(),
          password:d.password
        });

        if(error||!data?.user){
          $("#loginMsg").textContent="Admin login failed. Check your Supabase email and password.";
          return;
        }

        const {data:roleRows,error:roleError}=await db
          .from("user_roles")
          .select("role,active,full_name")
          .eq("user_id",data.user.id)
          .eq("active",true);

        if(roleError){
          await db.auth.signOut();
          $("#loginMsg").textContent="Could not verify your Admin role: "+roleError.message;
          return;
        }

        const validRole=(roleRows||[]).find(r=>
          r.active===true&&["admin","super_admin"].includes(r.role)
        );

        if(!validRole){
          await db.auth.signOut();
          $("#loginMsg").textContent="Access denied. This account does not have an active Admin role.";
          return;
        }

        const actualRole=validRole.role;
        const displayName=validRole.full_name||d.email;

        // Keep role as Admin because the existing Studio navigation checks this value.
        const session={
          type:"management",
          role:"Admin",
          actual_role:actualRole,
          auth_type:"supabase",
          login_id:d.email,
          display_name:displayName
        };

        localStorage.setItem(sessionKey,JSON.stringify(session));

        $("#signedInTitle").textContent=
          actualRole==="super_admin"?"Super Admin Dashboard":"Admin Dashboard";
        $("#signedInInfo").textContent="Signed in as "+displayName+".";
        $("#signedInPanel")?.classList.remove("hidden");
        $("#studio")?.classList.remove("hidden");

        let link=$("#openAdminStudio");
        if(!link){
          link=document.createElement("a");
          link.id="openAdminStudio";
          link.className="btn primary";
          link.href="#studio";
          link.textContent="Open Student & Document Management Studio";
          $("#signedInPanel")?.append(link);
        }
        link.classList.remove("hidden");

        $("#loginMsg").textContent="Supabase Admin login successful.";

        return;

      }catch(err){
        $("#loginMsg").textContent="Login error: "+(err.message||"Please try again.");
        return;
      }
    }

    // EXISTING DEMO LOGIN FOR OTHER MANAGEMENT, STUDENT AND PARENT
    const users=readUsers();
    let u,student=null,accountKey="";

    if(type==="management"){
      accountKey="management:"+role;
      u=users[accountKey];
    }else{
      student=findStudent(d.email);

      if(!student){
        const match=Object.entries(users).find(([k,v])=>
          k.startsWith(type+":")&&v.login_id===d.email
        );

        if(match){
          accountKey=match[0];
          u=match[1];
          student=u.student||findStudent(accountKey.slice(type.length+1));
        }else{
          $("#loginMsg").textContent="Student record not found. Use Student ID, Roll Number or your updated Login ID.";
          return;
        }
      }

      if(!accountKey)accountKey=type+":"+student.student_id;

      u=u||users[accountKey]||{
        type,
        role:type,
        login_id:student.student_id,
        password:"TAS@1234",
        first_login:true,
        student
      };

      if(!student){
        $("#loginMsg").textContent="Student record is not available in this browser ledger.";
        return;
      }

      if(d.email!==student.student_id&&d.email!==student.roll_number&&d.email!==u.login_id){
        $("#loginMsg").textContent="Use the Student ID, Roll Number or updated Login ID linked to this record.";
        return;
      }
    }

    if(!u||d.password!==u.password){
      $("#loginMsg").textContent="Login failed. Check your demo ID and password.";
      return;
    }

    if(u.first_login){
      localStorage.setItem("tas_demo_pending_role",accountKey);
      $("#firstLoginSetup").classList.remove("hidden");
      $("#loginMsg").textContent="Demo login successful. Update your credentials to continue.";
      return;
    }

    const session={type,role,login_id:u.login_id,student};
    localStorage.setItem(sessionKey,JSON.stringify(session));

    $("#signedInTitle").textContent=
      type==="management"?role+" Dashboard (Demo)":
      (type==="parent"?"Parent Demo Portal":"Student Demo Portal");

    $("#signedInInfo").textContent=student?
      `${student.student_name} · ${student.student_id} · Roll ${student.roll_number}`:
      "Signed in as "+u.login_id+".";

    $("#signedInPanel").classList.remove("hidden");

    if(type==="management"&&role==="Admin"){
      $("#studio")?.classList.remove("hidden");
      let link=$("#openAdminStudio");
      if(!link){
        link=document.createElement("a");
        link.id="openAdminStudio";
        link.className="btn primary";
        link.href="#studio";
        link.textContent="Open Student & Document Management Studio";
        $("#signedInPanel").append(link);
      }
      link.classList.remove("hidden");
    }else{
      $("#studio")?.classList.add("hidden");
      $("#openAdminStudio")?.classList.add("hidden");
    }

    $("#loginMsg").textContent="Demo login successful.";
  });

  // Existing first-login setup for demo accounts.
  $("#firstLoginSetup")?.addEventListener("submit",e=>{
    e.preventDefault();
    const d=Object.fromEntries(new FormData(e.currentTarget));

    if(d.password!==d.confirm_password){
      $("#setupMsg").textContent="Passwords do not match.";
      return;
    }
    if(d.password.length<8||d.login_id.length<4){
      $("#setupMsg").textContent="Use a login ID of at least 4 characters and password of at least 8 characters.";
      return;
    }

    const accountKey=localStorage.getItem("tas_demo_pending_role");
    const users=readUsers();
    if(!accountKey)return;

    const existing=users[accountKey]||{};
    users[accountKey]={
      ...existing,
      display_name:d.display_name,
      email:d.email,
      login_id:d.login_id,
      password:d.password,
      first_login:false
    };

    writeUsers(users);
    localStorage.removeItem("tas_demo_pending_role");

    $("#setupMsg").textContent="Demo credentials updated in this browser.";
    e.currentTarget.classList.add("hidden");
    $("#loginMsg").textContent="Please sign in again using your new Login ID and Password.";
    $("#loginForm").reset();
  });

  // Logout: sign out from Supabase when the current session is a real Admin session.
  $("#logoutDemo")?.addEventListener("click",async()=>{
    let active=null;
    try{active=JSON.parse(localStorage.getItem(sessionKey)||"null")}catch{}

    if(active?.auth_type==="supabase"&&window.TAS_SUPABASE){
      await window.TAS_SUPABASE.auth.signOut();
    }

    localStorage.removeItem(sessionKey);
    $("#signedInPanel")?.classList.add("hidden");
    $("#studio")?.classList.add("hidden");
    $("#openAdminStudio")?.classList.add("hidden");

    if(location.hash==="#studio")showRoute("portal");
    $("#loginMsg").textContent="Signed out successfully.";
  });

  // School document upload prototype. Files remain in this browser until secure storage is configured.
  const schoolDocsKey="tas_school_documents_demo_v1";
  function renderSchoolDocs(){let rows=[];try{rows=JSON.parse(localStorage.getItem(schoolDocsKey)||"[]")}catch{}const box=$("#schoolDocList");if(box)box.innerHTML=rows.map((r,i)=>`<p><a href="${r.data}" target="_blank" rel="noopener">${esc(r.title)}</a> <small>(${esc(r.name)})</small> <button type="button" class="copy-btn" data-remove-school-doc="${i}">Remove</button></p>`).join("")||"No school documents uploaded in this browser.";}
  $("#saveSchoolDoc")?.addEventListener("click",async()=>{const title=$("#schoolDocTitle").value.trim(),file=$("#schoolDocFile").files?.[0];if(!title||!file){$("#schoolDocMsg").textContent="Enter a title and choose a file.";return;}try{const data=await readFile(file),rows=JSON.parse(localStorage.getItem(schoolDocsKey)||"[]");rows.push({title,name:file.name,data});localStorage.setItem(schoolDocsKey,JSON.stringify(rows));$("#schoolDocMsg").textContent="Saved in this browser demo only.";$("#schoolDocTitle").value="";$("#schoolDocFile").value="";renderSchoolDocs();}catch(err){$("#schoolDocMsg").textContent="Could not save file; it may exceed browser storage limits.";}});
  $("#schoolDocList")?.addEventListener("click",e=>{const b=e.target.closest("[data-remove-school-doc]");if(!b)return;const rows=JSON.parse(localStorage.getItem(schoolDocsKey)||"[]");rows.splice(Number(b.dataset.removeSchoolDoc),1);localStorage.setItem(schoolDocsKey,JSON.stringify(rows));renderSchoolDocs();});renderSchoolDocs();

  // Template style editor and draggable dynamic fields.
  const drop=$("#designerDrop");$$(".field-palette [draggable=true]").forEach(el=>{el.addEventListener("dragstart",e=>e.dataTransfer.setData("text/plain",el.dataset.field));});drop?.addEventListener("dragover",e=>e.preventDefault());drop?.addEventListener("drop",e=>{e.preventDefault();const name=e.dataTransfer.getData("text/plain");if(name){const span=document.createElement("span");span.className="dropped-field";span.textContent="{{"+name+"}}";drop.append(span);}});
  $("#saveDesign")?.addEventListener("click",async()=>{const settings={template:$("#designTemplate").value,font:$("#designFont").value,size:Number($("#designFontSize").value),colour:$("#designColour").value,background:$("#designBackground").value,border:$("#designBorder").value};localStorage.setItem("tota_design_settings",JSON.stringify(settings));const file=$("#designLogo").files[0];if(file){localStorage.setItem("tota_custom_logo",await readCompressedImage(file));}$("#designMsg").textContent="Template style settings saved in this browser. Full visual canvas/template CRUD needs the production editor backend.";});
  for(const type of ["id","admit","marksheet"]){$("#"+type+"BackgroundUpload")?.addEventListener("change",async e=>{const data=await readCompressedImage(e.target.files?.[0]);if(data){try{localStorage.setItem("tota_bg_"+type,data);$("#designMsg").textContent=type+" background saved in this browser demo.";}catch(err){$("#designMsg").textContent="Image too large for browser storage. Use a smaller image.";}}});}
  for(const [id,key,label] of [["principalSignatureUpload","tas_sig_principal","Principal"],["secretarySignatureUpload","tas_sig_secretary","Secretary"],["affiliationSignatureUpload","tas_sig_affiliation","Affiliated Authority"]]){$("#"+id)?.addEventListener("change",async e=>{const data=await readCompressedImage(e.target.files?.[0]);if(data){try{localStorage.setItem(key,data);$("#designMsg").textContent=label+" signature saved; it will automatically appear on generated documents.";}catch(err){$("#designMsg").textContent="Signature image is too large for browser storage.";}}});}
  $("#heroImages")?.addEventListener("change",async e=>{const files=[...e.target.files].slice(0,8);const data=await Promise.all(files.map(readCompressedImage));try{localStorage.setItem("tota_hero_images",JSON.stringify(data));}catch(err){$("#designMsg").textContent="Browser storage is full. Upload fewer/smaller images.";return;}$("#designMsg").textContent=`${data.length} slideshow image(s) saved in this browser. Refresh the page to apply them.`;});
})();
