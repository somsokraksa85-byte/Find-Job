import React from "react";
import { Link } from "react-router-dom";
import { Briefcase, CalendarClock, GraduationCap, MapPin } from "lucide-react";
import { JobImage } from "@/components/jobs/manage/JobParts";
import { timeAgo } from "@/lib/date";
import { daysLeft, isExpiring, levelLabel, salaryText } from "@/lib/jobs";
import JobBadges from "./JobBadges";
import SaveButton from "./SaveButton";

const Fact = ({ icon: Icon, children, className = "" }) => (
  <span className={`flex items-center gap-2 min-w-0 ${className}`}>
    <Icon className="size-4 shrink-0 opacity-60" /> <span className="truncate">{children}</span>
  </span>
);

/** One job in a grid. saved: from useSavedJobs, without it there is no save button. */
const JobCard = ({ job, saved, applied }) => {
  const left = job.deadline ? daysLeft(job) : null;
  return (
    <article className="group relative h-full flex flex-col p-5 bg-white border border-slate-200 rounded-3xl hover:border-blue-300 transition-colors">
      <div className="flex items-start gap-3.5">
        <JobImage job={{ company: job.company }} className="size-13" />
        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-lg leading-snug text-slate-900 line-clamp-2 break-words group-hover:text-blue-700">
            <Link to={`/jobs/${job.id}`} className="outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:ring-3 focus-visible:after:ring-blue-400">
              {job.title}
            </Link>
          </h3>
          <p className="text-slate-500 truncate">{job.company?.name || "ក្រុមហ៊ុន"}</p>
        </div>
        {saved && <SaveButton job={job} saved={saved} className="relative z-10 -mt-1.5 -mr-1.5 hover:bg-slate-100" />}
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mt-4">
        <p className="text-lg font-bold text-blue-700">{salaryText(job)}</p>
        <JobBadges job={job} applied={applied} />
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-2 mt-3 text-sm text-slate-600">
        <Fact icon={MapPin}>{job.location || "—"}</Fact>
        <Fact icon={Briefcase}>{job.job_type?.name || "ពេញម៉ោង"}</Fact>
        {job.experience_level && <Fact icon={GraduationCap}>{levelLabel(job.experience_level)}</Fact>}
        {left !== null && left >= 0 && (
          <Fact icon={CalendarClock} className={left <= 7 && isExpiring({ status: "published", ...job }) ? "font-semibold text-amber-700" : ""}>
            {left ? `នៅសល់ ${left} ថ្ងៃ` : "ថ្ងៃចុងក្រោយ"}
          </Fact>
        )}
      </div>
      {job.created_at && <p className="mt-auto pt-4 text-sm text-slate-500">{timeAgo(job.created_at)}</p>}
    </article>
  );
};

export default JobCard;
