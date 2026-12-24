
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
    const logoURL = new URL(
      "assets/tota-art-school-logo.png",
      window.location.href
    ).href;

    const image = (title, src, className = "") => {
      if (!src) return "";

      return `
        <div class="doc-upload ${className}">
          <div>${escapeHtml(title)}</div>
          <img src="${src}" alt="${escapeHtml(title)}">
        </div>
      `;
    };

    const field = (label, value) => `
      <div class="doc-field">
        <span>${escapeHtml(label)}</span>
        <strong>${escapeHtml(value || "—")}</strong>
      </div>
    `;

    return `
      <article class="tas-document">

        <div class="doc-header">

          <div class="doc-logo">
            <img src="${logoURL}" alt="Tota Art School Logo">
          </div>

          <div class="doc-school">
            <h1>TOTA ART SCHOOL & CULTURAL ACADEMY</h1>
            <p class="doc-estd">ESTD: 2008</p>
            <p class="doc-tagline">Education That Lights Up Rural Bengal</p>
            <p class="doc-address">
              Jibantala Bazar, Ghatakpukur Road, Canning-II,
              South 24 Parganas, West Bengal - 743502
            </p>
            <p class="doc-contact">
              Contact: 7001959346 | 9609451341<br>
              9064540748 | 7384461752
            </p>
            <p class="doc-email">totaartschool2008@gmail.com</p>
          </div>

          <div class="doc-student-photo">
            ${
              d.studentPhotoData
                ? `<img src="${d.studentPhotoData}" alt="Student Photograph">`
                : `<span>STUDENT PHOTO</span>`
            }
          </div>

        </div>

        <div class="doc-affiliation">
          Accredited Creative Institute of Suro Bharati Sangeet Kala Kendra (SBSKK)
        </div>

        <div class="doc-recognition">
          Recognized by the Ministry of MSME, Government of India & Society Registration, Government of India.
          Institutional claims are subject to the relevant issued certificates and official documentation.
        </div>

        <div class="doc-title">
          <h2>ADMISSION APPLICATION FORM</h2>
          <span>SESSION: ${escapeHtml(d.session || "2026-2027")}</span>
        </div>

        <div class="doc-reference">
          <span>APPLICATION NO.: ${escapeHtml(d.application_ref)}</span>
          <span>DATE: ${escapeHtml(d.created_at)}</span>
        </div>

        <div class="doc-section blue">1. BASIC INFORMATION</div>
        <div class="doc-grid">
          ${field("Student Full Name", d.student_name)}
          ${field("Date of Birth", d.dob)}
          ${field("Gender", d.gender)}
          ${field("Blood Group", d.blood_group)}
          ${field("Category", d.category)}
          ${field("Religion", d.religion)}
          ${field("Nationality", d.nationality)}
          ${field("Student Mobile", d.phone)}
          ${field("WhatsApp Number", d.whatsapp_number)}
          ${field("Email Address", d.email)}
          ${field("Aadhaar Number", d.aadhaar_number)}
        </div>

        <div class="doc-section green">2. EDUCATIONAL INFORMATION</div>
        <div class="doc-grid">
          ${field("Admission Session", d.session)}
          ${field("Present Class / Level", d.desired_class)}
          ${field("Last Class Passed", d.last_class)}
          ${field("Last School / Institution", d.last_school_name)}
        </div>

        <div class="doc-section teal">3. ADDRESS INFORMATION</div>
        <div class="doc-address-box">${escapeHtml(d.address || "—")}</div>

        <div class="doc-section rose">4. PARENT & GUARDIAN INFORMATION</div>
        <div class="doc-grid">
          ${field("Father's Name", d.father_name)}
          ${field("Mother's Name", d.mother_name)}
          ${field("Guardian Name", d.guardian_name)}
          ${field("Guardian Is", d.guardian_is)}
          ${field("Relationship", d.relation)}
          ${field("Annual Income", d.annual_income)}
        </div>

        <div class="doc-section purple">5. COURSE INFORMATION</div>
        <div class="doc-grid">
          ${field("Selected Course", d.course)}
        </div>

        <div class="doc-section teal">6. PHOTOGRAPH & SIGNATURES</div>
        <div class="doc-signature-row">
          ${image("Guardian Signature", d.guardianSignatureData)}
          ${image("Student Signature", d.studentSignatureData)}
        </div>

        <div class="doc-declaration">
          <strong>DECLARATION</strong>
          <p>
            I hereby declare that all information furnished in this application
            is true and correct to the best of my knowledge. I agree to follow
            the rules and regulations of the institution.
          </p>
          <div class="doc-fees">
            Admission Fee: ₹650 &nbsp; | &nbsp;
            Monthly Fee: ₹120 &nbsp; | &nbsp;
            Form Submission Fee: ₹20
          </div>
          <p>
            Application submission does not itself confirm admission.
            Final admission is subject to verification and confirmation by the school.
          </p>
        </div>

        <div class="doc-signature-row doc-bottom-signatures">
          <div class="doc-sign-line">Parent / Guardian Signature</div>
          <div class="doc-sign-line">Student Signature</div>
        </div>

        <div class="doc-office">
          <strong>FOR OFFICE USE ONLY</strong>
          <div class="doc-grid">
            ${field("Application Status", "________________")}
            ${field("Receipt Number", "________________")}
            ${field("Admission Date", "________________")}
            ${field("Verified By", "________________")}
          </div>
          <div class="doc-authority">Authorized Signature & School Seal</div>
        </div>

        <footer class="doc-footer">
          Tota Art School & Cultural Academy | Established 2008 |
          Jibantala Bazar, South 24 Parganas, West Bengal - 743502
        </footer>

      </article>
    `;
  }

  // ---------- PRINT / PDF ----------

  function printAdmissionDocument() {
    if (!lastAdmission) {
      toast("Please submit the admission application first.");
      return;
    }

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      toast("Please allow pop-ups in your browser.");
      return;
    }

    const content = admissionPreviewHTML(lastAdmission);

    printWindow.document.open();

    printWindow.document.write(`
      <!doctype html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>Tota Art School Admission Application</title>

        <style>
          @page {
            size: A4;
            margin: 8mm;
          }

          * { box-sizing: border-box; }

          body {
            margin: 0;
            font-family: Arial, sans-serif;
            color: #17233f;
            background: #fff;
          }

          .tas-document {
            width: 100%;
            font-size: 9px;
            line-height: 1.3;
          }

          .doc-header {
            display: grid;
            grid-template-columns: 85px 1fr 88px;
            gap: 9px;
            align-items: center;
            border: 2px solid #173d80;
            padding: 8px;
          }

          .doc-logo img {
            width: 80px;
            height: 80px;
            object-fit: contain;
          }

          .doc-school { text-align: center; }

          .doc-school h1 {
            font-size: 17px;
            color: #123c79;
            margin: 0 0 3px;
          }

          .doc-school p { margin: 2px 0; }

          .doc-estd { color: #b47a00; font-weight: bold; }
          .doc-tagline { color: #16815b; font-weight: bold; }
          .doc-address { color: #087e91; }
          .doc-contact { color: #173d80; font-weight: bold; }
          .doc-email { color: #6740a1; }

          .doc-student-photo {
            width: 82px;
            height: 100px;
            border: 1px solid #777;
            display: flex;
            align-items: center;
            justify-content: center;
            text-align: center;
            overflow: hidden;
            font-size: 8px;
          }

          .doc-student-photo img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }

          .doc-affiliation,
          .doc-recognition {
            padding: 5px;
            margin-top: 4px;
            text-align: center;
            font-weight: bold;
          }

          .doc-affiliation {
            background: #eaf4ff;
            color: #17568b;
          }

          .doc-recognition {
            background: #fff5df;
            color: #946000;
            font-size: 8px;
          }

          .doc-title {
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: #172b5b;
            color: white;
            padding: 6px 9px;
            margin-top: 7px;
          }

          .doc-title h2 {
            margin: 0;
            font-size: 13px;
          }

          .doc-reference {
            display: flex;
            justify-content: space-between;
            padding: 5px;
            font-weight: bold;
            color: #087e91;
            border: 1px solid #ccd5e5;
          }

          .doc-section {
            padding: 5px 7px;
            color: #fff;
            font-weight: bold;
            margin-top: 6px;
          }

          .blue { background: #2455a4; }
          .green { background: #16815b; }
          .teal { background: #087e91; }
          .rose { background: #a34c70; }
          .purple { background: #6740a1; }

          .doc-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            border-left: 1px solid #cbd3e0;
            border-top: 1px solid #cbd3e0;
          }

          .doc-field {
            display: flex;
            gap: 5px;
            padding: 4px 5px;
            min-height: 23px;
            border-right: 1px solid #cbd3e0;
            border-bottom: 1px solid #cbd3e0;
            overflow-wrap: anywhere;
          }

          .doc-field span {
            width: 42%;
            color: #334b75;
            font-weight: bold;
          }

          .doc-field strong {
            flex: 1;
            font-weight: normal;
          }

          .doc-address-box {
            border: 1px solid #cbd3e0;
            padding: 6px;
            min-height: 28px;
          }

          .doc-signature-row {
            display: flex;
            gap: 15px;
            justify-content: space-around;
            align-items: flex-end;
            padding: 6px;
          }

          .doc-upload {
            min-width: 110px;
            text-align: center;
            font-weight: bold;
          }

          .doc-upload img {
            display: block;
            max-width: 130px;
            max-height: 48px;
            object-fit: contain;
            margin: 4px auto 0;
          }

          .doc-declaration {
            margin-top: 6px;
            padding: 7px;
            border: 1px solid #d8c58c;
            background: #fffaf0;
          }

          .doc-declaration p { margin: 4px 0; }

          .doc-fees {
            font-weight: bold;
            color: #173d80;
          }

          .doc-sign-line {
            width: 42%;
            border-top: 1px solid #333;
            padding-top: 4px;
            text-align: center;
            margin-top: 20px;
          }

          .doc-office {
            margin-top: 6px;
            padding: 6px;
            border: 1px solid #777;
          }

          .doc-authority {
            text-align: right;
            margin-top: 12px;
            padding-top: 4px;
          }

          .doc-footer {
            text-align: center;
            border-top: 1px solid #aaa;
            padding-top: 5px;
            margin-top: 7px;
            font-size: 8px;
          }

          @media print {
            .tas-document { break-inside: avoid; }
          }
        </style>
      </head>

      <body>
        ${content}

        <script>
          window.onload = function () {
            setTimeout(function () {
              window.print();
            }, 700);
          };
        <\/script>
      </body>
      </html>
    `);

    printWindow.document.close();
  }

  $("#downloadAdmission")?.addEventListener(
    "click",
    printAdmissionDocument
  );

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
      if (!db) {
        throw new Error(
          "Database connection is unavailable. Please try again later."
        );
      }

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
        "Uploading photographs and signatures..."
      );

      const photoPath = await uploadAdmissionFile(
        studentPhoto,
        applicationRef,
        "student-photo.jpg"
      );

      const guardianSignaturePath = await uploadAdmissionFile(
        guardianSignature,
        applicationRef,
        "guardian-signature.jpg"
      );

      const studentSignaturePath = await uploadAdmissionFile(
        studentSignature,
        applicationRef,
        "student-signature.jpg"
      );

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
        email: d.email || null,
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

      // Public RLS permits INSERT. Do not request SELECT here.
      const { error } = await db
        .from("admission_enquiries")
        .insert(payload);

      if (error) throw error;

      lastAdmission = {
        ...d,
        application_ref: applicationRef,
        created_at: new Date().toLocaleDateString("en-IN"),
        studentPhotoData: await fileToDataURL(studentPhoto),
        guardianSignatureData: await fileToDataURL(guardianSignature),
        studentSignatureData: await fileToDataURL(studentSignature)
      };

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
        "Application submitted successfully."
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
