import React from "react";
import { Link } from "react-router-dom";
import { Banknote, BookmarkX, Briefcase, CalendarClock, CircleCheck, MapPin } from "lucide-react";
import { JobImage } from "@/components/jobs/manage/JobParts";
import { Button } from "@/components/ui/button";
import { daysLeft, jobStatus, salaryText } from "@/lib/jobs";

const Fact = ({ icon: Icon, children }) => (
  <span className="flex items-center gap-2 min-w-0">
    <Icon className="size-4 shrink-0 text-slate-400" /> <span className="truncate">{children}</span>
  </span>
);

/** One saved job: how long it is still open, and if the person applied already */
const SavedJobCard = ({ job, applied, onRemove }) => {
  const open = jobStatus(job) === "published";
  const left = daysLeft(job);
  return (
    <article className="min-w-0 flex flex-col p-5 bg-white border border-slate-200 rounded-2xl hover:border-blue-300 transition-colors">
      <div className="flex items-start gap-3.5">
        <JobImage job={{ company: job.company }} className={`size-12 ${open ? "" : "grayscale opacity-60"}`} />
        <div className="min-w-0 flex-1">
          <h2 className="font-bold leading-snug text-slate-900 line-clamp-2">
            {open ? (
              <Link to={`/jobs/${job.id}`} className="hover:text-blue-700">
                {job.title}
              </Link>
            ) : (
              job.title
            )}
          </h2>
          <Link to={`/companies/${job.company?.id}`} className="block text-sm text-slate-500 truncate hover:text-blue-700">
            {job.company?.name}
          </Link>
        </div>
        <Button variant="ghost" className="size-10 -mt-1 -mr-1 rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-700" aria-label={`ឈប់រក្សាទុក ${job.title}`} title="ឈប់រក្សាទុក" onClick={() => onRemove(job)}>
          <BookmarkX />
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 my-4 text-sm text-slate-600">
        <Fact icon={Banknote}>{salaryText(job)}</Fact>
        <Fact icon={MapPin}>{job.location}</Fact>
        <Fact icon={Briefcase}>{job.job_type?.name || "—"}</Fact>
        <span className={open && left <= 7 ? "font-semibold text-amber-700 [&_svg]:text-amber-600" : ""}>
          <Fact icon={CalendarClock}>{!open ? "បិទហើយ" : left ? `នៅសល់ ${left} ថ្ងៃ` : "ថ្ងៃចុងក្រោយ"}</Fact>
        </span>
      </div>
      <div className="mt-auto">
        {applied ? (
          <Button asChild variant="outline" className="w-full h-11 rounded-xl text-emerald-700">
            <Link to="/seeker/applications">
              <CircleCheck /> បានដាក់ពាក្យហើយ
            </Link>
          </Button>
        ) : open ? (
          <Button asChild className="w-full h-11 rounded-xl">
            <Link to={`/jobs/${job.id}`}>មើល និងដាក់ពាក្យ</Link>
          </Button>
        ) : (
          <p className="h-11 grid place-items-center rounded-xl bg-slate-100 text-sm font-semibold text-slate-600">លែងទទួលពាក្យ</p>
        )}
      </div>
    </article>
  );
};

export default SavedJobCard;
