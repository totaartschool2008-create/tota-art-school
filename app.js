(() => {
  const cfg = window.TAS_CONFIG || {};
  const $ = s => document.querySelector(s);

  let db = null;
  let currentUser = null;
  let lastAdmission = null;

  // OFFICIAL SCHOOL CONTACT DETAILS
  const SCHOOL_CONTACTS = [
    "7001959346",
    "9609451341",
    "9064540748",
    "7384461752"
  ];

  const SCHOOL_ADDRESS =
    "Jibantala Bazar, Ghatakpukur Road, Canning-II, South 24 Parganas, West Bengal - 743502";

  const SCHOOL_EMAIL = "totaartschool2008@gmail.com";

  const toast = m => {
    const t = $("#toast");
    if (!t) return;
    t.textContent = m;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 3500);
  };

  const ref = () =>
    "TAS-" + new Date().getFullYear() + "-" +
    Math.random().toString(36).slice(2, 8).toUpperCase();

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

  $("#menuToggle")?.addEventListener("click", () => {
    $("#navlinks")?.classList.toggle("open");
  });

  $("#navlinks")?.querySelectorAll("a").forEach(a => {
    a.addEventListener("click", () => {
      $("#navlinks")?.classList.remove("open");
    });
  });

  $("#themeBtn")?.addEventListener("click", () => {
    document.body.classList.toggle("dark");
  });

  document.querySelectorAll("[data-copy]").forEach(b => {
    b.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(b.dataset.copy);
        toast("UPI ID copied");
      } catch (e) {
        toast("Copy not available; select the UPI ID manually.");
      }
    });
  });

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
      id: ref(),
      created_at: new Date().toISOString(),
      demo: true
    };

    rows.unshift(row);
    localStorage.setItem(key, JSON.stringify(rows));
    return row;
  }

  function formData(form) {
    return Object.fromEntries(new FormData(form).entries());
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));
  }

  // ADMISSION FORM
  const admissionForm = $("#admissionForm");

  admissionForm?.addEventListener("submit", async e => {
    e.preventDefault();

    const btn = admissionForm.querySelector('[type="submit"]');
    const msg = $("#admissionMsg");

    if (btn) btn.disabled = true;
    if (msg) msg.textContent = "Submitting your application...";

    try {
      const d = formData(admissionForm);
      const applicationRef = ref();

      const payload = {
        student_name: d.student_name,
        dob: d.dob || null,
        guardian_name: d.guardian_name,
        phone: d.phone,
        email: d.email || null,
        course: d.course || null,
        address: d.address || null,
        application_ref: applicationRef,
        status: "new"
      };

      const row = await save("admission_enquiries", payload);

      lastAdmission = {
        ...d,
        application_ref: row.application_ref || applicationRef,
        created_at: new Date().toLocaleDateString("en-IN")
      };

      const success = $("#admissionSuccess");
      const reference = $("#admissionReference");

      if (reference) {
        reference.textContent = lastAdmission.application_ref;
      }

      if (success) {
        success.classList.remove("hidden");
        admissionForm.classList.add("hidden");
      }

      if (msg) {
        msg.textContent = "Application submitted successfully.";
      }

      toast(
        db
          ? "Admission application saved successfully."
          : "Demo submission only. Database not connected."
      );

    } catch (err) {
      console.error(err);
      if (msg) {
        msg.textContent =
          "Application could not be saved. Please try again or contact the school.";
      }
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  // PRINT / SAVE ADMISSION FORM AS PDF
  $("#downloadAdmission")?.addEventListener("click", () => {
    if (!lastAdmission) {
      toast("Please submit the admission application first.");
      return;
    }

    const d = lastAdmission;
    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      toast("Allow pop-ups in your browser to print the form.");
      return;
    }

    const fields = [
      ["Application Reference", d.application_ref],
      ["Student Name", d.student_name],
      ["Date of Birth", d.dob],
      ["Guardian Name", d.guardian_name],
      ["Phone Number", d.phone],
      ["Email Address", d.email],
      ["Course", d.course],
      ["Full Address", d.address],
      ["Application Date", d.created_at]
    ];

    const rows = fields.map(([label, value]) => `
      <tr>
        <th>${escapeHtml(label)}</th>
        <td>${escapeHtml(value || "Not provided")}</td>
      </tr>
    `).join("");

    const contactNumbers = SCHOOL_CONTACTS
      .map((number, index) =>
        <span class="contact-number">${index + 1}. ${number}</span>
      ).join("");

    printWindow.document.open();

    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Tota Art School - Admission Application</title>

        <style>
          * { box-sizing: border-box; }

          body {
            font-family: Arial, sans-serif;
            padding: 24px;
            color: #17233f;
            max-width: 850px;
            margin: auto;
          }

          .header {
            text-align: center;
            border: 2px solid #17233f;
            padding: 18px 12px;
            border-radius: 9px;
          }

          .school-name {
            color: #123c79;
            font-size: 25px;
            font-weight: 800;
            margin: 0 0 7px;
          }

          .estd {
            color: #b47a00;
            font-weight: bold;
            margin: 7px;
          }

          .tagline {
            color: #16815b;
            font-weight: bold;
          }

          .address {
            color: #087e91;
            font-weight: bold;
            margin: 10px 0;
          }

          .contacts {
            background: #edf3ff;
            padding: 10px;
            border-radius: 6px;
            margin-top: 10px;
          }

          .contact-number {
            display: inline-block;
            margin: 4px 8px;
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
            border-radius: 5px;
            font-weight: bold;
          }

          .recognition {
            background: #fff5df;
            color: #9a6200;
            padding: 9px;
            margin-top: 7px;
            border-radius: 5px;
            font-size: 12px;
          }

          h2 {
            color: #17233f;
            margin: 17px 0 5px;
          }

          .ref {
            text-align: center;
            margin: 20px 0;
            font-weight: bold;
            color: #087e91;
          }

          table {
            width: 100%;
            border-collapse: collapse;
          }

          th, td {
            border: 1px solid #aaa;
            padding: 11px;
            text-align: left;
            overflow-wrap: anywhere;
          }

          th {
            width: 38%;
            background: #edf3ff;
            color: #173d80;
          }

          .note {
            margin-top: 22px;
            font-size: 13px;
            background: #f5f7fb;
            padding: 12px;
          }

          .signature {
            margin-top: 65px;
            display: flex;
            justify-content: space-between;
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
            body { padding: 8px; }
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
            Accredited Creative Institute of<br>
            Suro Bharati Sangeet Kala Kendra (SBSKK)
          </div>

          <div class="recognition">
            Recognized by the Ministry of MSME, Government of India
            & Society Registration, Government of India
          </div>

          <h2>ADMISSION APPLICATION FORM</h2>
        </div>

        <div class="ref">
          Application Reference:
          ${escapeHtml(d.application_ref)}
        </div>

        <table>${rows}</table>

        <div class="note">
          <p>
            This document acknowledges submission of an online
            admission application. Final admission is subject to
            confirmation by the school.
          </p>
          <p><strong>Admission Fee:</strong> ₹650</p>
          <p><strong>Monthly Fee:</strong> ₹120</p>
        </div>

        <div class="signature">
          <span>Guardian Signature</span>
          <span>School Authority</span>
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
    }, 700);
  });

  // COMMON FORM HANDLER
  function wire(formId, table, msgId, mapper) {
    const f = $(formId);
    if (!f) return;

    f.addEventListener("submit", async e => {
      e.preventDefault();

      const btn = f.querySelector('[type="submit"]');
      if (btn) btn.disabled = true;

      try {
        const payload = mapper(formData(f));
        const row = await save(table, payload);

        const msg = $(msgId);
        if (msg) {
          msg.textContent =
            `Submitted successfully. Reference: ${
              row.id || row.application_ref || "Received"
            }. Keep this reference for follow-up.`;
        }

        f.reset();

      } catch (err) {
        console.error(err);
        const msg = $(msgId);
        if (msg) {
          msg.textContent =
            "Submission could not be saved. Please check the backend setup.";
        }
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }

  // INSTITUTE APPLICATION
  wire(
    "#instituteForm",
    "institute_applications",
    "#instituteMsg",
    d => ({
      ...d,
      application_ref: ref(),
      status: "pending",
      payment_status: "unverified"
    })
  );

  // PAYMENT SUBMISSION
  wire(
    "#paymentForm",
    "payment_submissions",
    "#paymentMsg",
    d => ({
      ...d,
      reference: ref(),
      status: "pending"
    })
  );

  // ADMIN LOGIN
  $("#loginForm")?.addEventListener("submit", async e => {
    e.preventDefault();

    if (!db) {
      $("#loginMsg").textContent =
        "Demo mode: configure Supabase to enable secure staff login.";
      return;
    }

    const d = formData(e.currentTarget);

    const { data, error } = await db.auth.signInWithPassword({
      email: d.email,
      password: d.password
    });

    if (error) {
      $("#loginMsg").textContent =
        "Login failed. Check your credentials.";
      return;
    }

    currentUser = data.user;

    $("#loginMsg").textContent = "Signed in.";
    $("#adminArea")?.classList.remove("hidden");

    loadAdmin();
  });

  // ADMIN DASHBOARD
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

    for (const t of tables) {
      const { data, error } = await db
        .from(t)
        .select("*")
        .order("created_at", { ascending: false })
        .limit(30);

      html += <h4>${escapeHtml(t.replaceAll("_", " "))}</h4>;

      if (error) {
        html += <p>Could not load: ${escapeHtml(error.message)}</p>;
        continue;
      }

      html += "<div class='admin-list'>" +
        (data || []).map(r =>
          <pre>${escapeHtml(JSON.stringify(r, null, 2))}</pre>
        ).join("") +
        "</div>";
    }

    box.innerHTML = html || "No submissions yet.";
  }

  $("#refreshAdmin")?.addEventListener("click", loadAdmin);

  // APP DOWNLOAD
  $("#appDownload")?.addEventListener("click", e => {
    e.preventDefault();
    toast("The Android app download link will be added when the APK is ready.");
  });

  // SERVICE WORKER
  if (
    "serviceWorker" in navigator &&
    location.protocol.startsWith("http")
  ) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

})();
