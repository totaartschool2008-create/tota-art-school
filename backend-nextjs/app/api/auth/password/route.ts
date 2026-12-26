import {NextResponse} from "next/server";
import {createServerClient} from "@supabase/ssr";
import {cookies} from "next/headers";
import {supabaseAdmin} from "@/lib/supabase-admin";
export async function POST(req:Request){
 try{
  const {newPassword}=await req.json();
  if(typeof newPassword!=="string"||newPassword.length<12)return NextResponse.json({error:"Use at least 12 characters."},{status:400});
  const jar=await cookies();
  const auth=createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,{cookies:{getAll:()=>jar.getAll(),setAll:(xs)=>xs.forEach(({name,value,options})=>jar.set(name,value,options))}});
  const {data:{user},error}=await auth.auth.getUser();
  if(error||!user)return NextResponse.json({error:"Please sign in again."},{status:401});
  const {error:updateError}=await auth.auth.updateUser({password:newPassword});
  if(updateError)return NextResponse.json({error:updateError.message},{status:400});
  await supabaseAdmin().from("profiles").update({force_password_change:false,updated_at:new Date().toISOString()}).eq("id",user.id);
  return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:"Password update failed."},{status:500});}
}
