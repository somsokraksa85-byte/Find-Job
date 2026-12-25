import {
  Briefcase,
  Calculator,
  Code,
  GraduationCap,
  Handshake,
  Headphones,
  HeartPulse,
  Megaphone,
  Palette,
  Users,
  Wrench,
} from "lucide-react";

const STYLES = [
  ["tech", Code, "bg-sky-100 text-sky-700"],
  ["market", Megaphone, "bg-pink-100 text-pink-700"],
  ["financ", Calculator, "bg-emerald-100 text-emerald-700"],
  ["health", HeartPulse, "bg-rose-100 text-rose-700"],
  ["educat", GraduationCap, "bg-amber-100 text-amber-700"],
  ["engineer", Wrench, "bg-orange-100 text-orange-700"],
  ["sales", Handshake, "bg-teal-100 text-teal-700"],
  ["human", Users, "bg-violet-100 text-violet-700"],
  ["design", Palette, "bg-fuchsia-100 text-fuchsia-700"],
  ["customer", Headphones, "bg-cyan-100 text-cyan-700"],
];

/** Icon and colors for a job category, matched by its slug */
export const categoryStyle = (slug = "") => {
  const [, icon, className] = STYLES.find(([word]) => slug.includes(word)) || [
    "",
    Briefcase,
    "bg-slate-100 text-slate-600",
  ];
  return { icon, className };
};
