# TOTA Art School — Role Structure ও Release Status

## চূড়ান্ত Role Structure (Option 3)

চারটি প্রধান Role Family:
- **Admin** — সম্পূর্ণ অনুমোদিত নিয়ন্ত্রণ।
- **Manager** — প্রতিষ্ঠানের অপারেশন, ভর্তি, একাডেমিক, কর্মী, অনুমোদন ও রিপোর্ট।
- **Teacher** — নিজের Assigned Class/Batch, শিক্ষার্থী, উপস্থিতি, Homework, Marks ও Artwork Review।
- **Staff** — নির্ধারিত বিভাগ/কাজ, অনুমোদিত শিক্ষার্থী তথ্য, সীমিত ফি সহায়তা এবং নিজস্ব Attendance/Leave।

বিশেষ Dashboard/Identity:
- **CEO & Managing Director** — Manager-family operational permission; executive oversight।
- **Cashier** — Staff-family identity; Finance, fee collection, payment verification ও receipt-এর নির্দিষ্ট permission।
- **Student** — নিজের তথ্য, attendance, fees, results, homework ও certificates।
- **Parent** — শুধু linked child/children-এর তথ্য।
- **Social Media & Admission Promotion** — Staff-family identity; campaign/post draft ও admission promotion।

Specialist role-গুলোকে একই permission দেওয়া হয়নি। Role family হলো কাঠামোগত grouping; actual permission `lib/roles.ts`-এ আলাদা করে নির্ধারিত।

## এই ZIP-এ করা পরিবর্তন
1. বিদ্যমান public website files, styles, images ও assets অপরিবর্তিত রাখা হয়েছে।
2. Next.js backend-এর role model-এ `manager` ও `staff` যোগ করা হয়েছে; CEO/Cashier/Student/Parent/Social Media identity রাখা হয়েছে।
3. Role labels, role-family mapping ও permission registry যোগ/আপডেট করা হয়েছে।
4. Portal listing ও login descriptions-এ চারটি প্রধান role এবং specialist dashboard দেখানো হয়েছে।
5. Dashboard-এ ERP module catalogue-এর entry যুক্ত হয়েছে।
6. ৩০টি Core Module-এর permission-filtered catalogue `/erp` route-এ যোগ হয়েছে।
7. নতুন Supabase migration `002_role_framework.sql` যোগ হয়েছে।
8. Seed script-এ ৯টি test account definition রয়েছে; password-গুলো public demo password, production-এ ব্যবহার করা যাবে না।

## অত্যন্ত গুরুত্বপূর্ণ — এটি সম্পূর্ণ Production ERP নয়
এই release-এ ৩০টি module-এর পূর্ণ CRUD workflow, প্রত্যেক module-এর relational database schema, bulk import pipeline, payroll calculation, exam/result engine, document issuance, parent-child linking, Google OAuth/Drive/Sheets/Apps Script production integration, backup/restore এবং complete RLS/API audit তৈরি হয়েছে—এমন দাবি করা হচ্ছে না। `/erp` পেজটি module catalogue এবং permission visibility; প্রতিটি module-এর কাজ এখনো আলাদা করে implement ও test করতে হবে।

বর্তমান project-এর `001_initial.sql`-এ সীমিত tables আছে। `002_role_framework.sql` role permission catalogue তৈরি করে; এটি ৩০টি module-এর data tables তৈরি করে না। Existing deployed Supabase project-এ migration চালানোর আগে backup নিতে হবে।

## Deploy করার আগে
- ZIP-এর `backend-nextjs` folder-ই Next.js application root। শুধু static HTML folder Netlify-তে upload করলে backend API চলবে না।
- Node.js 20+, Supabase project URL, anon key এবং server-only service-role key environment variables-এ configure করতে হবে। Service role key কখনো `config.js` বা browser code-এ রাখা যাবে না।
- Existing Supabase database-এ migration 001 ইতিমধ্যে run করা থাকলে migration 002 run করতে হবে; 001 আবার চালাবেন না।
- Seed script শুধু private test project-এ চালাতে হবে। Seed করা সব temporary password বদলাতে হবে।
- Production-এর আগে build, role-by-role authorization, RLS, storage, payment reconciliation এবং privacy tests আবশ্যক।
- পুরোনো Static Netlify deploy ও Next.js backend deploy এক জিনিস নয়। Existing website unchanged রাখার জন্য এই ZIP-এ public static website root বজায় আছে; backend চালাতে Node-compatible hosting এবং সঠিক routing/proxy configuration লাগবে।
