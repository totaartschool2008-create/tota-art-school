(() => {
  const cfg = window.TAS_CONFIG || {};
  const $ = s => document.querySelector(s);

  let db = null;
  let currentUser = null;
  let lastAdmission = null;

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

    btn.disabled = true;
    msg.textContent = "Submitting your application...";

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

      msg.textContent = "Application submitted successfully.";

      toast(
        db
          ? "Admission application saved successfully."
          : "Demo submission only. Database not connected."
      );

    } catch (err) {
      console.error(err);
      msg.textContent =
        "Application could not be saved. Please try again or contact the school.";
    } finally {
      btn.disabled = false;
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

    printWindow.document.open();

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Admission Application</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 25px;
            color: #17233f;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #17233f;
            padding-bottom: 15px;
          }
          h1 { margin-bottom: 5px; }
          .ref {
            text-align: center;
            margin: 20px 0;
            font-weight: bold;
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
          th { width: 38%; background: #f0f3fa; }
          .note { margin-top: 25px; font-size: 13px; }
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
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Tota Art School & Cultural Academy</h1>
          <p>Education That Lights Up Rural Bengal</p>
          <h2>Admission Application Form</h2>
        </div>

        <div class="ref">
          Application Reference: ${escapeHtml(d.application_ref)}
        </div>

        <table>${rows}</table>

        <div class="note">
          <p>
            This document acknowledges submission of an online
            admission application. Final admission is subject to
            confirmation by the school.
          </p>
          <p>Admission Fee: ₹650</p>
          <p>Monthly Fee: ₹120</p>
        </div>

        <div class="signature">
          <span>Guardian Signature</span>
          <span>School Authority</span>
        </div>

        <button onclick="window.print()">Print / Save as PDF</button>
      </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();

    setTimeout(() => {
      printWindow.print();
    }, 700);
  });

  // INSTITUTE APPLICATION
  function wire(formId, table, msgId, mapper) {
    const f = $(formId);
    if (!f) return;

    f.addEventListener("submit", async e => {
      e.preventDefault();

      const btn = f.querySelector('[type="submit"]');
      btn.disabled = true;

      try {
        const payload = mapper(formData(f));
        const row = await save(table, payload);

        $(msgId).textContent =
          `Submitted successfully. Reference: ${
            row.id || row.application_ref || "Received"
          }. Keep this reference for follow-up.`;

        f.reset();

      } catch (err) {
        console.error(err);
        $(msgId).textContent =
          "Submission could not be saved. Please check the backend setup.";
      } finally {
        btn.disabled = false;
      }
    });
  }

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

      html += <h4>${t.replaceAll("_", " ")}</h4>;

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

  if (!db) {
    document.querySelectorAll(".form-message").forEach(el => {
      if (!el.textContent) {}
    });
  }

})();
