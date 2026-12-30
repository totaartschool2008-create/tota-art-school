export const ROLES = ["admin","manager","teacher","staff","ceo","cashier","student","parents","social_media"] as const;
export type Role = typeof ROLES[number];
export type Permission = string;

export const ROLE_LABELS: Record<Role,string> = {
 admin:"Admin", manager:"Manager", teacher:"Teacher", staff:"Staff",
 ceo:"CEO & Managing Director", cashier:"Cashier", student:"Student", parents:"Parent / Guardian", social_media:"Social Media & Admission Promotion"
};

// Legacy/special roles remain distinct identities, but inherit a bounded primary role family.
export const ROLE_FAMILY: Record<Role, "admin"|"manager"|"teacher"|"staff"|"student"|"parent"> = {
 admin:"admin", manager:"manager", teacher:"teacher", staff:"staff", ceo:"manager", cashier:"staff", student:"student", parents:"parent", social_media:"staff"
};

export const PERMISSIONS: Record<Role,string[]> = {
 admin:["*"],
 manager:["dashboard.read","students.manage","admissions.manage","attendance.manage","staff.manage","academics.manage","exams.manage","results.manage","fees.read","finance.read","finance.approvals","notices.manage","events.manage","leave.approve","reports.read","documents.manage","settings.manage"],
 teacher:["dashboard.read","students.assigned.read","attendance.manage","homework.manage","marks.manage","results.submit","artwork.review","leave.apply","profile.self.manage"],
 staff:["dashboard.read","tasks.assigned.read","students.permitted.read","fees.assist","attendance.self.read","leave.apply","documents.assigned.read","profile.self.manage"],
 ceo:["dashboard.read","students.manage","admissions.manage","attendance.manage","staff.manage","academics.manage","exams.manage","results.manage","fees.read","finance.read","finance.approvals","notices.manage","events.manage","leave.approve","reports.read","documents.manage","social.manage","settings.manage"],
 cashier:["dashboard.read","finance.read","finance.manage","payments.submit","payments.verify","receipts.manage","reports.finance","students.permitted.read"],
 student:["dashboard.read","profile.self.read","profile.self.update","uploads.self","attendance.self.read","fees.self.read","results.self.read","certificates.self.read","homework.self.read","notices.read"],
 parents:["dashboard.read","children.linked.read","attendance.linked.read","fees.linked.read","payments.linked.read","results.linked.read","certificates.linked.read","notices.read"],
 social_media:["dashboard.read","social.manage","admission_promotion.manage","gallery.propose","notices.propose","events.propose"]
};

export function hasPermission(role: Role, permission: Permission): boolean {
 const grants = PERMISSIONS[role] || [];
 return grants.includes("*") || grants.includes(permission);
}
