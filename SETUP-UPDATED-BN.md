# TOTA ART SCHOOL — Updated Package Setup (বাংলা)

## 1. ZIP-এর গঠন ও কোন অংশ Deploy করবেন

এই ZIP-এ দুটি আলাদা অংশ রয়েছে:

- Root static website: `index.html`, `app.js`, `enhancements.js`, `fee-structure.js`, `styles.css`, `config.js`, `assets/`
- `backend-nextjs/`: আলাদা Next.js backend starter; এটি static Netlify publish folder নয়।

বর্তমান Netlify static site আপডেট করতে `tota-art-school-main/` ফোল্ডারের সম্পূর্ণ contents publish করুন। GitHub-এ পুরোনো repository/branch বদলানোর আগে backup branch রাখুন।

## 2. এই আপডেটে করা পরিবর্তন

- Admin login সফল হলে Admin Dashboard সরাসরি `#studio` view-তে খুলবে; মধ্যবর্তী “Open Student & Document Management Studio” ধাপ বাদ।
- Dashboard-এর মধ্যে Management Staff, My Profile, Class Wise Fee Structure এবং নিচে Student & Document Management Studio রাখা হয়েছে।
- Staff designation: Manager, Teacher, Staff, President, Vice President, Secretary, Joint Secretary, Account Manager, Social Media Handling, Promotion, Executive Member 1, 2, 3।
- Management profile table-এ নাম, designation, Login ID, email, mobile, personal details, photo, active status এবং Supabase Auth UID link করার field রয়েছে।
- Staff login browser-local default password ব্যবহার করে না; Supabase Auth এবং linked `management_profiles.auth_user_id` প্রয়োজন।
- Admission Form-এ 2026–27 থেকে 2042–43 session, Indian read-only nationality, six desired-class options, conditional D1/D2/D3 এবং A1/A2, separate Last Class Name / Last School Name, এবং Drawing / Art & Craft subject options।
- Admission image bucket `admission-documents` migration-এ তৈরি হয়। Bucket private; public visitors কেবল নির্দিষ্ট admission folder-এ upload করতে পারে, image read করতে পারে না।
- Fee Structure 2027–28 Supabase `class_fee_structure` table থেকে public view-তে পড়ে এবং Admin dashboard থেকে save হয়।

## 3. Supabase Migration

Supabase Dashboard → SQL Editor-এ `backend-nextjs/supabase/migrations/003_tota_admin_staff_fees_admission.sql` সম্পূর্ণ run করুন।

এটি `user_roles`, `management_profiles`, `class_fee_structure`, `admission_enquiries` এবং প্রয়োজনীয় Storage bucket/policies তৈরি বা extend করে।

**Admin UID link করা বাধ্যতামূলক:** Authentication → Users থেকে Admin user-এর UID কপি করুন। তারপর SQL Editor-এ নিচের query-তে placeholder বদলে run করুন:

```sql
insert into public.user_roles (user_id, role, active, full_name)
values ('REPLACE_WITH_ADMIN_AUTH_UID', 'admin', true, 'Tota Art School Admin')
on conflict (user_id, role)
do update set active = true, full_name = excluded.full_name;
```

আপনার Admin role আগে থেকেই থাকলে নতুন duplicate row তৈরি করবেন না; বিদ্যমান row-এর `role` admin/super_admin এবং `active=true` আছে কি না যাচাই করুন।

## 4. Management Staff Account Provisioning

প্রত্যেক Staff-এর জন্য:

1. Supabase → Authentication → Users থেকে staff email দিয়ে Auth user তৈরি করুন।
2. তৈরি হওয়া Auth UID কপি করুন।
3. Admin Dashboard → Management Staff → Add / Edit Staff Profile খুলুন।
4. Designation, Name, Login ID, Email, Mobile, Auth User UID এবং প্রয়োজনীয় profile তথ্য দিন।
5. Active Login checked রাখুন এবং Save করুন।
6. Staff login form-এ সংশ্লিষ্ট designation, registered email এবং Supabase password ব্যবহার করবে।

Login ID profile-এ সংরক্ষিত হয়; বর্তমান browser login handler Supabase Auth-এর email/password ব্যবহার করে। Auth email/ID synchronization এবং Staff password reset-এর জন্য Supabase Auth Admin workflow ব্যবহার করতে হবে। Password database-এ plaintext হিসেবে রাখা হয় না।

Admin নিজের email/password Supabase Auth-এর মাধ্যমে My Profile form থেকে update করতে পারবেন। Email পরিবর্তনে confirmation email লাগতে পারে।

## 5. Fee Structure

Admin Dashboard → Class Wise Fee Structure-এ পাঁচটি course-এর চারটি amount বসিয়ে Save Fee Structure চাপুন। Values `class_fee_structure` table-এ session `2027-28` হিসেবে সংরক্ষিত হয়। Public Pay Fees section একই database থেকে fee পড়ে।

Discount note: মাসের ১ থেকে ১০ তারিখের মধ্যে monthly fee দিলে ₹50 discount প্রযোজ্য — এটি প্রদর্শিত note; discount eligibility/payment calculation আলাদা করে payment workflow-এ যাচাই করতে হবে।

## 6. Admission Storage

Migration-এ `admission-documents` private bucket তৈরি হয়। Admission Form-এর student photo ও optional signatures JPG validation-এর পরে upload হয়। Storage path `admission_enquiries` row-তে সংরক্ষিত হয়।

Bucket বা policy error থাকলে:
- migration সফল হয়েছে কি না দেখুন;
- Storage → Buckets-এ `admission-documents` আছে কি না দেখুন;
- Storage Policies-এ `admission_photo_insert` আছে কি না দেখুন;
- Project URL এবং publishable/anon key `config.js`-এ সঠিক কি না দেখুন।

## 7. Environment Variables

Static Netlify site-এর জন্য `config.js`-এ Supabase Project URL ও publishable/anon key ব্যবহৃত হয়। Service Role Key কখনো `config.js` বা browser JavaScript-এ দেবেন না।

Next.js backend-এর জন্য `backend-nextjs/.env.example` কপি করে `.env.local` তৈরি করুন:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only)

Next.js backend deploy করলে Node.js host ব্যবহার করুন; Netlify static publish configuration দিয়ে `backend-nextjs/`-এর server routes চালু হবে না।

## 8. Netlify Deployment (Static Website)

1. GitHub repository-তে backup branch তৈরি করুন।
2. Updated `tota-art-school-main/`-এর ফাইলগুলো আপনার পুরোনো project-এর root/publish directory-তে upload করুন।
3. Netlify → Site configuration → Build & deploy-এ Base directory / Publish directory আপনার repository layout অনুযায়ী ঠিক করুন। Repository root-এ website files থাকলে publish directory `.` হতে পারে; `tota-art-school-main/` সাবফোল্ডারে থাকলে base directory সেটি করুন।
4. Static site-এর জন্য আলাদা build command প্রয়োজন নেই।
5. Deploy শেষে Home, Admin login, Admission submit, Fee table এবং mobile layout পরীক্ষা করুন।

## 9. যাচাই ও Production সীমাবদ্ধতা

এই প্যাকেজে JavaScript syntax check এবং HTML duplicate-ID/local-reference check করা হয়েছে। Live Supabase SQL execution, Auth email delivery, actual Storage upload, real user provisioning, browser end-to-end test এবং Netlify deploy এই পরিবেশে করা হয়নি।

Student Ledger / Document Generator-এর আগের browser-local prototype-কে এই আপডেটে Supabase student database হিসেবে রূপান্তর করা হয়নি। Student records, document templates, signatures ও related local demo data এখনো সম্পূর্ণ central secure database-backed নয়। Admin Dashboard-এর Staff profile metadata ও Fee Structure database-backed; কিন্তু Auth user creation/email synchronization/password reset-এর পূর্ণ Admin UI এখনও আলাদা secure server-side function চায়।

বাস্তব শিক্ষার্থীর সংবেদনশীল তথ্য ব্যবহার করার আগে পূর্ণ RLS audit, server-side role enforcement, private file access, backup এবং end-to-end testing সম্পন্ন করুন।

## গুরুত্বপূর্ণ: আগে থেকেই Supabase Database থাকলে

যদি আপনার Supabase-এ আগে থেকেই `students`, `user_roles` বা `staff_profiles`-এর মতো Table থাকে, তাহলে পুরোনো `001` থেকে `004` Migration অন্ধভাবে আবার চালাবেন না। আগে Database backup/export নিন। এই প্যাকেজে `backend-nextjs/supabase/migrations/005_existing_supabase_compatibility.sql` নামে একটি additive compatibility migration যোগ করা হয়েছে। এটি পুরোনো Table মুছে না দিয়ে অনুপস্থিত Column/Table যোগ করার জন্য তৈরি। তবুও আপনার প্রকৃত Schema-এর সঙ্গে মিলিয়ে Admin SQL Editor-এ চালানোর আগে পর্যালোচনা আবশ্যক। এটি চালালেই পুরো অ্যাপ বা Cashfree payment production-ready হয়ে যায় না; API, RLS, role mapping এবং sandbox end-to-end test করতে হবে।
