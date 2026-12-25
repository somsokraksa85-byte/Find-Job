import { Briefcase, Calculator, Code2, GraduationCap, HardHat, Headset, HeartPulse, Megaphone, Palette, ShoppingBag, Users } from "lucide-react";

// Khmer name, icon and colour, found by a word in the slug
const LOOKS = [
  ["technology", "បច្ចេកវិទ្យា", Code2, "bg-violet-100 text-violet-700"],
  ["marketing", "ទីផ្សារ", Megaphone, "bg-fuchsia-100 text-fuchsia-700"],
  ["finance", "ហិរញ្ញវត្ថុ", Calculator, "bg-emerald-100 text-emerald-700"],
  ["health", "សុខាភិបាល", HeartPulse, "bg-rose-100 text-rose-700"],
  ["education", "អប់រំ", GraduationCap, "bg-amber-100 text-amber-700"],
  ["engineering", "វិស្វកម្ម", HardHat, "bg-orange-100 text-orange-700"],
  ["sales", "ផ្នែកលក់", ShoppingBag, "bg-sky-100 text-sky-700"],
  ["human", "ធនធានមនុស្ស", Users, "bg-indigo-100 text-indigo-700"],
  ["design", "រចនា", Palette, "bg-pink-100 text-pink-700"],
  ["customer", "សេវាអតិថិជន", Headset, "bg-teal-100 text-teal-700"],
];

/** A category from the server, ready to show. A new one from the admin keeps its own name. */
export const categoryView = ({ id, name, slug = "", jobs_count: jobsCount = 0 }) => {
  const [, khmer, icon = Briefcase, color = "bg-slate-100 text-slate-700"] = LOOKS.find(([word]) => slug.includes(word)) || [];
  return { id, name: khmer || name, english: khmer ? name : "", icon, color, jobsCount };
};
