TOTA ART SCHOOL — UPDATED STATIC WEBSITE PACKAGE
================================================

Deploy the contents of this folder as the static website. Keep index.html,
app.js, enhancements.js, fee-structure.js, config.js, styles.css,
manifest.webmanifest, sw.js and assets/ together.

Read SETUP-UPDATED-BN.md before deployment. Apply
backend-nextjs/supabase/migrations/003_tota_admin_staff_fees_admission.sql
to the connected Supabase project and link the Admin Auth UID in user_roles.

The Admin login now opens the Admin Dashboard directly. Management Staff
profiles and Session 2027–28 fee structure are database-backed when the
migration is applied. Admission uploads require the private
admission-documents bucket created by the migration.

IMPORTANT:
- No live Supabase, Auth email, Storage upload, browser end-to-end or Netlify
  deployment test has been run from this package-building environment.
- Staff Auth accounts must be provisioned in Supabase Auth and linked to the
  management profile UID. Staff reset and Auth email synchronization still
  require the Supabase Auth Admin workflow.
- Student Ledger, document generation and template editor still contain
  browser-local prototype storage. Do not use them as the final secure,
  shared student database until the separate production backend integration
  and RLS audit are completed.
