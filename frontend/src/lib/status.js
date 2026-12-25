// Khmer labels and colors for every status, shared by all pages

export const APPLICATION_STATUS = {
  pending: { label: "រង់ចាំពិនិត្យ", className: "bg-amber-50 text-amber-700" },
  reviewing: { label: "កំពុងពិនិត្យ", className: "bg-sky-50 text-sky-700" },
  shortlisted: { label: "ជាប់ជម្រើស", className: "bg-purple-50 text-purple-700" },
  interview: { label: "សម្ភាសន៍", className: "bg-blue-100 text-blue-700" },
  accepted: { label: "បានទទួលយក", className: "bg-emerald-50 text-emerald-700" },
  rejected: { label: "បានបដិសេធ", className: "bg-rose-50 text-rose-700" },
};

export const JOB_STATUS = {
  published: { label: "កំពុងផ្សាយ", className: "bg-emerald-50 text-emerald-700" },
  draft: { label: "ព្រាង", className: "bg-slate-100 text-slate-700" },
  closed: { label: "បានបិទ", className: "bg-rose-50 text-rose-700" },
  expired: { label: "ផុតកំណត់", className: "bg-amber-50 text-amber-700" },
};

export const COMPANY_STATUS = {
  approved: { label: "បានអនុម័ត", className: "bg-emerald-50 text-emerald-700" },
  pending: { label: "រង់ចាំអនុម័ត", className: "bg-amber-50 text-amber-700" },
  rejected: { label: "បានបដិសេធ", className: "bg-rose-50 text-rose-700" },
  suspended: { label: "ត្រូវបានផ្អាក", className: "bg-slate-100 text-slate-700" },
};

export const USER_STATUS = {
  active: { label: "សកម្ម", className: "bg-emerald-50 text-emerald-700" },
  inactive: { label: "អសកម្ម", className: "bg-slate-100 text-slate-700" },
  suspended: { label: "ត្រូវបានផ្អាក", className: "bg-rose-50 text-rose-700" },
};

export const CONTACT_STATUS = {
  unread: { label: "មិនទាន់អាន", className: "bg-rose-50 text-rose-700" },
  read: { label: "បានអាន", className: "bg-slate-100 text-slate-700" },
  replied: { label: "បានឆ្លើយ", className: "bg-emerald-50 text-emerald-700" },
  archived: { label: "ប័ណ្ណសារ", className: "bg-amber-50 text-amber-700" },
};

export const REVIEW_STATUS = {
  approved: { label: "កំពុងបង្ហាញ", className: "bg-emerald-50 text-emerald-700" },
  pending: { label: "កំពុងបង្ហាញ", className: "bg-emerald-50 text-emerald-700" },
  rejected: { label: "បានលាក់", className: "bg-slate-200 text-slate-700" },
};

export const ROLE_LABEL = {
  admin: "អ្នកគ្រប់គ្រង",
  employer: "និយោជក",
  seeker: "អ្នកស្វែងរកការងារ",
};
