# TOTA Art School — ১৩টি Management Login Setup

## কী পরিবর্তন হয়েছে
- Manager, Teacher, Staff, President, Vice President, Secretary, Joint Secretary, Account Manager, Social Media Handling, Promotion এবং Executive Member 1–3 — এই ১৩টি designation-এর login এখন browser-local demo credential ব্যবহার করে না; Supabase Auth দিয়ে sign-in এবং `public.user_roles` দিয়ে role যাচাই করে।
- Admin/Super Admin আগের Supabase role যাচাই বজায় রেখে নতুন Management account তৈরির form পান।
- Student ও Parent-এর পুরোনো flow আলাদা রাখা হয়েছে; এই আপডেটে সেগুলোকে Management Auth-এ মেশানো হয়নি।
- Homepage Hero heading/description-এর desktop typography ও contrast উন্নত করা হয়েছে; ছোট স্ক্রিনে responsive size আছে।

## Supabase-এ সেটআপ (প্রয়োজনীয়)
1. Supabase Dashboard → SQL Editor খুলুন।
2. `supabase/migrations/003_management_auth_13_roles.sql`-এর সম্পূর্ণ SQL চালান।
3. Supabase Dashboard → Edge Functions-এ `manage-management-user` নামে Function তৈরি/Deploy করুন এবং এই ফোল্ডারের `index.ts` ব্যবহার করুন।
4. Function-এর server-side environment-এ `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` থাকতে হবে। Service Role Key কখনো `config.js`, HTML বা browser code-এ দেবেন না।
5. Supabase Authentication → URL Configuration-এ আপনার Netlify Production URL এবং password recovery redirect URL অনুমোদন করুন। SMTP/email delivery সেটআপ ও পরীক্ষা করুন।
6. `public.user_roles`-এ বিদ্যমান Admin এবং Super Admin Auth UID-এর জন্য role rows থাকতে হবে (`admin` / `super_admin`, active=true)। Admin rows না থাকলে Admin dashboard ও account provisioning কাজ করবে না।
7. Admin Login করে Management Staff Account Control থেকে প্রত্যেক designation-এর জন্য আলাদা email ও অন্তত ১২ অক্ষরের temporary password দিয়ে account তৈরি করুন।
8. প্রত্যেক সদস্যের কাছে credential নিরাপদে পৌঁছে দিন। প্রথম লগইনের পর password বদলানোর ব্যবস্থা বর্তমানে recovery email flow দিয়ে করা যাবে।

## Role values
`manager`, `teacher`, `staff`, `president`, `vice_president`, `secretary`, `joint_secretary`, `account_manager`, `social_media_handling`, `promotion`, `executive_member_1`, `executive_member_2`, `executive_member_3`.

## গুরুত্বপূর্ণ নিরাপত্তা ও সীমা
- Browser থেকে service-role key ব্যবহার করা হয়নি। Role assignment/creation কেবল Edge Function দিয়ে হয়।
- এই প্যাকেজে Edge Function account creation দেয়। Account edit/deactivate/delete workflow ইচ্ছাকৃতভাবে API-তে খোলা হয়নি; এগুলো আলাদা Admin-only audited operation হিসেবে যোগ করতে হবে।
- প্রতিটি designation-এর login ও role verification আছে; কিন্তু প্রত্যেকের পূর্ণ business-module permission matrix এবং আলাদা module screen এখনো সংজ্ঞায়িত/বাস্তবায়িত হয়নি। তাই এটিকে পূর্ণ ERP permission completion মনে করবেন না।
- এই migration/Edge Function আমি আপনার Supabase project-এ চালাইনি/Deploy করিনি। Supabase ও Netlify credentials/access ছাড়া live authentication, email, RLS ও production behaviour পরীক্ষা করা সম্ভব নয়।
- পুরোনো student/parent browser-demo flow এখনো আলাদা আছে; production student/parent authentication-এর জন্য পৃথক migration ও implementation দরকার।
