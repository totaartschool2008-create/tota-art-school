export const ROLES = ["admin","ceo","cashier","teacher","student","parents","social_media"] as const;
export type Role = typeof ROLES[number];
export const ROLE_LABELS:Record<Role,string>={admin:"Super Admin",ceo:"CEO & Managing Director",cashier:"Cashier",teacher:"Teacher",student:"Student",parents:"Parents",social_media:"Social Media & Admission Promotion"};
export const PERMISSIONS:Record<Role,string[]> = {
 admin:["*"],
 ceo:["dashboard.read","students.manage","admissions.manage","academics.manage","staff.manage","finance.read","finance.manage","payments.verify","notices.manage","gallery.manage","products.manage","social.manage","reports.read","users.manage"],
 cashier:["dashboard.read","finance.read","finance.manage","payments.submit","payments.verify","receipts.manage","reports.finance"],
 teacher:["dashboard.read","students.assigned.read","attendance.manage","homework.manage","marks.manage","results.manage","class_notices.manage"],
 student:["profile.self.read","profile.self.update","uploads.self","attendance.self.read","fees.self.read","results.self.read","certificates.self.read","homework.self.read"],
 parents:["children.linked.read","attendance.linked.read","fees.linked.read","payments.linked.read","results.linked.read","certificates.linked.read","notices.read"],
 social_media:["social.manage","admission_promotion.manage","gallery.propose","notices.propose"]
};
