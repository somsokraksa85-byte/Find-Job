import { Bell, Briefcase, Building2, CalendarClock, FileText, Flag, Mail, MessageSquare, Star } from "lucide-react";

/** Page to open for each kind of notification, when it has no link of its own */
const NOTIFICATION_LINKS = {
  seeker: {
    message: "/seeker/messages",
    application: "/seeker/applications",
    interview: "/seeker/applications",
    job: "/jobs",
  },
  employer: {
    message: "/employer/messages",
    application: "/employer/applications",
    interview: "/employer/applications",
    review: "/employer/reviews",
  },
  admin: {
    company: "/admin/companies",
    contact: "/admin/messages",
    report: "/admin/reports",
    message: "/admin",
  },
};

export const notificationLink = (role, item) => item.link || NOTIFICATION_LINKS[role]?.[item.type];

const STYLES = {
  job: [Briefcase, "bg-blue-100 text-blue-700"],
  message: [MessageSquare, "bg-teal-100 text-teal-700"],
  application: [FileText, "bg-pink-100 text-pink-700"],
  interview: [CalendarClock, "bg-violet-100 text-violet-700"],
  review: [Star, "bg-amber-100 text-amber-700"],
  company: [Building2, "bg-emerald-100 text-emerald-700"],
  contact: [Mail, "bg-sky-100 text-sky-700"],
  report: [Flag, "bg-orange-100 text-orange-700"],
};

export const notificationStyle = (type) => {
  const [icon, className] = STYLES[type] || [Bell, "bg-slate-100 text-slate-600"];
  return { icon, className };
};
