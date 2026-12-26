import {NextResponse} from "next/server";
import {createServerClient} from "@supabase/ssr";
import {cookies} from "next/headers";
import {supabaseAdmin} from "@/lib/supabase-admin";
export async function POST(req:Request){
 try{
  const {username,password}=await req.json();
  if(typeof username!=="string"||typeof password!=="string")return NextResponse.json({error:"Invalid credentials."},{status:400});
  const db=supabaseAdmin();
  const {data:profile}=await db.from("profiles").select("id,active,role,force_password_change").eq("username",username.trim().toLowerCase()).maybeSingle();
  if(!profile||!profile.active)return NextResponse.json({error:"Username or password is incorrect."},{status:401});
  const {data:{user},error:userError}=await db.auth.admin.getUserById(profile.id);
  if(userError||!user?.email)return NextResponse.json({error:"Account lookup failed."},{status:401});
  const jar=await cookies();
  const auth=createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,{cookies:{getAll:()=>jar.getAll(),setAll:(xs)=>xs.forEach(({name,value,options})=>jar.set(name,value,options))}});
  const {data,error}=await auth.auth.signInWithPassword({email:user.email,password});
  if(error||!data.user)return NextResponse.json({error:"Username or password is incorrect."},{status:401});
  return NextResponse.json({ok:true,role:profile.role,forcePasswordChange:profile.force_password_change});
 }catch{return NextResponse.json({error:"Login service is not configured."},{status:500});}
}
