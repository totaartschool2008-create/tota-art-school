# Tota Art School V3 — Backend setup (required before public launch)

## What is included
- Supabase Auth integration with HttpOnly auth cookies.
- Server-side profile/role lookup; client-side role hiding is not used as the security boundary.
- Seven role definitions: Super Admin, CEO, Cashier, Teacher, Student, Parents, and Social Media & Admission Promotion.
- First-login password change flag and password update endpoint.
- Supabase SQL schema for profiles, students, payments, CMS content, social drafts, private student files and audit logs.
- Private student file bucket and server-issued signed upload URL route.
- Payment submission is recorded as `pending`; authorised Admin/CEO/Cashier can accept/reject after checking the actual UPI/bank statement.
- Social media draft management endpoints. These save drafts; they do not directly publish to Meta/YouTube. Platform OAuth/API app approvals and tokens are required for direct publishing.

## Required external setup
1. Create a Supabase project.
2. Run `supabase/migrations/001_initial.sql` in the Supabase SQL Editor.
3. In Supabase Auth settings, enable email/password sign-in. Disable public self-signup; accounts are provisioned by trusted admin processes.
4. Copy `.env.example` to `.env.local`; set project URL, anon key and service-role key. The service-role key must remain server-only and must never use a `NEXT_PUBLIC_` prefix.
5. Install dependencies with `npm install`.
6. Run `npm run seed:demo` from an environment where the Supabase URL and service-role key are set. This creates:
   - admin@1234 / admin@1234
   - ceo@1234 / ceo@1234
   - cashier@1234 / cashier@1234
   - teacher@1234 / teacher@1234
   - student@1234 / student@1234
   - parents@1234 / parents@1234
   - socialmedia@1234 / socialmedia@1234
   These are public demo credentials. Seed only in a private test project. They must be changed immediately and must never remain enabled on a public production site.
7. Set a strong password policy in Supabase Auth. Before production, replace the shared demo accounts with named individual accounts, MFA for Admin/CEO, and an account recovery process.

## Role boundaries
- Admin: all application permissions.
- CEO: operational, academic, staff, financial and CMS management; no source-code, hosting, DNS or deployment access.
- Cashier: finance and payment records only.
- Teacher: assigned academic records only.
- Student: own permitted profile/uploads and own academic/fee/result/certificate views.
- Parents: linked child records only.
- Social Media & Admission Promotion: social post drafts, media and admission promotion only; no finance, private student records or website settings.
The server `requireRole()` helper is used for protected API routes. New API routes must apply the same check. Do not rely on hiding menu items.

## Payments — important limitation
The school's requested QR/UPI flow is supported as a **manual verification workflow**: student submits amount + UTR; the record stays Pending; authorised staff compare the UTR and amount with the actual bank/UPI merchant statement before accepting. An entered UTR is never automatically trusted as proof.
True automatic live UPI verification requires a payment provider/merchant account, provider API credentials, signed webhooks and successful end-to-end testing. No such credentials or provider account were supplied, so automatic live verification is not activated in this package. Do not advertise automatic verification until a provider integration has been configured and tested.

## Student image/document storage
Use the private `student-private` bucket for identifiable student photos and documents. The signed upload route checks that the signed-in user is Admin/CEO, the student, or the linked guardian. Configure retention, backups, guardian consent, file scanning and access reviews before collecting real children’s data.

## Social publishing
The social-media role can create and retrieve post drafts. Direct publishing needs Facebook/Instagram Graph API and YouTube OAuth setup, app review/permissions and secure token storage. Never paste platform passwords into the website.

## Production checklist
- Configure Supabase Auth redirect URLs and allowed site origins.
- Configure database backups, MFA, rate limits, monitoring and audit review.
- Add individual staff/student/parent accounts; link guardians to the correct student records.
- Configure private storage access and test cross-account denial.
- Configure actual QR image, payment account display name and payment reconciliation procedure.
- Test every route and role using separate accounts.
- Obtain legal/privacy policy review and guardian consent before publishing student data.
