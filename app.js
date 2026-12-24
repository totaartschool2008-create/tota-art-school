
(() => {
  "use strict";

  const cfg = window.TAS_CONFIG || {};
  const $ = selector => document.querySelector(selector);

  let db = null;
  let currentUser = null;
  let lastAdmission = null;

  const STORAGE_BUCKET = "admission-documents";

  const SCHOOL_CONTACTS = [
    "7001959346",
    "9609451341",
    "9064540748",
    "7384461752"
  ];

  const SCHOOL_ADDRESS =
    "Jibantala Bazar, Ghatakpukur Road, Canning-II, South 24 Parganas, West Bengal - 743502";

  const SCHOOL_EMAIL = "totaartschool2008@gmail.com";

  // --------------------------------------------------
  // BASIC UTILITIES
  // --------------------------------------------------

  const toast = message => {
    const element = $("#toast");
    if (!element) return;

    element.textContent = message;
    element.classList.add("show");

    setTimeout(() => {
      element.classList.remove("show");
    }, 3500);
  };

  const makeReference = () => {
    const random = Math.random().toString(36).slice(2, 9).toUpperCase();
    return "TAS-" + new Date().getFullYear() + "-" + random;
  };

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[character]));
  }

  function formData(form) {
    return Object.fromEntries(new FormData(form).entries());
  }

  function setMessage(selector, message) {
    const element = $(selector);
    if (element) element.textContent = message;
  }

  function fileToDataURL(file) {
    return new Promise((resolve, reject) => {
      if (!file) {
        resolve("");
        return;
      }

      const reader = new FileReader();

      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(
        new Error("Could not read the selected image.")
      );

      reader.readAsDataURL(file);
    });
  }

  // --------------------------------------------------
  // SUPABASE CONNECTION
  // --------------------------------------------------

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

  // --------------------------------------------------
  // NAVIGATION
  // --------------------------------------------------

  $("#menuToggle")?.addEventListener("click", () => {
    $("#navlinks")?.classList.toggle("open");
  });

  $("#navlinks")?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      $("#navlinks")?.classList.remove("open");
    });
  });

  // --------------------------------------------------
  // THEME
  // --------------------------------------------------

  $("#themeBtn")?.addEventListener("click", () => {
    document.body.classList.toggle("dark");
  });

  // --------------------------------------------------
  // COPY UPI
  // --------------------------------------------------

  document.querySelectorAll("[data-copy]").forEach(button => {
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        toast("UPI ID copied successfully.");
      } catch (error) {
        toast("Copy not available. Please copy manually.");
      }
    });
  });

  // --------------------------------------------------
  // COMMON DATABASE SAVE
  // --------------------------------------------------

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

    // Local demo storage for non-admission forms only.
    const key = "tas_demo_" + table;

    const rows = JSON.parse(
      localStorage.getItem(key) || "[]"
    );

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

  // --------------------------------------------------
  // JPG FILE VALIDATION
  // --------------------------------------------------

  function validateJpg(file, required = false) {
    if (!file) {
      if (required) {
        throw new Error("Student photograph is required.");
      }
      return;
    }

    const filename = file.name.toLowerCase();
    const validExtension =
      filename.endsWith(".jpg") ||
      filename.endsWith(".jpeg");

    const validMime =
      !file.type || file.type === "image/jpeg";

    if (!validExtension || !validMime) {
      throw new Error(
        "Only JPG or JPEG images are accepted."
      );
    }

    if (file.size > 2 * 1024 * 1024) {
      throw new Error(
        "Each image must be smaller than 2 MB."
      );
    }
  }

  // --------------------------------------------------
  // SUPABASE PRIVATE IMAGE UPLOAD
  // --------------------------------------------------

  async function uploadAdmissionFile(file, applicationRef, filename) {
    if (!file) return null;

    const safeReference = applicationRef.replace(/[^a-zA-Z0-9_-]/g, "");

    const path =
      "admissions/" + safeReference + "/" + filename;

    const { data, error } = await db.storage
      .from(STORAGE_BUCKET)
      .upload(path, file, {
        contentType: "image/jpeg",
        upsert: false
      });

    if (error) {
      throw new Error(
        "Image upload failed: " + error.message
      );
    }

    return data.path;
  }

  // --------------------------------------------------
  // ADMISSION FORM
  // --------------------------------------------------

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
          "Database connection is unavailable. Please try again later or contact the school."
        );
      }

      const d = formData(admissionForm);

      const studentPhoto =
        admissionForm.querySelector('[name="student_photo"]')?.files?.[0];

      const guardianSignature =
        admissionForm.querySelector('[name="guardian_signature"]')?.files?.[0];

      const studentSignature =
        admissionForm.querySelector('[name="student_signature"]')?.files?.[0];

      // Validate uploaded images.
      validateJpg(studentPhoto, true);
      validateJpg(guardianSignature);
      validateJpg(studentSignature);

      if (
        d.aadhaar_number &&
        !/^\d{12}$/.test(d.aadhaar_number)
      ) {
        throw new Error(
          "Please enter a valid 12-digit Aadhaar number or leave it blank."
        );
      }

      const applicationRef = makeReference();

      setMessage(
        "#admissionMsg",
        "Uploading photograph and signatures..."
      );

      // Upload images to the private Storage bucket.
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

      // Insert all admission fields into the database.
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
        guardian_signature_path: guardianSignaturePath,
        student_signature_path: studentSignaturePath,

        status: "new"
      };

      const { data: row, error } = await db
        .from("admission_enquiries")
        .insert(payload)
        .select()
        .single();

      if (error) throw error;

      // Keep details temporarily for printing.
      lastAdmission = {
        ...d,
        application_ref: row.application_ref || applicationRef,
        created_at: new Date().toLocaleDateString("en-IN"),

        studentPhotoData: await fileToDataURL(studentPhoto),
        guardianSignatureData: await fileToDataURL(guardianSignature),
        studentSignatureData: await fileToDataURL(studentSignature)
      };

      const reference = $("#admissionReference");
      const success = $("#admissionSuccess");

      if (reference) {
        reference.textContent = lastAdmission.application_ref;
      }

      if (success) {
        success.classList.remove("hidden");
        admissionForm.classList.add("hidden");
      }

      setMessage(
        "#admissionMsg",
        "Application submitted successfully."
      );

      toast("Admission application saved successfully.");

      success?.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });

    } catch (error) {
      console.error("Admission error:", error);

      setMessage(
        "#admissionMsg",
        error.message || "Application could not be submitted. Please try again."
      );

      toast("Admission submission failed.");
    } finally {
      if (button) button.disabled = false;
    }
  });

  // --------------------------------------------------
  // PRINT / SAVE ADMISSION PDF
  // --------------------------------------------------

  $("#downloadAdmission")?.addEventListener("click", () => {
    if (!lastAdmission) {
      toast("Please submit the admission application first.");
      return;
    }

    const d = lastAdmission;
    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      toast("Please allow pop-ups in your browser.");
      return;
    }

    const fields = [
      ["Application Reference", d.application_ref],
      ["Student Full Name", d.student_name],
      ["Date of Birth", d.dob],
      ["Gender", d.gender],
      ["Blood Group", d.blood_group],
      ["Category", d.category],
      ["Religion", d.religion],
      ["Nationality", d.nationality],
      ["Aadhaar Number", d.aadhaar_number],
      ["Student Mobile", d.phone],
      ["WhatsApp Number", d.whatsapp_number],
      ["Email Address", d.email],
      ["Residential Address", d.address],

      ["Admission Session", d.session],
      ["Present Class / Level", d.desired_class],
      ["Last Class Passed", d.last_class],
      ["Last School", d.last_school_name],

      ["Father's Name", d.father_name],
      ["Mother's Name", d.mother_name],
      ["Guardian Name", d.guardian_name],
      ["Guardian Is", d.guardian_is],
      ["Relationship", d.relation],
      ["Guardian Annual Income", d.annual_income],

      ["Selected Course", d.course],
      ["Application Date", d.created_at]
    ];

    const rows = fields.map(([label, value]) => `
      <tr>
        <th>${escapeHtml(label)}</th>
        <td>${escapeHtml(value || "Not provided")}</td>
      </tr>
    `).join("");

    const imageBlock = (title, imageData) => {
      if (!imageData) return "";

      return `
        <div class="uploaded-image">
          <strong>${escapeHtml(title)}</strong><br>
          <img src="${imageData}" alt="${escapeHtml(title)}">
        </div>
      `;
    };

    const contactNumbers = SCHOOL_CONTACTS
      .map((number, index) =>
        `<span>${index + 1}. ${escapeHtml(number)}</span>`
      )
      .join("");

    printWindow.document.open();

    printWindow.document.write(`
      <!doctype html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <title>Tota Art School - Admission Application</title>

        <style>
          * { box-sizing: border-box; }

          body {
            font-family: Arial, sans-serif;
            padding: 22px;
            color: #17233f;
            max-width: 850px;
            margin: auto;
            font-size: 13px;
          }

          .header {
            text-align: center;
            border: 2px solid #173d80;
            padding: 18px 12px;
            border-radius: 8px;
          }

          .school-name {
            color: #123c79;
            font-size: 24px;
            font-weight: 900;
            margin: 0;
          }

          .estd {
            color: #b47a00;
            font-weight: bold;
          }

          .tagline {
            color: #16815b;
            font-weight: bold;
          }

          .address {
            color: #087e91;
            font-weight: bold;
          }

          .contacts {
            background: #edf3ff;
            padding: 10px;
            border-radius: 6px;
            line-height: 2;
          }

          .contacts span {
            display: inline-block;
            margin: 0 7px;
            color: #173d80;
            font-weight: bold;
          }

          .email {
            color: #6740a1;
            font-weight: bold;
          }

          .affiliation {
            background: #eaf4ff;
            color: #17568b;
            padding: 9px;
            margin-top: 10px;
            font-weight: bold;
          }

          .recognition {
            background: #fff5df;
            color: #946000;
            padding: 9px;
            margin-top: 7px;
          }

          h2 {
            color: #17233f;
            margin: 18px 0 5px;
          }

          .ref {
            text-align: center;
            margin: 18px 0;
            color: #087e91;
            font-size: 15px;
            font-weight: bold;
          }

          table {
            width: 100%;
            border-collapse: collapse;
          }

          th, td {
            border: 1px solid #aaa;
            padding: 9px;
            text-align: left;
            overflow-wrap: anywhere;
          }

          th {
            width: 38%;
            background: #edf3ff;
            color: #173d80;
          }

          .photo-area {
            display: flex;
            gap: 20px;
            align-items: flex-start;
            flex-wrap: wrap;
            margin: 18px 0;
          }

          .uploaded-image {
            margin: 8px;
            text-align: center;
            min-width: 110px;
          }

          .uploaded-image img {
            display: block;
            max-width: 130px;
            max-height: 150px;
            object-fit: contain;
            margin: 7px auto;
            border: 1px solid #aaa;
            padding: 3px;
          }

          .note {
            margin-top: 20px;
            padding: 12px;
            background: #f5f7fb;
          }

          .signatures {
            margin-top: 55px;
            display: flex;
            justify-content: space-between;
            gap: 20px;
          }

          .signatures div {
            width: 45%;
            text-align: center;
            border-top: 1px solid #333;
            padding-top: 7px;
          }

          button {
            padding: 12px 22px;
            margin: 20px 0;
            background: #17233f;
            color: white;
            border: 0;
            border-radius: 5px;
          }

          @media print {
            button { display: none; }
            body { padding: 5px; }
            .header { break-inside: avoid; }
            tr { break-inside: avoid; }
          }
        </style>
      </head>

      <body>

        <div class="header">
          <h1 class="school-name">
            TOTA ART SCHOOL & CULTURAL ACADEMY
          </h1>

          <p class="estd">ESTD: 2008</p>

          <p class="tagline">
            Education That Lights Up Rural Bengal
          </p>

          <p class="address">
            ${escapeHtml(SCHOOL_ADDRESS)}
          </p>

          <div class="contacts">
            <strong>CONTACT DETAILS</strong><br>
            ${contactNumbers}
            <p class="email">
              Email: ${escapeHtml(SCHOOL_EMAIL)}
            </p>
          </div>

          <div class="affiliation">
            Affiliation partner: Suro Bharati Sangeet Kala Kendra (SBSKK)
          </div>

          <div class="recognition">
            Institutional registration and recognition details are
            subject to the relevant issued certificates and official documentation.
          </div>

          <h2>ADMISSION APPLICATION FORM</h2>
        </div>

        <div class="ref">
          Application Reference: ${escapeHtml(d.application_ref)}
        </div>

        <h3>Student Photograph & Signatures</h3>

        <div class="photo-area">
          ${imageBlock("Student Photograph", d.studentPhotoData)}
          ${imageBlock("Guardian Signature", d.guardianSignatureData)}
          ${imageBlock("Student Signature", d.studentSignatureData)}
        </div>

        <h3>Application Details</h3>

        <table>${rows}</table>

        <div class="note">
          <p>
            I declare that the information provided in this application
            is true and correct to the best of my knowledge.
          </p>
          <p><strong>Admission Fee:</strong> ₹650</p>
          <p><strong>Monthly Fee:</strong> ₹120</p>
          <p><strong>Form Submission Fee:</strong> ₹20</p>
          <p><strong>Last Date:</strong> 28 January 2027</p>
          <p>
            Submit the printed application to the school office
            along with the applicable form submission fee.
          </p>
          <p>
            Final admission is subject to confirmation by the school.
          </p>
        </div>

        <div class="signatures">
          <div>Parent / Guardian Signature</div>
          <div>School Authority</div>
        </div>

        <button onclick="window.print()">
          Print / Save as PDF
        </button>

      </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();

    setTimeout(() => {
      printWindow.print();
    }, 900);
  });

  // --------------------------------------------------
  // COMMON FORM HANDLER
  // --------------------------------------------------

  function wire(formSelector, table, messageSelector, mapper) {
    const form = $(formSelector);
    if (!form) return;

    form.addEventListener("submit", async event => {
      event.preventDefault();

      const button = form.querySelector('[type="submit"]');
      if (button) button.disabled = true;

      try {
        const values = formData(form);
        const payload = mapper(values);
        const row = await save(table, payload);

        setMessage(
          messageSelector,
          "Submitted successfully. Reference: " +
          (row.application_ref || row.reference || row.id || "Received")
        );

        form.reset();

        toast("Form submitted successfully.");

      } catch (error) {
        console.error("Form submission error:", error);

        setMessage(
          messageSelector,
          "Submission failed. Please check your details and try again."
        );

        toast("Submission could not be completed.");

      } finally {
        if (button) button.disabled = false;
      }
    });
  }

  // --------------------------------------------------
  // INSTITUTE APPLICATION
  // --------------------------------------------------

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

  // --------------------------------------------------
  // PAYMENT SUBMISSION
  // --------------------------------------------------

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

  // --------------------------------------------------
  // ADMIN LOGIN
  // --------------------------------------------------

  $("#loginForm")?.addEventListener("submit", async event => {
    event.preventDefault();

    const message = $("#loginMsg");
    const button = event.currentTarget.querySelector('[type="submit"]');

    if (!db) {
      if (message) {
        message.textContent =
          "Supabase is not connected. Please check config.js.";
      }
      return;
    }

    const d = formData(event.currentTarget);

    if (button) button.disabled = true;
    if (message) message.textContent = "Signing in...";

    try {
      const { data, error } = await db.auth.signInWithPassword({
        email: d.email,
        password: d.password
      });

      if (error) throw error;

      currentUser = data.user;

      if (message) message.textContent = "Signed in successfully.";

      $("#adminArea")?.classList.remove("hidden");

      await loadAdmin();

      $("#adminArea")?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

    } catch (error) {
      console.error("Login error:", error);

      if (message) {
        message.textContent =
          "Login failed. Please check your email and password.";
      }

    } finally {
      if (button) button.disabled = false;
    }
  });

  // --------------------------------------------------
  // ADMIN IMAGE URL
  // --------------------------------------------------

  async function getPrivateImageUrl(path) {
    if (!path || !db) return "";

    const { data, error } = await db.storage
      .from(STORAGE_BUCKET)
      .createSignedUrl(path, 3600);

    if (error) {
      console.error("Image URL error:", error);
      return "";
    }

    return data?.signedUrl || "";
  }

  // --------------------------------------------------
  // ADMIN DASHBOARD
  // --------------------------------------------------

  async function loadAdmin() {
    if (!db || !currentUser) return;

    const box = $("#adminResults");
    if (!box) return;

    box.textContent = "Loading submissions...";

    const tables = [
      "admission_enquiries",
      "institute_applications",
      "payment_submissions"
    ];

    let html = "";

    for (const table of tables) {
      const { data, error } = await db
        .from(table)
        .select("*")
        .order("created_at", { ascending: false })
        .limit(30);

      html +=
        `<h4>${escapeHtml(table.replaceAll("_", " "))}</h4>`;

      if (error) {
        html +=
          `<p>Could not load: ${escapeHtml(error.message)}</p>`;
        continue;
      }

      if (!data || data.length === 0) {
        html += "<p>No submissions yet.</p>";
        continue;
      }

      html += "<div class='admin-list'>";

      for (const record of data) {
        const safeRecord = { ...record };

        // Create private signed URLs for admission images.
        if (table === "admission_enquiries") {
          const photoUrl = await getPrivateImageUrl(record.photo_path);

          const guardianUrl = await getPrivateImageUrl(
            record.guardian_signature_path
          );

          const studentUrl = await getPrivateImageUrl(
            record.student_signature_path
          );

          html += `
            <article class="admin-record">
              <h4>
                ${escapeHtml(record.student_name || "Admission Application")}
              </h4>

              <p>
                <strong>Reference:</strong>
                ${escapeHtml(record.application_ref)}
              </p>

              <p>
                <strong>Guardian:</strong>
                ${escapeHtml(record.guardian_name)}
              </p>

              <p>
                <strong>Phone:</strong>
                ${escapeHtml(record.phone)}
              </p>

              <p>
                <strong>Course:</strong>
                ${escapeHtml(record.course)}
              </p>

              <p>
                <strong>Session:</strong>
                ${escapeHtml(record.session)}
              </p>

              <p>
                <strong>Status:</strong>
                ${escapeHtml(record.status)}
              </p>

              <div class="admin-images">
                ${
                  photoUrl
                    ? `<div><b>Student Photo</b><br><img src="${escapeHtml(photoUrl)}" alt="Student photo" style="max-width:120px;max-height:140px"></div>`
                    : ""
                }

                ${
                  guardianUrl
                    ? `<div><b>Guardian Signature</b><br><img src="${escapeHtml(guardianUrl)}" alt="Guardian signature" style="max-width:150px;max-height:90px"></div>`
                    : ""
                }

                ${
                  studentUrl
                    ? `<div><b>Student Signature</b><br><img src="${escapeHtml(studentUrl)}" alt="Student signature" style="max-width:150px;max-height:90px"></div>`
                    : ""
                }
              </div>

              <details>
                <summary>View Full Application Data</summary>
                <pre>${escapeHtml(JSON.stringify(safeRecord, null, 2))}</pre>
              </details>
            </article>
          `;

        } else {
          html += `
            <article class="admin-record">
              <pre>${escapeHtml(JSON.stringify(safeRecord, null, 2))}</pre>
            </article>
          `;
        }
      }

      html += "</div>";
    }

    box.innerHTML = html || "No submissions yet.";
  }

  $("#refreshAdmin")?.addEventListener("click", loadAdmin);

  // --------------------------------------------------
  // ADMIN SESSION RESTORE
  // --------------------------------------------------

  async function restoreAdminSession() {
    if (!db) return;

    try {
      const { data, error } = await db.auth.getSession();

      if (error) throw error;

      const session = data?.session;

      if (session?.user) {
        currentUser = session.user;

        $("#adminArea")?.classList.remove("hidden");

        setMessage("#loginMsg", "Signed in.");

        await loadAdmin();
      }

    } catch (error) {
      console.error("Session restore error:", error);
    }
  }

  restoreAdminSession();

  // --------------------------------------------------
  // APP DOWNLOAD
  // --------------------------------------------------

  $("#appDownload")?.addEventListener("click", event => {
    event.preventDefault();

    toast(
      "The Android app download link will be added when the APK is ready."
    );
  });

  // --------------------------------------------------
  // SERVICE WORKER
  // --------------------------------------------------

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

})();
