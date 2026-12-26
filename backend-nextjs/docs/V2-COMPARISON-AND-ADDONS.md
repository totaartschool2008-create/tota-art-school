# Tota Art School V2 — comparison and additive changes

## Preservation rule
The original 23 files from `tota-art-school-integrated-starter-v2.zip` are preserved byte-for-byte. This update adds files only. No original file is edited, renamed, or deleted.

## Already present in original V2
- Course progression: Stage 1 (3 years), Stage 2 (2 years), Stage 3 (1 year), Stage 4 (6 months), Final & Master Level (6 months).
- Assistant Teacher Promotion Opportunity, explicitly not guaranteed employment.
- Most listed art subjects and three temporary Typing category labels.
- Admission process page and basic admission route.
- Fee structure page with Admission ₹650 and Monthly ₹120; ID card fee and re-admission fee remain unconfirmed.
- QR/UTR submission skeleton with Pending Verification status; real QR image and complete verification workflow remain pending.
- Tota Art Gallery page and product category skeleton; product CRUD, stock, checkout, fulfilment and shipping are not complete.
- Student directory privacy placeholder.
- Admin, CEO, Cashier, Teacher and Student/Parents portal interface prototypes; real authentication and server-side permissions are not complete. Super Admin is not yet a separate implemented role.
- School location page, but the address/map details need official confirmation.
- Home page notice categories and gallery preview, not full notice/gallery management.

## Missing or incomplete in original V2
- Registration documents and verified institutional identity details.
- Final logo, verified contact/social links and confirmed address/founding date.
- Founder/Chairman/Principal and CEO full profiles, biographies and messages.
- Three management team profiles and eight teacher profiles.
- Final Typing subject names and final course/subject approval.
- Complete admission form, uploads and previous academic details.
- ID card/certificate designs, signatures, numbering and QR verification.
- Real UPI QR, payment reviewer workflow, receipt/rejection communication.
- Product listing management and store delivery/return/refund policies.
- Actual campus/class/event/student artwork gallery images and event metadata.
- Academic calendar, timetable, holiday/exam/result rules, school policies, grievance and welfare information, governing body/MOU/policy documents where applicable.
- Notice publishing, feedback/complaint process and audit report area.
- Super Admin and secure authentication, password setup, role-based authorization and audit logs.

## Additive files in this update
- `app/information-checklist/page.tsx` — new `/information-checklist` page with all 14 collection stages and a session-only progress tracker.
- `docs/V2-COMPARISON-AND-ADDONS.md` — this comparison and implementation status record.
- `docs/FINAL-INFORMATION-COLLECTION-CHECKLIST.md` — printable/reference checklist for collecting the school's actual information.

## Important pending confirmations
- Existing homepage shows “Established 2008” and the Jibantala address. Both are treated as unverified until the school confirms them.
- ID card fee ₹130 or ₹140 is unresolved.
- Re-admission fee is unspecified.
- Typing subcategory names are placeholders.
- No real registration/recognition/affiliation claim should be published without supporting documents.
- The checklist progress tick marks are local UI state only; they are not stored or submitted.
