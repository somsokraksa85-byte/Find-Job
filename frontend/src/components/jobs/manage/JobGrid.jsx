import React from "react";
import { Link } from "react-router-dom";
import { Banknote, Bookmark, Briefcase, Eye, MapPin, Star, Users } from "lucide-react";
import StatusBadge from "@/components/common/StatusBadge";
import { Checkbox } from "@/components/ui/checkbox";
import { jobStatus, salaryText } from "@/lib/jobs";
import { JOB_STATUS } from "@/lib/status";
import { Deadline, HiddenNote, JobImage, JobMenu, JobSwitch, JobTitle } from "./JobParts";

const Fact = ({ icon: Icon, children }) => (
  <span className="flex items-center gap-2 min-w-0">
    <Icon className="size-4 text-slate-400 shrink-0" />
    <span className="truncate">{children}</span>
  </span>
);

const JobGrid = ({ jobs, actions, selected, onSelect, applicationsPath }) => (
  <div className="grid sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
    {jobs.map((job) => {
      const status = jobStatus(job);
      return (
        <article
          key={job.id}
          className={`min-w-0 flex flex-col bg-white border rounded-2xl p-4 transition-colors ${
            selected.has(job.id) ? "border-blue-500 ring-1 ring-blue-500" : "border-slate-200 hover:border-blue-300"
          }`}
        >
          <div className="flex items-start gap-3">
            <JobImage job={job} className={`size-12 ${status === "published" ? "" : "grayscale opacity-60"}`} />
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-bold text-slate-900 leading-snug line-clamp-2">
                <JobTitle job={job} actions={actions} />
              </h2>
              {job.company?.name && <p className="text-sm text-slate-500 truncate">{job.company.name}</p>}
            </div>
            <Checkbox
              checked={selected.has(job.id)}
              onCheckedChange={() => onSelect(job.id)}
              aria-label={`ជ្រើស ${job.title}`}
              className="mt-1"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 mt-3">
            <StatusBadge map={JOB_STATUS} status={status} />
            <HiddenNote job={job} />
            {Boolean(job.is_featured) && (
              <span className="inline-flex items-center gap-1 h-6 px-2.5 rounded-full bg-amber-50 text-amber-800 text-xs font-semibold">
                <Star className="size-3 fill-amber-400 text-amber-400" /> ពិសេស
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 my-4 text-sm text-slate-600">
            <Fact icon={MapPin}>{job.location}</Fact>
            <Fact icon={Briefcase}>{job.job_type?.name || "—"}</Fact>
            <Fact icon={Banknote}>{salaryText(job)}</Fact>
            <Fact icon={Users}>
              <Link
                to={`${applicationsPath}?q=${encodeURIComponent(job.title)}`}
                className="font-semibold text-blue-600 hover:underline"
              >
                {job.applications_count || 0} បេក្ខជន
              </Link>
            </Fact>
            {actions.view && (
              <>
                <Fact icon={Eye}>{job.views || 0} អ្នកមើល</Fact>
                <Fact icon={Bookmark}>{job.saved_count || 0} រក្សាទុក</Fact>
              </>
            )}
          </div>

          <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
            <Deadline job={job} />
            <span className="flex items-center gap-2">
              <JobSwitch job={job} actions={actions} />
              <JobMenu job={job} actions={actions} />
            </span>
          </div>
        </article>
      );
    })}
  </div>
);

export default JobGrid;
