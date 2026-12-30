import Link from "next/link";
import {redirect} from "next/navigation";
import {getSessionUser} from "@/lib/session";
import {hasPermission} from "@/lib/roles";
const modules=[
["01","Smart School Dashboard","Overview, admissions, attendance, fees, events and progress.","dashboard.read"],
["02","Student Admission Management","Admission form, admission number, course and document intake.","admissions.manage"],
["03","Student Database & Profile","Central student records, search, profile and portfolio.","students.manage"],
["04","Smart Bulk Student Import","CSV/XLSX import, mapping, validation and duplicate checks.","students.manage"],
["05","Student Attendance","Date, class and batch attendance with history.","attendance.manage"],
["06","Staff Management","Staff profiles, designation, qualifications and assignment.","staff.manage"],
["07","Staff Attendance","Daily/monthly staff attendance and duty records.","staff.manage"],
["08","Salary & Payroll","Salary, allowances, adjustments, advances and payslips.","finance.manage"],
["09","Student Fees Management","Fee heads, collection, discounts, dues and receipts.","finance.manage"],
["10","Family Fees Management","Linked family accounts and combined fee tracking.","finance.manage"],
["11","Professional Fee Receipt","Branded receipt, payment reference and print/PDF.","receipts.manage"],
["12","Examination Management","Exam setup, schedule, subject and assessment.","exams.manage"],
["13","Admit Card Generation","Single/bulk admit cards and exam instructions.","documents.manage"],
["14","Marksheet & Result","Marks, grades, percentage and progress reports.","results.manage"],
["15","School Certificate Management","Completion, achievement and participation certificates.","documents.manage"],
["16","Student & Staff ID Card","Branded single/bulk identity cards.","documents.manage"],
["17","Library Management","Books, issue/return, due dates and reports.","inventory.manage"],
["18","Hostel Management","Rooms, allocation, visitor and hostel fees; optional module.","operations.manage"],
["19","School Transport Management","Vehicles, routes, stops and student allocation.","operations.manage"],
["20","Class Timetable Management","Class, batch, teacher and studio schedules.","academics.manage"],
["21","Homework & Assignment","Assignments, artwork uploads and teacher feedback.","homework.manage"],
["22","Notice & Event Management","Notices, exhibitions, competitions and cultural events.","notices.manage"],
["23","Parent Communication","Parent contact, notices and approved notifications.","notices.manage"],
["24","Leave Management","Student/staff applications, review and approval.","leave.approve"],
["25","Inventory & Stock","Art materials, suppliers, issue and low-stock alerts.","inventory.manage"],
["26","School Accounts & Expense","Income, expenses and monthly/yearly reporting.","finance.manage"],
["27","School Settings & Branding","Institution details, signatures, templates and branding.","settings.manage"],
["28","Academic Session Management","Sessions, historical records and yearly setup.","academics.manage"],
["29","Bulk Student Promotion","Session/class/course progression and history.","students.manage"],
["30","Professional PDF & Document Management","Controlled document generation, print and download.","documents.manage"]
] as const;
export default async function ERP(){
 const user=await getSessionUser(); if(!user)redirect("/portals");
 const visible=modules.filter(m=>hasPermission(user.role,m[3])||user.role==="admin");
 return <main><section className="section"><div className="section-head"><small>INTEGRATED MANAGEMENT ERP</small><h1>Core Management Modules</h1><p>Access is filtered by the signed-in account's permission set. A module appearing here is a planned workspace entry, not a claim that its complete database workflow is already live.</p></div><div className="grid four">{visible.map(([n,name,desc])=><article className="tile" key={n}><small>MODULE {n}</small><h3>{name}</h3><p>{desc}</p><span className="status">Implementation: pending module workflow integration</span></article>)}</div><div className="notice"><strong>Implementation status:</strong> This release establishes the role framework and module catalogue. The module-specific CRUD workflows, database schema, file handling and end-to-end tests must be completed before operational use.</div><p><Link href={"/dashboard/"+user.role}>← Back to Dashboard</Link></p></section></main>;
}
