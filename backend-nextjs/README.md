# Tota Art School & Cultural Academy — V3 Backend-Connected Starter

This package retains the V3 website pages, supplied school photographs, homepage hero image, gallery, admission form and navigation structure, and adds a secure-backend integration layer.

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
All initial passwords match their IDs. Seed script provisions:
- `admin@1234` / `admin@1234`
- `ceo@1234` / `ceo@1234`
- `cashier@1234` / `cashier@1234`
- `teacher@1234` / `teacher@1234`
- `student@1234` / `student@1234`
- `parents@1234` / `parents@1234`
- `socialmedia@1234` / `socialmedia@1234`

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
