import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Check, ChevronDown, FileText, X } from "lucide-react";
import InterviewNote from "@/components/common/InterviewNote";
import StatusBadge from "@/components/common/StatusBadge";
import { JobImage } from "@/components/jobs/manage/JobParts";
import MessageEmployerButton from "@/components/jobs/MessageEmployerButton";
import { Button } from "@/components/ui/button";
import { dayLabel } from "@/lib/date";
import { nextInterview } from "@/lib/interviews";
import { jobStatus, salaryText } from "@/lib/jobs";
import { APPLICATION_STATUS } from "@/lib/status";

const STEPS = ["pending", "reviewing", "shortlisted", "interview", "accepted"];
const SHORT = ["បានផ្ញើ", "ពិនិត្យ", "ជ្រើសរើស", "សម្ភាសន៍", "ទទួលយក"];
/** The same words as companies see, but kinder when it did not work */
export const SEEKER_STATUS = { ...APPLICATION_STATUS, rejected: { ...APPLICATION_STATUS.rejected, label: "មិនបានជ្រើសរើស" } };
export const NEXT = {
  pending: "ក្រុមហ៊ុននឹងពិនិត្យពាក្យសុំរបស់អ្នក",
  reviewing: "ក្រុមហ៊ុនកំពុងអានពាក្យសុំរបស់អ្នក",
  shortlisted: "ល្អណាស់! អ្នកស្ថិតក្នុងចំណោមបេក្ខជនល្អបំផុត",
  interview: "ត្រៀមខ្លួនសម្រាប់សម្ភាសន៍",
  accepted: "អបអរសាទរ! ក្រុមហ៊ុនបានជ្រើសរើសអ្នក",
  rejected: "លើកនេះមិនបានទេ ប៉ុន្តែមានការងារផ្សេងទៀតរង់ចាំអ្នក",
};

const Progress = ({ status }) => {
  const at = STEPS.indexOf(status);
  if (at < 0) return null;
  return (
    <ol className="grid grid-cols-5 mt-5" aria-label={`ជំហានទី ${at + 1} ក្នុងចំណោម 5`}>
      {STEPS.map((step, index) => (
        <li key={step} className="relative flex flex-col items-center gap-1.5 text-center">
          {index > 0 && <span aria-hidden="true" className={`absolute top-3 right-1/2 w-full h-0.5 ${index <= at ? "bg-emerald-500" : "bg-slate-200"}`} />}
          <span
            aria-hidden="true"
            className={`relative z-10 size-6 grid place-items-center rounded-full border-2 ${
              index <= at ? "bg-emerald-500 border-emerald-500 text-white" : "bg-white border-slate-200"
            } ${index === at ? "ring-4 ring-emerald-100" : ""}`}
          >
            {index <= at && <Check className="size-3.5" strokeWidth={3} />}
          </span>
          <span className={`text-[11px] sm:text-xs ${index === at ? "font-bold text-slate-900" : "text-slate-500"}`}>{SHORT[index]}</span>
        </li>
      ))}
    </ol>
  );
};

/** One application: how far it is, the interview, and what was sent */
const ApplicationCard = ({ app, onWithdraw }) => {
  const [open, setOpen] = useState(false);
  const { job } = app;
  const online = job && jobStatus(job) === "published";
  const over = app.status === "rejected";

  return (
    <article className="min-w-0 flex flex-col p-5 bg-white border border-slate-200 rounded-2xl">
      <div className="flex items-start gap-3.5">
        <JobImage job={{ company: job?.company }} className={`size-12 ${over ? "grayscale opacity-60" : ""}`} />
        <div className="min-w-0 flex-1">
          <h2 className="font-bold leading-snug text-slate-900 line-clamp-2">
            {online ? (
              <Link to={`/jobs/${job.id}`} className="hover:text-blue-700">
                {job.title}
              </Link>
            ) : (
              job?.title
            )}
          </h2>
          <p className="text-sm text-slate-500 truncate">{job?.company?.name}</p>
        </div>
        <StatusBadge map={SEEKER_STATUS} status={app.status} />
      </div>

      <Progress status={app.status} />
      <p className="flex items-start gap-2 mt-4 text-sm text-slate-600">
        {over && <X className="size-5 shrink-0 text-rose-500" />} {NEXT[app.status]}
      </p>
      <InterviewNote interview={nextInterview(app)} />

      {open && (
        <dl className="mt-4 p-4 space-y-3 rounded-xl bg-slate-50 text-sm [&_dt]:text-slate-500 [&_dd]:mt-0.5 [&_dd]:text-slate-800 [&_dd]:break-words">
          <div>
            <dt>ការងារ</dt>
            <dd>{[job?.location, job?.job_type?.name, job && salaryText(job)].filter(Boolean).join(" · ")}</dd>
          </div>
          <div>
            <dt>CV ដែលបានផ្ញើ</dt>
            <dd>
              {app.resume?.file_url ? (
                <a href={app.resume.file_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:underline">
                  <FileText className="size-4" /> {app.resume.title}
                </a>
              ) : (
                app.resume?.title || "មិនបានភ្ជាប់ CV"
              )}
            </dd>
          </div>
          <div>
            <dt>លិខិតរបស់អ្នក</dt>
            <dd className="whitespace-pre-line leading-relaxed">{app.cover_letter || "មិនបានសរសេរ"}</dd>
          </div>
        </dl>
      )}

      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 text-sm text-slate-500">
          ដាក់ពាក្យ {dayLabel(app.applied_at)}
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="shrink-0 min-h-10 inline-flex items-center gap-1 font-semibold text-blue-700 cursor-pointer">
            លម្អិត <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
        </div>
        <div className="flex gap-2 mt-1">
          <MessageEmployerButton
            job={job}
            label="ផ្ញើសារ"
            className="flex-1 h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-50 text-sm font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
          />
          {["pending", "reviewing"].includes(app.status) && (
            <Button variant="ghost" className="h-11 px-4 rounded-xl text-slate-600 hover:bg-rose-50 hover:text-rose-700" onClick={() => onWithdraw(app)}>
              ដកពាក្យ
            </Button>
          )}
        </div>
      </div>
    </article>
  );
};

export default ApplicationCard;
