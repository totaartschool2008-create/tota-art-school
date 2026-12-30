import {createClient} from "@supabase/supabase-js";
const url=process.env.NEXT_PUBLIC_SUPABASE_URL, key=process.env.SUPABASE_SERVICE_ROLE_KEY;
if(!url||!key) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment first.");
const db=createClient(url,key,{auth:{persistSession:false}});
// Private test accounts only. Replace every temporary password before production.
const accounts=[
 ["admin@1234","admin@1234","Admin","admin"],
 ["manager@1234","manager@1234","Manager","manager"],
 ["teacher@1234","teacher@1234","Teacher","teacher"],
 ["staff@1234","staff@1234","Staff","staff"],
 ["ceo@1234","ceo@1234","CEO & Managing Director","ceo"],
 ["cashier@1234","cashier@1234","Cashier","cashier"],
 ["student@1234","student@1234","Student","student"],
 ["parents@1234","parents@1234","Parent / Guardian","parents"],
 ["socialmedia@1234","socialmedia@1234","Social Media & Admission Promotion","social_media"]
];
for(const [username,password,display_name,role] of accounts){
 const email=username.split("@")[0]+"@totaartschool.local";
 const {data:found,error:listError}=await db.auth.admin.listUsers({page:1,perPage:1000}); if(listError)throw listError;
 let user=found.users.find(x=>x.email===email);
 if(!user){const {data,error}=await db.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{display_name}});if(error)throw error;user=data.user;}
 const {error}=await db.from("profiles").upsert({id:user.id,username,display_name,role,active:true,force_password_change:true},{onConflict:"id"});
 if(error)throw error; console.log("Seeded",username,"— change password on first login");
}
