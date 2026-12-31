(()=>{'use strict';
const courses=['3 Years Course','2 Years Course','1 Year Course','6 Months Course','Final & Master Art'];
const money=v=>v===null||v===undefined?'—':'₹ '+Number(v).toLocaleString('en-IN');
async function render(){
 const body=document.querySelector('#publicFeeTable tbody'); if(!body)return;
 const db=window.TAS_SUPABASE;
 if(!db){body.innerHTML=courses.map(c=>`<tr><th>${c}</th><td>Contact office</td><td>Contact office</td><td>Contact office</td><td>Contact office</td></tr>`).join('');return;}
 const {data,error}=await db.from('class_fee_structure').select('*').eq('session','2027-28');
 if(error){body.innerHTML=courses.map(c=>`<tr><th>${c}</th><td colspan="4">Fee details unavailable — contact school office.</td></tr>`).join('');return;}
 body.innerHTML=courses.map(c=>{const r=(data||[]).find(x=>x.course===c)||{};return `<tr><th>${c}</th><td>${money(r.new_admission_fee)}</td><td>${money(r.old_student_admission_fee)}</td><td>${money(r.monthly_fee)}</td><td>${money(r.monthly_after_discount)}</td></tr>`}).join('');
}
document.addEventListener('DOMContentLoaded',render);
window.addEventListener('tas:fees-updated',render);
})();