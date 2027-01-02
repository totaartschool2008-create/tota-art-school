/*
 TOTA ART SCHOOL — Google Apps Script backend starter
 Setup:
 1. Create a Google Sheet and copy its ID into SHEET_ID.
 2. Create Script Properties: ADMIN_KEY (long random secret).
 3. Deploy as Web App, Execute as Me. Restrict access appropriately.
 4. Add a Payments sheet with headers from HEADERS below.
 Important: UTR submission is only a claim. Admin must compare with bank/UPI statement.
*/
const SHEET_ID = "REPLACE_WITH_GOOGLE_SHEET_ID";
const HEADERS = ["CreatedAt","Reference","Purpose","Name","Phone","Roll","Course","Amount","TransactionID","Status","VerifiedAt","VerifiedBy"];
function sheet_(){
  const ss=SpreadsheetApp.openById(SHEET_ID);
  let sh=ss.getSheetByName("Payments");
  if(!sh){sh=ss.insertSheet("Payments");sh.appendRow(HEADERS);}
  return sh;
}
function json_(obj){return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);}
function doPost(e){
  try{
    const data=JSON.parse((e.postData&&e.postData.contents)||"{}");
    if(data.action==="submitPayment"){
      const ref="TOTA-"+Utilities.getUuid().slice(0,8).toUpperCase();
      sheet_().appendRow([new Date(),ref,String(data.purpose||""),String(data.name||""),String(data.phone||""),String(data.roll||""),String(data.course||""),Number(data.amount||0),String(data.transactionId||""),"Pending","",""]);
      return json_({ok:true,reference:ref,status:"Pending Verification"});
    }
    if(data.action==="verifyPayment"){
      admin_(data.adminKey);
      const sh=sheet_(), values=sh.getDataRange().getValues();
      for(let i=1;i<values.length;i++){
        if(String(values[i][1])===String(data.reference)){
          if(!["Accepted","Rejected"].includes(data.status))throw new Error("Invalid status");
          sh.getRange(i+1,10).setValue(data.status);
          sh.getRange(i+1,11).setValue(new Date());
          sh.getRange(i+1,12).setValue("Admin");
          return json_({ok:true});
        }
      }
      throw new Error("Reference not found");
    }
    throw new Error("Unknown action");
  }catch(err){return json_({ok:false,message:String(err.message||err)});}
}
function doGet(e){
  try{
    if(e.parameter.action!=="listPending")throw new Error("Unknown action");
    admin_(e.parameter.adminKey);
    const v=sheet_().getDataRange().getValues();
    const rows=v.slice(1).filter(r=>r[9]==="Pending").map(r=>({createdAt:r[0],reference:r[1],purpose:r[2],name:r[3],phone:r[4],roll:r[5],course:r[6],amount:r[7],transactionId:r[8],status:r[9]}));
    return json_({ok:true,rows});
  }catch(err){return json_({ok:false,message:String(err.message||err)});}
}
function admin_(provided){
  const expected=PropertiesService.getScriptProperties().getProperty("ADMIN_KEY");
  if(!expected||!provided||provided!==expected)throw new Error("Unauthorised");
}