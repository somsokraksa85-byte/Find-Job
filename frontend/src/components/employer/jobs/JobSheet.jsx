import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Banknote, Bookmark, Briefcase, CalendarClock, Copy, ExternalLink, Eye, GraduationCap, Link2, MapPin, Pencil, Trash2, TrendingUp, Users } from "lucide-react";
import StatusBadge from "@/components/common/StatusBadge";
import { JobImage, JobSwitch } from "@/components/jobs/manage/JobParts";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { jobStatus, levelLabel, salaryText, shortDay } from "@/lib/jobs";
import { copyJobLink } from "@/lib/share";
import { APPLICATION_STATUS, JOB_STATUS } from "@/lib/status";

const Section = ({ title, children }) => (
  <section className="px-5 sm:px-6 py-5 border-t border-slate-200">
    <h3 className="mb-3 font-bold text-slate-900">{title}</h3>
    {children}
  </section>
);

const Number = ({ icon: Icon, value, label }) => (
  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
    <Icon className="size-4 text-blue-600" />
    <p className="mt-2 text-xl font-bold leading-none text-slate-900 tabular-nums">{value}</p>
    <p className="mt-1.5 text-xs text-slate-600">{label}</p>
  </div>
);

const Fact = ({ icon: Icon, label, children }) =>
  children ? (
    <div className="flex items-start gap-3">
      <Icon className="size-4 mt-1 shrink-0 text-slate-400" />
      <div className="min-w-0">
        <dt className="text-xs text-slate-500">{label}</dt>
        <dd className="text-sm font-semibold text-slate-800 break-words">{children}</dd>
      </div>
    </div>
  ) : null;

const Text = ({ title, children }) =>
  children ? (
    <Section title={title}>
      <p className="text-sm leading-relaxed text-slate-600 whitespace-pre-line break-words">{children}</p>
    </Section>
  ) : null;

const Body = ({ job, actions, applicationsPath }) => {
  const status = jobStatus(job);
  const open = status === "published";
  const people = job.applications_count || 0;
  const applicants = (step) => `${applicationsPath}?q=${encodeURIComponent(job.title)}${step ? `&show=${step}` : ""}`;
  const steps = Object.keys(APPLICATION_STATUS).filter((step) => job.steps?.[step]);

  return (
    <>
      <header className="p-5 sm:p-6 pr-14">
        <div className="flex items-start gap-4">
          <JobImage job={job} className="size-14" />
          <div className="min-w-0 flex-1">
            <SheetTitle className="text-xl font-bold leading-snug break-words">{job.title}</SheetTitle>
            <SheetDescription className="mt-1">{[job.category?.name, job.job_type?.name].filter(Boolean).join(" · ")}</SheetDescription>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 mt-4">
          <StatusBadge map={JOB_STATUS} status={status} />
          <JobSwitch job={job} actions={actions} />
        </div>
      </header>

      <Section title="លទ្ធផល">
        <div className="grid grid-cols-3 gap-2">
          <Number icon={Eye} value={job.views || 0} label="អ្នកបានមើល" />
          <Number icon={Bookmark} value={job.saved_count || 0} label="អ្នករក្សាទុក" />
          <Number icon={Users} value={people} label="អ្នកដាក់ពាក្យ" />
        </div>
      </Section>

      <Section title="បេក្ខជនតាមជំហាន">
        {people ? (
          <>
            <ul className="space-y-1">
              {steps.map((step) => (
                <li key={step}>
                  <Link to={applicants(step)} className="flex items-center gap-3 min-h-10 px-2 -mx-2 rounded-lg hover:bg-slate-50">
                    <span className="w-28 shrink-0 text-sm text-slate-700">{APPLICATION_STATUS[step].label}</span>
                    <span className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden" aria-hidden="true">
                      <span className="block h-full rounded-full bg-blue-600" style={{ width: `${(job.steps[step] / people) * 100}%` }} />
                    </span>
                    <span className="w-8 text-right text-sm font-bold text-slate-900 tabular-nums">{job.steps[step]}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Button asChild variant="outline" className="w-full h-11 mt-3 rounded-xl">
              <Link to={applicants()}>
                <Users /> មើលបេក្ខជនទាំងអស់
              </Link>
            </Button>
          </>
        ) : (
          <p className="text-sm text-slate-600">
            {open ? "មិនទាន់មានបេក្ខជន។ ចម្លងតំណ ហើយចែករំលែកលើបណ្តាញសង្គម។" : "មិនមានបេក្ខជនទេ។"}
          </p>
        )}
      </Section>

      <Section title="ព័ត៌មានការងារ">
        <dl className="grid grid-cols-2 gap-4">
          <Fact icon={Banknote} label="ប្រាក់ខែ">{salaryText(job)}</Fact>
          <Fact icon={MapPin} label="ទីតាំង">{job.location}</Fact>
          <Fact icon={CalendarClock} label="ថ្ងៃផុតកំណត់">{shortDay(job)}</Fact>
          <Fact icon={Briefcase} label="ចំនួនជ្រើសរើស">{`${job.vacancies || 1} នាក់`}</Fact>
          <Fact icon={TrendingUp} label="បទពិសោធន៍">{levelLabel(job.experience_level)}</Fact>
          <Fact icon={GraduationCap} label="កម្រិតសិក្សា">{job.education}</Fact>
        </dl>
        {job.skills?.length > 0 && (
          <ul className="flex flex-wrap gap-2 mt-4">
            {job.skills.map((skill) => (
              <li key={skill.id} className="h-8 px-3 inline-flex items-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700">
                {skill.name}
              </li>
            ))}
          </ul>
        )}
      </Section>
      <Text title="ការពិពណ៌នា">{job.description}</Text>
      <Text title="ភារកិច្ច">{job.responsibilities}</Text>
      <Text title="លក្ខខណ្ឌ">{job.requirements}</Text>

      <footer className="sticky bottom-0 mt-auto flex gap-2 p-4 bg-white border-t border-slate-200">
        <Button className="flex-1 h-11 rounded-xl" onClick={() => actions.edit(job)}>
          <Pencil /> កែប្រែ
        </Button>
        {open && (
          <>
            <Button variant="outline" className="size-11 rounded-xl" aria-label="ចម្លងតំណ" title="ចម្លងតំណ" onClick={() => copyJobLink(job.id)}>
              <Link2 />
            </Button>
            <Button asChild variant="outline" className="size-11 rounded-xl">
              <Link to={`/jobs/${job.id}`} target="_blank" aria-label="មើលលើគេហទំព័រ" title="មើលលើគេហទំព័រ">
                <ExternalLink />
              </Link>
            </Button>
          </>
        )}
        <Button variant="outline" className="size-11 rounded-xl" aria-label="ចម្លងជាការងារថ្មី" title="ចម្លងជាការងារថ្មី" onClick={() => actions.duplicate(job)}>
          <Copy />
        </Button>
        <Button variant="destructive" className="size-11 rounded-xl" aria-label="លុប" title="លុប" onClick={() => actions.remove([job])}>
          <Trash2 />
        </Button>
      </footer>
    </>
  );
};

/** Everything about one job, from the side. `job` is empty while it is closed. */
const JobSheet = ({ job, actions, applicationsPath, onClose }) => {
  // Keeps the text while the panel slides away
  const [last, setLast] = useState(job);
  useEffect(() => {
    if (job) setLast(job);
  }, [job]);
  const shown = job || last;

  return (
    <Sheet open={Boolean(job)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full! sm:max-w-lg! gap-0 overflow-y-auto [&>[data-slot=sheet-close]]:z-20">
        {shown && <Body job={shown} actions={actions} applicationsPath={applicationsPath} />}
      </SheetContent>
    </Sheet>
  );
};

export default JobSheet;
