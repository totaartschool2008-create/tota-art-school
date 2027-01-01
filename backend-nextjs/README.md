# Tota Art School & Cultural Academy — V3 Backend-Connected Starter

This package retains the V3 website pages, supplied school photographs, homepage hero image, gallery, admission form and navigation structure, and adds a secure-backend integration layer.

## Final role structure (Option 3)
Four primary role families are Admin, Manager, Teacher and Staff. Specialist identities remain separate: CEO & Managing Director, Cashier, Student, Parent/Guardian, and Social Media & Admission Promotion. See `ROLE-STRUCTURE-AND-RELEASE-STATUS-BN.md` for permission boundaries and deployment limitations.

## Technology
- Next.js 15 / React 19 (server routes enabled; no static export)
- Supabase Auth for login and password management
- Supabase Postgres for profiles, students, payments, CMS, social drafts and audit logs
- Supabase Storage for private student uploads
- Manual UPI/QR payment reconciliation workflow

## Local setup
1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env.local` and fill in Supabase project URL, anon key and server-only service-role key.
3. Create a Supabase project and run `supabase/migrations/001_initial.sql` in SQL Editor.
4. Run `npm install`.
5. Export the Supabase URL and service-role key in your shell, then run `npm run seed:demo`.
6. Run `npm run dev`; test every role using the demo IDs below.
7. Deploy to Vercel or another Node.js host. This is no longer a static-only export because secure backend APIs are required.

## Temporary demo credentials
All initial passwords match their IDs. Seed script provisions Admin, Manager, Teacher, Staff, CEO, Cashier, Student, Parent and Social Media test accounts. Usernames and passwords are defined in `scripts/seed-demo-users.mjs`.

**Important:** these are publicly guessable demo credentials. Seed them only in a private test project, change them immediately, and never keep them enabled on a public website. The first-login password-change flag is set on every seeded account. Use individual named accounts, strong passwords and MFA for production.

## Role boundaries
- Admin: all application functions and user management.
- CEO: operational, academic, staff, finance and CMS management, but no source-code, hosting, DNS or deployment controls.
- Cashier: finance, collections, payment records, verification and receipts.
- Teacher: assigned academic records, attendance, homework and marks.
- Student: own permitted profile and uploads; own attendance, fees, results and certificates.
- Parents: linked child records only.
- Social Media & Admission Promotion: post drafts and admission campaigns only. This role is assigned to the Social Media Handling & Admission Promotion function in the Management Team. Roupali Saha's listed management designation is updated accordingly.

## Included backend endpoints
- `POST /api/auth/login`, `POST /api/auth/password`, `POST /api/auth/logout`
- `POST /api/payments/submit`, `GET /api/payments/pending`, `POST /api/payments/verify`
- `GET/POST /api/admin/content`
- `GET/POST /api/social/posts`
- `POST /api/uploads/sign`

Protected endpoints perform server-side role checks. New protected endpoints must use `getSessionUser()` / `requireRole()`.

## Payment verification
A submitted UPI UTR is stored as **Pending**. Admin, CEO or Cashier must compare the transaction against the actual bank/UPI merchant statement before accepting or rejecting it. This is a real manual reconciliation workflow, not an automatic bank confirmation. Automatic live verification cannot be enabled without the school's merchant/payment-provider account, API credentials, webhook secret and end-to-end testing. No such credentials were supplied. Do not mark payments accepted merely because a user entered a UTR.

## Student photo and document storage
The migration creates a private `student-private` bucket. The signed upload endpoint checks the authenticated account against the student or linked guardian before issuing an upload URL. Add guardian consent, file scanning, retention, backups and access reviews before collecting children's real data.

## Social media
The Social Media role can save and list post drafts. It does not directly publish to Facebook, Instagram or YouTube. Direct publishing requires approved platform developer apps, OAuth permissions and securely stored API tokens; platform passwords must never be collected by this website.

## Still required before public production launch
- Supabase project creation, SQL migration, environment variables, demo seeding and deployment.
- Create individual real user accounts; link students to their guardians and teachers to assigned classes.
- Configure the school's real QR and bank reconciliation process.
- Configure direct social publishing only if desired and after platform approvals.
- Add real student/staff data, consent records and uploaded documents.
- Run build and full role-by-role security tests on the deployment host.
- Confirm payment, privacy, retention, backup and institutional policy requirements.

The ZIP is backend-integration-ready, but it cannot be a live connected production service until the school's own external project credentials and account setup are supplied and configured.


## ERP catalogue and implementation status
The `/erp` route lists the 30 requested modules and filters visibility by the signed-in role permission set. This is a catalogue/navigation foundation, not a claim that all 30 module workflows are operational. The role extension migration is `supabase/migrations/002_role_framework.sql`. Read `ROLE-STRUCTURE-AND-RELEASE-STATUS-BN.md` before deployment.


## January 2027 additions — Student & Document Management Studio

Run migrations in order, including `supabase/migrations/004_student_studio_public_cms_cashfree.sql`, after the existing 001–003 migrations. The migration adds:
- 9 management profile slots and 3 teaching profile slots (Admin fills verified names, qualifications, photos and contacts).
- Public published-only staff profiles, school document archive, upcoming events, affiliate institutes and diploma examination information.
- Student ledger, generated-document records, template settings, UPI settings and Cashfree payment records.
- Private-by-default database permissions; public read policies apply only to published website records. The admin API checks the signed-in role server-side and uses the service role only on the server.

Open `/admin/studio` after Admin login. The module includes Student Entry & Ledger, staff profile editing/publishing, document record generation, template background/configuration, logo/signature/seal/UPI QR uploads, document archive, events, affiliate institutes, diploma examination content and course-wise fee settings. Generated document previews can be printed or saved as PDF through the browser print dialogue. Configure the uploaded signature assets before producing official documents.

### Cashfree setup
1. Set the server-only `CASHFREE_CLIENT_ID`, `CASHFREE_CLIENT_SECRET`, and `CASHFREE_WEBHOOK_SECRET` in the hosting environment. Never add these to `NEXT_PUBLIC_*`, source files, or the browser.
2. Set `CASHFREE_ENV=sandbox` and `NEXT_PUBLIC_CASHFREE_ENV=sandbox` for testing. Change both to `production` only after Cashfree merchant onboarding and successful sandbox testing.
3. Configure the Cashfree webhook URL as `https://YOUR_DOMAIN/api/payments/cashfree/webhook` and use the webhook secret supplied for that endpoint.
4. The site creates Cashfree orders server-side at `/api/payments/cashfree/create`, verifies payment through Cashfree's server API at `/api/payments/cashfree/verify`, and verifies signed webhook requests before updating the payment record.
5. Test failed, pending, duplicate and successful webhook deliveries before accepting live payments.

### Netlify
The root `netlify.toml` points Netlify to `backend-nextjs` and enables the official Next.js runtime plugin so authenticated API routes, server-side Supabase access and Cashfree webhook endpoints can run. Configure all environment variables in Netlify Site Configuration → Environment variables, then redeploy. The old static files remain in the ZIP as a retained backup; the server-connected Next.js app is the deployed application.

### Important setup still required
- Run migration 004 in the same Supabase project used by the website.
- Configure Supabase URL, anon key and service-role key in the host environment.
- Admin must create and publish the actual 9 management profiles and 3 Assistant Teacher profiles. The supplied ZIP does not contain all 12 verified names, photos, qualifications or biographies, so no personal data has been invented.
- Admin must upload the actual school UPI QR, UPI ID, signatures, seal, logo and certificate backgrounds.
- Admin must enter the school's approved diploma examination rules and affiliate institute information.
- Cashfree merchant credentials and webhook secret must be supplied by the school's Cashfree account owner. Cashfree cannot process live payments until those are configured and tested.
- Run a full Next.js production build and test login, RLS, upload, print/PDF, payment and webhook behaviour after dependencies and environment variables are configured. This package has not been tested against the user's live Supabase or Cashfree accounts.
