import {NextResponse} from "next/server"; import {supabaseAdmin} from "@/lib/supabase-admin"; import {getSessionUser} from "@/lib/session";
export async function POST(req:Request){
 const user=await getSessionUser();if(!user)return NextResponse.json({error:"Sign in required."},{status:401});
 try{const {studentId,fileName,fileType}=await req.json();if(!studentId||!fileName||!["image/jpeg","image/png","application/pdf"].includes(fileType))return NextResponse.json({error:"Invalid upload."},{status:400});
 const db=supabaseAdmin();const {data:student}=await db.from("students").select("id,auth_user_id,guardian_user_id").eq("id",studentId).maybeSingle();
 if(!student)return NextResponse.json({error:"Student not found."},{status:404});
 const permitted=user.role==="admin"||user.role==="ceo"||student.auth_user_id===user.id||student.guardian_user_id===user.id;
 if(!permitted)return NextResponse.json({error:"Forbidden."},{status:403});
 const safe=String(fileName).replace(/[^a-zA-Z0-9._-]/g,"_").slice(-80);const path=`${studentId}/${Date.now()}-${safe}`;
 const {data,error}=await db.storage.from("student-private").createSignedUploadUrl(path);if(error)throw error;
 await db.from("student_files").insert({student_id:studentId,storage_path:path,file_kind:fileType,uploaded_by:user.id});
 return NextResponse.json({path,token:data.token,signedUrl:data.signedUrl});
 }catch{return NextResponse.json({error:"Could not create secure upload link."},{status:500});}
}
