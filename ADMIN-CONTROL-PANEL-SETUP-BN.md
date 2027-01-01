# Admin Control Panel — সেটআপ নির্দেশিকা

এই আপডেটে Dashboard-এর বাম পাশের সব মডিউল Dashboard-এর ভিতরেই খোলে; আর `index.html#...`-এ পাঠায় না। Management-এর ১৩টি designation কার্ড থেকে profile editor খোলে। Student Register, Admission Applications, Fees & Accounts, Documents, Gallery, Activities, Workshop, Exhibition, Competition, Reports এবং Settings-এর জন্য আলাদা workspace যোগ করা হয়েছে।

## অত্যন্ত জরুরি: Supabase migration

১. Supabase Dashboard → SQL Editor খুলুন।
২. `supabase/migrations/004_admin_control_center.sql`-এর সম্পূর্ণ SQL একবার চালান।
৩. সফল হলে `management_profiles`, `student_records`, `site_content`, `site_media`, `class_fee_structure` এবং `school-gallery` storage bucket তৈরি হবে।
৪. Netlify-তে এই ZIP-এর `tota-art-school-main` ফোল্ডারের contents deploy করুন (folder-এর ভিতরের `index.html` publish root হতে হবে)।
৫. Deploy-এর পরে Admin Login করে Dashboard থেকে প্রতিটি module পরীক্ষা করুন।

## কোন মডিউল কী করে

- **Management:** ১৩টি designation-এর নাম, login ID (display field), email, phone, photo URL, profile details ও active status সম্পাদনা করে। Supabase Auth account/password নিজে থেকে পরিবর্তন করে না।
- **Students:** আলাদা student register-এ Student ID, Roll, Name, Course, Session, Phone, Status ও Notes সংরক্ষণ করে।
- **Admission:** `admission_enquiries`-এর application list, detail view এবং status update করে।
- **Fees & Accounts:** session/course অনুযায়ী fee upsert করে; public fee table Supabase থেকে পড়ে। UPI payment reference pending/verified/rejected হিসেবে Admin যাচাই করতে পারে; শুধু UTR জমা হওয়া verified payment নয়।
- **Documents, Activities, Workshop, Exhibition, Competition, Settings:** publish/draft content CRUD। Published content public homepage-এর সংশ্লিষ্ট section-এ দেখানোর জন্য `site_content` ব্যবহৃত হয়।
- **Gallery:** image upload `school-gallery` bucket-এ করে এবং caption/publish status `site_media`-তে রাখে; video URL যোগ করা যায়।
- **Reports:** admission, student, management ও fee record count দেখায়।

## গুরুত্বপূর্ণ সীমাবদ্ধতা ও নিরাপত্তা

- SQL migration না চালালে নতুন module data save/load হবে না। শুধু ZIP deploy করলেই Supabase schema তৈরি হয় না।
- Public homepage content sync Supabase-এ প্রকাশিত records-এ নির্ভরশীল।
- Management profile editor profile details সম্পাদনা করে; Management Auth account create/deactivate/password change এখনো আলাদা Edge Function workflow-এ থাকে।
- Admission list existing `admission_enquiries` table ব্যবহার করে। Student Register নতুন `student_records` table ব্যবহার করে; পুরোনো browser-local student ledger স্বয়ংক্রিয়ভাবে import হয় না।
- Reports বর্তমানে summary counts; পূর্ণ accounting ledger, verified payment reconciliation, payroll, attendance, exam marksheet workflow বা role-wise staff permissions এই আপডেটে তৈরি হয়নি।
- Supabase credentials ও live Netlify access দিয়ে এখানে end-to-end production test করা সম্ভব নয়। Migration, RLS, storage upload, login, publish এবং mobile behaviour live site-এ যাচাই করতে হবে।
- `service_role` key কখনো `config.js` বা browser code-এ দেবেন না।
