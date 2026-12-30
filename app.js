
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
    const positions = {
      student_name:[15.0,18.1,19.5,2.5], dob:[47.4,18.1,18.6,2.5], gender:[78.0,18.1,18.8,2.5],
      blood_group:[15.0,22.8,19.5,2.5], category:[47.4,22.8,18.6,2.5], religion:[78.0,22.8,18.8,2.5],
      whatsapp_number:[15.0,27.6,19.5,2.5], nationality:[47.4,27.6,18.6,2.5], phone:[78.0,27.6,18.8,2.5],
      aadhaar_number:[15.0,32.3,19.5,2.5], email:[47.4,32.3,18.6,2.5], session:[16.2,32.3,18,2.5],
      desired_class:[58.2,32.3,38.6,2.5], last_class:[16.2,35.0,18,2.5], last_school_name:[47.5,35.0,48,2.5],
      address:[16.2,40.0,82,5], father_name:[15,47.4,31.4,2.5], mother_name:[60,47.4,35,2.5],
      guardian_name:[15,50.3,31.4,2.5], relation:[60,50.3,35,2.5], annual_income:[15,53.2,31.4,2.5],
      guardian_is:[60,53.2,35,2.5], guardian_email:[15,56.1,31.4,2.5], course:[60,56.1,23,2.5], course_part:[83.3,56.1,13.3,2.5]
    };
    const fields = Object.entries(positions).map(([key,p]) => {
      const value = d[key] || '';
      if (!value) return '';
      const [l,t,w,h] = p;
      return `<div class="pdf-printed-value ${key==='address'?'multiline':''}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%">${esc(value)}</div>`;
    }).join('');
    const photo = d.studentPhotoData ? `<img class="pdf-preview-photo" src="${d.studentPhotoData}" alt="Student photo">` : '';
    const gs = d.guardianSignatureData ? `<img class="pdf-preview-signature guardian" src="${d.guardianSignatureData}" alt="Guardian signature">` : '';
    const ss = d.studentSignatureData ? `<img class="pdf-preview-signature student" src="${d.studentSignatureData}" alt="Student signature">` : '';
    const admissionArtwork = new URL("assets/admission-form-template.png", window.location.href).href;
    return `<div class="pdf-preview-sheet"><img class="pdf-form-background" src="${admissionArtwork}" alt="Original admission form design">${fields}<div class="pdf-printed-value pdf-app-ref" style="left:72.5%;top:13.85%;width:22%;height:2.4%">${esc(d.application_ref)}</div><div class="pdf-printed-value" style="left:3%;top:91%;width:94%;height:2.2%;font-weight:bold">Student ID: ${esc(d.student_id||"Pending")} · Roll: ${esc(d.roll_number||"Pending")} · Registration: ${esc(d.registration_number||d.application_ref)}</div>${photo}${gs}${ss}</div>`;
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
      @page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0;padding:0;width:210mm;height:297mm;background:#fff}
      .pdf-preview-sheet{position:relative;width:210mm;height:297mm;overflow:hidden}.pdf-preview-sheet:after{content:"";position:absolute;z-index:1;inset:18%;background:url("${watermarkUrl}") center/contain no-repeat;opacity:.055;pointer-events:none}.pdf-form-background{position:absolute;inset:0;width:100%;height:100%;object-fit:fill}
      .pdf-printed-value{position:absolute;display:flex;align-items:center;overflow:hidden;padding:0 1mm;font:9pt Arial,sans-serif;color:#111;white-space:nowrap}
      .pdf-printed-value.multiline{white-space:pre-wrap;align-items:flex-start;font-size:8pt}.pdf-app-ref{font-size:8pt;font-weight:bold}
      .pdf-preview-photo{position:absolute;left:83%;top:2.9%;width:13%;height:10.3%;object-fit:cover}
      .pdf-preview-signature{position:absolute;top:63.8%;width:43%;height:6%;object-fit:contain}.pdf-preview-signature.guardian{left:4%}.pdf-preview-signature.student{left:51%}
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
