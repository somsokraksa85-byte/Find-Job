/** What makes a profile complete. `id` is the part of the profile page, `to` another page. */
export const PROFILE_PARTS = [
  { id: "avatar", label: "រូបភាព", done: (p) => p.avatar },
  { id: "headline", label: "តួនាទី", done: (p) => p.headline },
  { id: "phone", label: "លេខទូរសព្ទ", done: (p) => p.phone },
  { id: "about", label: "អំពីខ្ញុំ", done: (p) => p.about },
  { id: "experiences", label: "បទពិសោធន៍", done: (p) => p.experiences?.length },
  { id: "educations", label: "ការសិក្សា", done: (p) => p.educations?.length },
  { id: "skills", label: "ជំនាញ", done: (p) => p.skills?.length },
  { id: "resumes", label: "ឯកសារ CV", done: (p) => p.resumes?.length, to: "/seeker/resume" },
];

export const completeness = (profile) => Math.round((PROFILE_PARTS.filter((part) => part.done(profile)).length / PROFILE_PARTS.length) * 100);

export const SKILL_LEVELS = [
  { value: "beginner", label: "ចាប់ផ្តើម" },
  { value: "intermediate", label: "មធ្យម" },
  { value: "expert", label: "ជំនាញ" },
];

/** 5/2025 */
export const month = (date) => (date ? `${Number(date.slice(5, 7))}/${date.slice(0, 4)}` : "");
export const period = (item) =>
  [month(item.start_date), item.is_current || !item.end_date ? "បច្ចុប្បន្ន" : month(item.end_date)].join(" – ");
