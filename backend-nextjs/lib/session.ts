import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { supabaseAdmin } from "./supabase-admin";
import {hasPermission, type Role, type Permission} from "./roles";
export async function getSessionUser(){
 const jar=await cookies();
 const client=createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,{
  cookies:{getAll:()=>jar.getAll(),setAll:(items)=>{try{items.forEach(({name,value,options})=>jar.set(name,value,options));}catch{}}}
 });
 const {data:{user}}=await client.auth.getUser();
 if(!user)return null;
 const {data:profile}=await supabaseAdmin().from("profiles").select("role,display_name,force_password_change,active").eq("id",user.id).maybeSingle();
 if(!profile||!profile.active)return null;
 return {id:user.id,email:user.email,role:profile.role as Role,displayName:profile.display_name,forcePasswordChange:profile.force_password_change};
}
export async function requireRole(allowed:Role[]){
 const user=await getSessionUser();
 if(!user||!allowed.includes(user.role))return {user:null as null, error:"UNAUTHENTICATED" as const};
 return {user,error:null as null};
}

export async function requirePermission(permission: Permission){
 const user=await getSessionUser();
 if(!user||!hasPermission(user.role,permission))return {user:null as null,error:"FORBIDDEN" as const};
 return {user,error:null as null};
}
