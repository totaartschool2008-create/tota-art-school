import {NextResponse} from "next/server";
import {randomUUID} from "node:crypto";
import {supabaseAdmin} from "@/lib/supabase-admin";
import {getSessionUser} from "@/lib/session";
export async function POST(req:Request){
 const user=await getSessionUser();if(!user||!["admin","ceo"].includes(user.role))return NextResponse.json({error:"Forbidden"},{status:403});
 try{
  const form=await req.formData();const file=form.get("file");const folder=String(form.get("folder")||"school");
  if(!(file instanceof File))return NextResponse.json({error:"File required"},{status:400});
  const allowed=["image/jpeg","image/png","image/webp","application/pdf"];
  if(!allowed.includes(file.type)||file.size>12*1024*1024)return NextResponse.json({error:"Only JPG, PNG, WEBP or PDF up to 12 MB is allowed."},{status:400});
  const ext=(file.name.split(".").pop()||"bin").toLowerCase().replace(/[^a-z0-9]/g,"");
  const path=`${folder}/${randomUUID()}.${ext}`;
  const {error}=await supabaseAdmin().storage.from("school-public").upload(path,Buffer.from(await file.arrayBuffer()),{contentType:file.type,upsert:false});
  if(error)throw error;
  const {data}=supabaseAdmin().storage.from("school-public").getPublicUrl(path);
  return NextResponse.json({ok:true,path,url:data.publicUrl});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Upload failed"},{status:400});}
}
