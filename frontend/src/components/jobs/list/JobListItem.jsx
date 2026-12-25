import React from "react";
import { Link } from "react-router-dom";
import { JobImage } from "@/components/jobs/manage/JobParts";
import JobBadges from "@/components/jobs/JobBadges";
import SaveButton from "@/components/jobs/SaveButton";
import { timeAgo } from "@/lib/date";
import { salaryText } from "@/lib/jobs";

// From this width the job opens beside the list
export const hasPreview = () => window.matchMedia("(min-width: 64rem)").matches;

/** One job in the list. On computers a click shows it beside the list, on phones it opens the page. */
const JobListItem = ({ job, active, onOpen, saved, applied }) => (
  <li
    className={`group relative flex gap-3.5 p-4 bg-white border rounded-2xl transition-colors ${
      active ? "border-slate-200 lg:border-blue-600 lg:ring-1 lg:ring-blue-600 lg:bg-blue-50/50" : "border-slate-200 hover:border-blue-300"
    }`}
  >
    <JobImage job={{ company: job.company }} className="size-13" />
    <div className="min-w-0 flex-1">
      <h3 className="font-bold leading-snug text-slate-900 line-clamp-2 break-words pr-10 group-hover:text-blue-700">
        <Link
          to={`/jobs/${job.id}`}
          aria-current={active ? "true" : undefined}
          onClick={(event) => {
            // Opening in a new tab still works
            if (event.ctrlKey || event.metaKey || event.shiftKey || !hasPreview()) return;
            event.preventDefault();
            onOpen(job.id);
          }}
          className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-3 focus-visible:after:ring-blue-400"
        >
          {job.title}
        </Link>
      </h3>
      <p className="text-sm text-slate-500 truncate">{[job.company?.name, job.location].filter(Boolean).join(" · ")}</p>
      <p className="mt-1.5 font-bold text-blue-700">{salaryText(job)}</p>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 mt-1.5 text-sm text-slate-500">
        <JobBadges job={job} applied={applied} />
        {[job.job_type?.name, timeAgo(job.created_at)].filter(Boolean).join(" · ")}
      </div>
    </div>
    <SaveButton job={job} saved={saved} className="absolute! z-10 top-2 right-2 bg-transparent! hover:bg-slate-100!" />
  </li>
);

export default JobListItem;
