(() => {
 const cfg=window.TAS_CONFIG, $=s=>document.querySelector(s);
 let db=null, currentUser=null;
 const toast=(m)=>{const t=$("#toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),3500)};
 const ref=()=> "TAS-"+new Date().getFullYear()+"-"+Math.random().toString(36).slice(2,8).toUpperCase();
 if(cfg.useSupabase && cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase){db=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);}
 $("#menuToggle").addEventListener("click",()=>$("#navlinks").classList.toggle("open"));
 $("#navlinks").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>$("#navlinks").classList.remove("open")));
 $("#themeBtn").addEventListener("click",()=>{document.body.classList.toggle("dark");});
 document.querySelectorAll("[data-copy]").forEach(b=>b.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);toast("UPI ID copied");}catch(e){toast("Copy not available; select the UPI ID manually.");}}));
 async function save(table,payload){if(db){const {data,error}=await db.from(table).insert(payload).select().single();if(error)throw error;return data;}const key="tas_demo_"+table;const rows=JSON.parse(localStorage.getItem(key)||"[]");const row={...payload,id:ref(),created_at:new Date().toISOString(),demo:true};rows.unshift(row);localStorage.setItem(key,JSON.stringify(rows));return row;}
 function formData(form){return Object.fromEntries(new FormData(form).entries());}
 function wire(formId,table,msgId,mapper){const f=$(formId);if(!f)return;f.addEventListener("submit",async e=>{e.preventDefault();const btn=f.querySelector('[type="submit"]');btn.disabled=true;try{const payload=mapper(formData(f));const row=await save(table,payload);$(msgId).textContent=`Submitted successfully. Reference: ${row.id||row.application_ref||"Received"}. Keep this reference for follow-up.`;f.reset();}catch(err){console.error(err);$(msgId).textContent="Submission could not be saved. Please check the backend setup or contact the school."; }finally{btn.disabled=false;}});}
 wire("#admissionForm","admission_enquiries","#admissionMsg",d=>({...d,application_ref:ref(),status:"new"}));
 wire("#instituteForm","institute_applications","#instituteMsg",d=>({...d,application_ref:ref(),status:"pending",payment_status:"unverified"}));
 wire("#paymentForm","payment_submissions","#paymentMsg",d=>({...d,reference:ref(),status:"pending"}));
 $("#loginForm").addEventListener("submit",async e=>{e.preventDefault();if(!db){$("#loginMsg").textContent="Demo mode: configure Supabase to enable secure staff login.";return;}const d=formData(e.currentTarget);const {data,error}=await db.auth.signInWithPassword({email:d.email,password:d.password});if(error){$("#loginMsg").textContent="Login failed. Check your credentials.";return;}currentUser=data.user;$("#loginMsg").textContent="Signed in.";$("#adminArea").classList.remove("hidden");loadAdmin();});
 async function loadAdmin(){if(!db||!currentUser)return;const box=$("#adminResults");box.textContent="Loading…";const tables=["institute_applications","payment_submissions","admission_enquiries"];let html="";for(const t of tables){const {data,error}=await db.from(t).select("*").order("created_at",{ascending:false}).limit(30);html+=`<h4>${t.replaceAll("_"," ")}</h4>`;if(error){html+=`<p>Could not load: ${error.message}</p>`;continue;}html+="<div class='admin-list'>"+(data||[]).map(r=>`<pre>${escapeHtml(JSON.stringify(r,null,2))}</pre>`).join("")+"</div>";}box.innerHTML=html||"No submissions yet.";}
 function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
 $("#refreshAdmin").addEventListener("click",loadAdmin);
 $("#appDownload").addEventListener("click",e=>{e.preventDefault();toast("The Android app download link will be added when the APK is ready.");});
 if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("sw.js").catch(()=>{});
 if(!db)document.querySelectorAll(".form-message").forEach(el=>{if(!el.textContent){}});
})();