
(() => {
  "use strict";

  // ==========================================
  // TOTA ART SCHOOL & CULTURAL ACADEMY
  // COMPLETE WEBSITE APPLICATION SCRIPT
  // ==========================================

  const cfg = window.TAS_CONFIG || {};
  const $ = selector => document.querySelector(selector);

  let db = null;
  let currentUser = null;
  let lastAdmission = null;

  const BUCKET = "admission-documents";
  const MAX_FILE_SIZE = 2 * 1024 * 1024;

  // ---------- BASIC HELPERS ----------

  const toast = message => {
    const element = $("#toast");
    if (!element) {
      alert(message);
      return;
    }

    element.textContent = message;
    element.classList.add("show");

    setTimeout(() => {
      element.classList.remove("show");
    }, 3500);
  };

  const setMessage = (selector, message) => {
    const element = $(selector);
    if (element) element.textContent = message;
  };

  const makeReference = () => {
    return "TAS-" +
      new Date().getFullYear() +
      "-" +
      Math.random().toString(36).slice(2, 8).toUpperCase();
  };

  const formData = form =>
    Object.fromEntries(new FormData(form).entries());

  const escapeHtml = value => {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  };

  // ---------- SUPABASE CONNECTION ----------

  if (
    cfg.useSupabase &&
    cfg.supabaseUrl &&
    cfg.supabaseAnonKey &&
    window.supabase
  ) {
    db = window.supabase.createClient(
      cfg.supabaseUrl,
      cfg.supabaseAnonKey
    );
    window.TAS_SUPABASE = db;
  }

  // ---------- NAVIGATION ----------

  $("#menuToggle")?.addEventListener("click", () => {
    $("#navlinks")?.classList.toggle("open");
  });

  $("#navlinks")?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      $("#navlinks")?.classList.remove("open");
    });
  });

  $("#themeBtn")?.addEventListener("click", () => {
    document.body.classList.toggle("dark");
  });

  // ---------- COPY BUTTONS ----------

  document.querySelectorAll("[data-copy]").forEach(button => {
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        toast("UPI ID copied successfully.");
      } catch (error) {
        toast("Copy not available. Please select the UPI ID manually.");
      }
    });
  });

  // ---------- GENERIC DATABASE SAVE ----------

  async function save(table, payload) {
    if (db) {
      const { data, error } = await db
        .from(table)
        .insert(payload)
        .select()
        .single();

      if (error) throw error;
      return data;
    }

    const key = "tas_demo_" + table;
    const rows = JSON.parse(localStorage.getItem(key) || "[]");

    const row = {
      ...payload,
      id: makeReference(),
      created_at: new Date().toISOString(),
      demo: true
    };

    rows.unshift(row);
    localStorage.setItem(key, JSON.stringify(rows));

    return row;
  }

  // ---------- GENERIC FORM HANDLER ----------

  function wire(formId, table, messageId, mapper) {
    const form = $(formId);
    if (!form) return;

    form.addEventListener("submit", async event => {
      event.preventDefault();

      const button = form.querySelector('[type="submit"]');
      if (button) button.disabled = true;

      try {
        const payload = mapper(formData(form));
        const row = await save(table, payload);

        setMessage(
          messageId,
          `Submitted successfully. Reference: ${
            row.id || row.application_ref || "Received"
          }. Keep this reference for follow-up.`
        );

        form.reset();

      } catch (error) {
        console.error("Form submission error:", error);

        setMessage(
          messageId,
          "Submission could not be saved. Please check the backend setup or contact the school."
        );

      } finally {
        if (button) button.disabled = false;
      }
    });
  }

  // ---------- JPG VALIDATION ----------

  function validateJpg(file, required = false) {
    if (!file) {
      if (required) {
        throw new Error("Please upload the required student photograph.");
      }
      return;
    }

    const extension = file.name.split(".").pop().toLowerCase();
    const validType = [
      "image/jpeg",
      "image/jpg"
    ].includes(file.type);

    const validExtension = ["jpg", "jpeg"].includes(extension);

    if (!validType && !validExtension) {
      throw new Error("Only JPG or JPEG files are allowed.");
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new Error("Each image must be 2 MB or smaller.");
    }
  }

  // ---------- IMAGE TO DATA URL ----------

  function fileToDataURL(file) {
    if (!file) return Promise.resolve("");

    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(
        new Error("Could not read the uploaded image.")
      );

      reader.readAsDataURL(file);
    });
  }

  // ---------- SUPABASE FILE UPLOAD ----------

  async function uploadAdmissionFile(file, applicationRef, filename) {
    if (!file) return null;

    const path = `admissions/${applicationRef}/${filename}`;

    const { error } = await db.storage
      .from(BUCKET)
      .upload(path, file, {
        contentType: "image/jpeg",
        upsert: false
      });

    if (error) {
      throw new Error(
        "Image upload failed: " + error.message
      );
    }

    return path;
  }

  // ==========================================
  // ADMISSION APPLICATION PREVIEW
  // ==========================================

  function admissionPreviewHTML(d) {
    const esc = escapeHtml;
    const row = (label, value) => `<div class="admission-print-cell"><b>${label}</b><span>${esc(value || "—")}</span></div>`;
    const photo = d.studentPhotoData ? `<img class="admission-print-photo" src="${d.studentPhotoData}" alt="Student photo">` : "";
    const guardian = d.guardianSignatureData ? `<img class="admission-print-sign" src="${d.guardianSignatureData}" alt="Guardian signature">` : "";
    const student = d.studentSignatureData ? `<img class="admission-print-sign" src="${d.studentSignatureData}" alt="Student signature">` : "";
    return `<div class="pdf-preview-sheet admission-print-sheet">
      <header class="admission-print-head"><img src="assets/tota-art-school-logo.png" alt="Tota Art School logo">
      <div><h1>TOTA ART SCHOOL &amp; CULTURAL ACADEMY</h1><b>ESTD: 2008</b>
      <p>Jibantala Bazar, Ghatakpukur Road, Canning-II, South 24 Parganas – 743502, W.B.</p>
      <p>CONTACT: 7001959346 · 9609451341 · 9064540748 · 7384461752</p>
      <b>Tota Art School is an Accredited Creative Institute of Suro Bharati Sangeet Kala Kendra (SBSKK)</b>
      <p>Recognized by the Ministry of MSME, Government of India &amp; Society Registration, Government of India</p></div>${photo}</header>
      <div class="admission-print-title"><b>ADMISSION APPLICATION FORM</b><b>SESSION: ${esc(d.session)}</b><b>Application No.: ${esc(d.application_ref)}</b></div>
      <section><h2>1. BASIC INFORMATION</h2><div class="admission-print-grid three">
      ${row("Student Name",d.student_name)}${row("Date of Birth",d.dob)}${row("Gender",d.gender)}
      ${row("Blood Group",d.blood_group)}${row("Category",d.category)}${row("Religion",d.religion)}
      ${row("WhatsApp Number",d.whatsapp_number)}${row("Nationality",d.nationality)}${row("Mobile Number",d.phone)}
      ${row("Aadhaar Number",d.aadhaar_number)}${row("Email Address",d.email)}</div></section>
      <section><h2>2. EDUCATIONAL INFORMATION</h2><div class="admission-print-grid two">
      ${row("Desired Class of Admission",d.desired_class)}${row("Last Class",d.last_class)}${row("Last School Name",d.last_school_name)}</div></section>
      <section><h2>3. ADDRESS INFORMATION</h2><div class="admission-print-grid">${row("Full Address",d.address)}</div></section>
      <section><h2>4. GUARDIAN INFORMATION</h2><div class="admission-print-grid two">
      ${row("Father's Name",d.father_name)}${row("Mother's Name",d.mother_name)}${row("Guardian Name",d.guardian_name)}${row("Relation",d.relation)}${row("Annual Income",d.annual_income)}${row("Guardian Is",d.guardian_is)}${row("Main Subject / Course",d.course)}</div></section>
      <section><h2>5. NOTE &amp; SIGNATURES</h2><div class="admission-print-note">${esc(d.notes || "—")}</div>
      <div class="admission-print-signatures"><div><b>GUARDIAN SIGNATURE</b>${guardian}</div><div><b>STUDENT SIGNATURE</b>${student}</div></div></section>
      <div class="admission-print-footer">Student ID: ${esc(d.student_id||"Pending")} · Roll: ${esc(d.roll_number||"Pending")} · Registration: ${esc(d.registration_number||d.application_ref)}</div>
    </div>`;
  }

  // ---------- PRINT / PDF ----------

  function printAdmissionDocument() {
    if (!lastAdmission) { toast("Please submit the admission application first."); return; }
    const printWindow = window.open("", "_blank");
    if (!printWindow) { toast("Please allow pop-ups in your browser."); return; }
    const html = admissionPreviewHTML(lastAdmission);
    const watermarkUrl = new URL("assets/tota-art-school-logo.png", window.location.href).href;
    printWindow.document.open();
    printWindow.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Tota Art School Admission Application</title><style>
      @page{size:A4 portrait;margin:8mm}*{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff;font:8pt Arial,sans-serif;color:#17294c}
      .pdf-preview-sheet{width:194mm;min-height:281mm;overflow:hidden}.admission-print-head{display:grid;grid-template-columns:27mm 1fr 25mm;gap:3mm;align-items:center;border-bottom:2px solid #142b58;padding-bottom:2mm;text-align:center}
      .admission-print-head>img:first-child{width:26mm;height:25mm;object-fit:contain}.admission-print-head h1{font-size:13pt;margin:0 0 1mm}.admission-print-head p{font-size:6.5pt;margin:1mm 0}.admission-print-head b{font-size:7pt}.admission-print-photo{width:24mm;height:27mm;object-fit:cover;border:1px solid #142b58}
      .admission-print-title{display:grid;grid-template-columns:1.2fr .8fr 1fr;background:#edf1f7;border:1px solid #8793a7;margin:2mm 0;text-align:center}.admission-print-title b{padding:2mm 1mm;border-right:1px solid #8793a7;font-size:7pt}.admission-print-sheet section{border:1px solid #9ba8bb;margin-top:2mm;break-inside:avoid}.admission-print-sheet h2{background:#142b58;color:white;margin:0;padding:1.5mm 2mm;font-size:7pt}.admission-print-grid{display:grid;grid-template-columns:1fr}.admission-print-grid.two{grid-template-columns:1fr 1fr}.admission-print-grid.three{grid-template-columns:1fr 1fr 1fr}.admission-print-cell{padding:1.5mm 2mm;border-right:1px solid #d1d7e1;border-bottom:1px solid #d1d7e1;min-height:10mm;display:flex;flex-direction:column;gap:1mm;overflow-wrap:anywhere}.admission-print-cell b{font-size:6.5pt;color:#34425a}.admission-print-cell span{font-size:8pt;color:#111}.admission-print-note{padding:2mm;min-height:10mm;white-space:pre-wrap}.admission-print-signatures{display:grid;grid-template-columns:1fr 1fr}.admission-print-signatures>div{height:22mm;border-top:1px solid #ccd2dd;padding:2mm;display:flex;flex-direction:column;gap:2mm}.admission-print-sign{max-width:40mm;max-height:12mm;object-fit:contain}.admission-print-footer{margin-top:3mm;padding-top:2mm;border-top:1px solid #ccd2dd;text-align:center;font-weight:bold}
    </style></head><body>${html}<script>window.onload=()=>setTimeout(()=>window.print(),400);<\/script></body></html>`);
    printWindow.document.close();
  }

  $("#downloadAdmission")?.addEventListener("click", async () => {
    if (!lastAdmission) { toast("Please submit the admission application first."); return; }
    const sheet = $("#admissionPreview .pdf-preview-sheet");
    if (!sheet || !window.html2canvas || !window.jspdf?.jsPDF) {
      toast("PDF download library is unavailable. Use Print and choose Save as PDF.");
      return;
    }
    const button = $("#downloadAdmission");
    button.disabled = true;
    try {
      const canvas = await window.html2canvas(sheet, {scale: 2, useCORS: true, backgroundColor: "#ffffff"});
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({orientation: "portrait", unit: "mm", format: "a4"});
      pdf.addImage(canvas.toDataURL("image/jpeg", 0.96), "JPEG", 0, 0, 210, 297);
      pdf.save(`Tota-Art-School-${lastAdmission.application_ref}.pdf`);
      toast("Admission PDF downloaded.");
    } catch (error) {
      console.error("PDF download error:", error);
      toast("PDF download failed. Please use Print and choose Save as PDF.");
    } finally { button.disabled = false; }
  });

  $("#printAdmission")?.addEventListener(
    "click",
    printAdmissionDocument
  );

  // ==========================================
  // ADMISSION FORM SUBMISSION
  // ==========================================

  const admissionForm = $("#admissionForm");
  admissionForm?.querySelector('[name="student_photo"]')?.addEventListener("change", event => {
    const file = event.target.files?.[0];
    const preview = admissionForm.querySelector(".admission-photo-preview");
    const placeholder = admissionForm.querySelector(".photo-placeholder");
    if (!file || !preview) return;
    if (!file.type.startsWith("image/")) { event.target.value = ""; toast("Please choose an image file."); return; }
    preview.src = URL.createObjectURL(file);
    preview.hidden = false;
    if (placeholder) placeholder.hidden = true;
  });

  admissionForm?.addEventListener("submit", async event => {
    event.preventDefault();

    const button = admissionForm.querySelector('[type="submit"]');
    if (button) button.disabled = true;

    setMessage(
      "#admissionMsg",
      "Please wait. Your application is being submitted..."
    );

    try {
      const demoOnly = !db;
      const d = formData(admissionForm);

      const studentPhoto = admissionForm
        .querySelector('[name="student_photo"]')
        ?.files?.[0];

      const guardianSignature = admissionForm
        .querySelector('[name="guardian_signature"]')
        ?.files?.[0];

      const studentSignature = admissionForm
        .querySelector('[name="student_signature"]')
        ?.files?.[0];

      validateJpg(studentPhoto, true);
      validateJpg(guardianSignature);
      validateJpg(studentSignature);

      if (
        d.aadhaar_number &&
        !/^\d{12}$/.test(d.aadhaar_number)
      ) {
        throw new Error(
          "Enter a valid 12-digit Aadhaar number or leave it blank."
        );
      }

      const applicationRef = makeReference();
      const applicationNo = document.querySelector("#admissionApplicationNo");
      if (applicationNo) applicationNo.textContent = applicationRef;

      setMessage(
        "#admissionMsg",
        demoOnly ? "Saving application in this browser demo..." : "Uploading photographs and signatures..."
      );

      const photoPath = demoOnly ? null : await uploadAdmissionFile(studentPhoto, applicationRef, "student-photo.jpg");
      const guardianSignaturePath = demoOnly ? null : await uploadAdmissionFile(guardianSignature, applicationRef, "guardian-signature.jpg");
      const studentSignaturePath = demoOnly ? null : await uploadAdmissionFile(studentSignature, applicationRef, "student-signature.jpg");

      setMessage(
        "#admissionMsg",
        "Saving application information..."
      );

      const payload = {
        application_ref: applicationRef,
        student_name: d.student_name,
        dob: d.dob || null,
        gender: d.gender || null,
        blood_group: d.blood_group || null,
        category: d.category || null,
        religion: d.religion || null,
        nationality: d.nationality || null,
        aadhaar_number: d.aadhaar_number || null,
        phone: d.phone,
        whatsapp_number: d.whatsapp_number || null,
        email: d.email || d.guardian_email || null,
        address: d.address || null,
        session: d.session || null,
        desired_class: d.desired_class || null,
        last_class: d.last_class || null,
        last_school_name: d.last_school_name || null,
        father_name: d.father_name || null,
        mother_name: d.mother_name || null,
        guardian_name: d.guardian_name,
        guardian_is: d.guardian_is || null,
        relation: d.relation || null,
        annual_income: d.annual_income || null,
        course: d.course || null,
        photo_path: photoPath,
        signature_path: guardianSignaturePath,
        guardian_signature_path: guardianSignaturePath,
        student_signature_path: studentSignaturePath,
        status: "new",
        created_at: new Date().toISOString()
      };

      if (demoOnly) {
        const demoRows = (() => { try { return JSON.parse(localStorage.getItem("tota_admission_demo_v1") || "[]"); } catch { return []; } })();
        demoRows.unshift(payload);
        localStorage.setItem("tota_admission_demo_v1", JSON.stringify(demoRows));
      } else {
        // Public RLS permits INSERT. Do not request SELECT here.
        const { error } = await db.from("admission_enquiries").insert(payload);
        if (error) throw error;
      }

      const studentPhotoData = await fileToDataURL(studentPhoto);
      const localLedger = (() => { try { return JSON.parse(localStorage.getItem("tota_students_local_v1") || "[]"); } catch { return []; } })();
      const sequence = String(localLedger.length + 1).padStart(5, "0");
      const generatedStudent = {
        student_id: `TAS-STU-${new Date().getFullYear()}-${sequence}`,
        roll_number: `TAS-R-${new Date().getFullYear()}-${sequence}`,
        registration_number: applicationRef,
        application_ref: applicationRef,
        student_name: d.student_name,
        dob: d.dob || "",
        gender: d.gender || "",
        blood_group: d.blood_group || "",
        category: d.category || "",
        religion: d.religion || "",
        nationality: "Indian",
        aadhaar_number: d.aadhaar_number || "",
        phone: d.phone || "",
        whatsapp_number: d.whatsapp_number || "",
        email: d.email || d.guardian_email || "",
        address: d.address || "",
        session: d.session || "",
        desired_class: d.desired_class || "",
        last_class: d.last_class || "",
        last_school_name: d.last_school_name || "",
        father_name: d.father_name || "",
        mother_name: d.mother_name || "",
        guardian_name: d.guardian_name || "",
        guardian_is: d.guardian_is || "",
        relation: d.relation || "",
        annual_income: d.annual_income || "",
        guardian_email: d.guardian_email || "",
        course: d.course || "",
        course_part: d.course_part || "",
        photoData: studentPhotoData,
        created_at: new Date().toISOString()
      };
      lastAdmission = {
        ...d,
        application_ref: applicationRef,
        student_id: generatedStudent.student_id,
        roll_number: generatedStudent.roll_number,
        registration_number: generatedStudent.registration_number,
        created_at: new Date().toLocaleDateString("en-IN"),
        studentPhotoData,
        guardianSignatureData: await fileToDataURL(guardianSignature),
        studentSignatureData: await fileToDataURL(studentSignature)
      };
      // Local demo hand-off for the Student Ledger / Document Generator.
      window.dispatchEvent(new CustomEvent("tas:admission-saved", { detail: { ...generatedStudent } }));

      const preview = $("#admissionPreview");

      if (!preview) {
        throw new Error(
          "Application was saved, but the preview area is missing in index.html."
        );
      }

      preview.innerHTML = admissionPreviewHTML(lastAdmission);

      admissionForm.classList.add("hidden");
      $("#admissionSuccess")?.classList.remove("hidden");

      setMessage(
        "#admissionMsg",
        demoOnly ? "Application saved in this browser demo. Connect Supabase for central school records." : "Application submitted successfully."
      );

      toast("Admission application saved successfully.");

      $("#admissionSuccess")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

    } catch (error) {
      console.error("Admission error:", error);

      setMessage(
        "#admissionMsg",
        error.message ||
          "Application could not be submitted. Please try again."
      );

      toast("Admission submission failed.");

    } finally {
      if (button) button.disabled = false;
    }
  });

  // ==========================================
  // INSTITUTE APPLICATION & PAYMENT FORMS
  // ==========================================

  wire(
    "#instituteForm",
    "institute_applications",
    "#instituteMsg",
    d => ({
      ...d,
      application_ref: makeReference(),
      status: "pending",
      payment_status: "unverified"
    })
  );

  wire(
    "#paymentForm",
    "payment_submissions",
    "#paymentMsg",
    d => ({
      ...d,
      reference: makeReference(),
      status: "pending"
    })
  );

  // ==========================================
  // STAFF LOGIN
  // ==========================================

  $("#loginForm")?.addEventListener("submit", async event => {
    event.preventDefault();
    // Demo role/student/parent login is handled by enhancements.js in this package.
    if (event.currentTarget.elements.login_type) return;

    if (!db) {
      setMessage(
        "#loginMsg",
        "Demo mode: configure Supabase to enable secure staff login."
      );
      return;
    }

    const d = formData(event.currentTarget);
    const { data, error } = await db.auth.signInWithPassword({
      email: d.email,
      password: d.password
    });

    if (error) {
      setMessage(
        "#loginMsg",
        "Login failed. Check your credentials."
      );
      return;
    }

    currentUser = data.user;

    setMessage("#loginMsg", "Signed in successfully.");
    $("#adminArea")?.classList.remove("hidden");

    loadAdmin();
  });

  // ==========================================
  // ADMIN DASHBOARD
  // ==========================================

  async function loadAdmin() {
    if (!db || !currentUser) return;

    const box = $("#adminResults");
    if (!box) return;

    box.textContent = "Loading…";

    const tables = [
      "institute_applications",
      "payment_submissions",
      "admission_enquiries"
    ];

    let html = "";

    for (const table of tables) {
      const { data, error } = await db
        .from(table)
        .select("*")
        .order("created_at", { ascending: false })
        .limit(30);

      html += `<h4>${escapeHtml(table.replaceAll("_", " "))}</h4>`;

      if (error) {
        html += `<p>Could not load: ${escapeHtml(error.message)}</p>`;
        continue;
      }

      html += "<div class='admin-list'>";

      html += (data || [])
        .map(row => `
          <pre>${escapeHtml(JSON.stringify(row, null, 2))}</pre>
        `)
        .join("");

      html += "</div>";
    }

    box.innerHTML = html || "No submissions yet.";
  }

  $("#refreshAdmin")?.addEventListener("click", loadAdmin);

  // ==========================================
  // APP DOWNLOAD PLACEHOLDER
  // ==========================================

  $("#appDownload")?.addEventListener("click", event => {
    event.preventDefault();

    toast(
      "The Android app download link will be added when the APK is ready."
    );
  });

  // ==========================================
  // SERVICE WORKER
  // ==========================================

  if (
    "serviceWorker" in navigator &&
    location.protocol.startsWith("http")
  ) {
    navigator.serviceWorker
      .register("sw.js")
      .catch(error => {
        console.warn("Service worker registration failed:", error);
      });
  }

  // ==========================================
  // PUBLIC CONTENT PUBLISHED FROM ADMIN CONTROL CENTER
  // ==========================================
  async function loadAdminPublishedContent() {
    if (!db) return;
    const safe = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
    try {
      const [{ data: content, error: contentError }, { data: media, error: mediaError }] = await Promise.all([
        db.from("site_content").select("category,title,body,image_url,sort_order").eq("published", true).order("sort_order"),
        db.from("site_media").select("caption,media_type,media_url,sort_order").eq("published", true).order("sort_order")
      ]);
      if (!contentError && Array.isArray(content)) {
        const events = content.filter(x => ["activities","workshop","exhibition","competition","notices"].includes(x.category));
        const academics = content.filter(x => ["courses","admission_process"].includes(x.category));
        const academicGrid = document.getElementById("publicAcademicsGrid");
        if (academicGrid && academics.length) academicGrid.innerHTML = academics.map(x => `<article class="tile">${x.image_url ? `<img src="${safe(x.image_url)}" alt="" loading="lazy">` : ""}<h3>${safe(x.title)}</h3><p>${safe(x.body)}</p></article>`).join("");
        const grid = document.getElementById("publicEventsGrid");
        if (grid && events.length) grid.innerHTML = events.map(x => `<article class="tile">${x.image_url ? `<img src="${safe(x.image_url)}" alt="" loading="lazy">` : ""}<h3>${safe(x.title)}</h3><p>${safe(x.body)}</p><small>${safe(x.category)}</small></article>`).join("");
        const docs = content.filter(x => x.category === "documents");
        const docGrid = document.getElementById("publicDocumentsGrid");
        if (docGrid && docs.length) docGrid.innerHTML = docs.map(x => `<article class="tile"><h3>${safe(x.title)}</h3><p>${safe(x.body)}</p>${x.image_url ? `<a href="${safe(x.image_url)}" target="_blank" rel="noopener">View document</a>` : ""}</article>`).join("");
      }
      if (!mediaError && Array.isArray(media)) {
        const gallery = document.getElementById("publicGalleryGrid");
        if (gallery && media.length) gallery.innerHTML = media.map(x => `<figure class="gallery-card">${x.media_type === "video" ? `<a href="${safe(x.media_url)}" target="_blank" rel="noopener">▶ Watch video</a>` : `<img src="${safe(x.media_url)}" alt="${safe(x.caption)}" loading="lazy">`}<figcaption>${safe(x.caption)}</figcaption></figure>`).join("");
      }
      const { data: team, error: teamError } = await db.from("management_profiles_public").select("designation,full_name,photo_url,personal_details");
      if (!teamError && Array.isArray(team) && team.length) {
        const grid = document.querySelector(".management-grid");
        if (grid) grid.innerHTML = team.map(x => `<article class="member-card">${x.photo_url ? `<img src="${safe(x.photo_url)}" alt="${safe(x.full_name)}">` : ""}<b>${safe(x.full_name)}</b><small>${safe(x.designation)}</small>${x.personal_details ? `<p>${safe(x.personal_details)}</p>` : ""}</article>`).join("");
      }
    } catch (error) { console.warn("Published homepage content could not be loaded:", error); }
  }
  loadAdminPublishedContent();

  // ==========================================
  // CONNECTION STATUS
  // ==========================================

  if (!db) {
    document.querySelectorAll(".form-message").forEach(element => {
      if (!element.textContent) {
        element.textContent = "";
      }
    });
  }

})();
