import React from "react";
import { Banknote, Briefcase, CalendarClock, GraduationCap, MapPin, Tag, TrendingUp, Users } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { levelLabel, salaryText, shortDay } from "@/lib/jobs";

const Fact = ({ icon: Icon, children }) =>
  children ? (
    <li className="inline-flex items-center gap-2 min-h-9 px-3 py-1 rounded-lg bg-slate-100 text-sm font-semibold text-slate-700">
      <Icon className="size-4 shrink-0 text-blue-600" /> {children}
    </li>
  ) : null;

/** The whole post as people will read it, before it is online */
const JobPreview = ({ open, onOpenChange, job }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-2xl max-h-[85dvh] overflow-y-auto rounded-3xl p-5 sm:p-8 gap-5">
      {job.image_url && <img src={job.image_url} alt="" className="w-full h-44 sm:h-56 object-cover rounded-2xl" />}
      <div className="pr-8">
        <DialogTitle className="text-2xl font-bold leading-snug">{job.title}</DialogTitle>
        <DialogDescription className="mt-1 text-base font-semibold text-blue-700">{job.company?.name}</DialogDescription>
      </div>
      <ul className="flex flex-wrap gap-2">
        <Fact icon={Banknote}>{salaryText(job)}</Fact>
        <Fact icon={MapPin}>{job.location}</Fact>
        <Fact icon={Briefcase}>{job.job_type?.name}</Fact>
        <Fact icon={Tag}>{job.category?.name}</Fact>
        <Fact icon={TrendingUp}>{levelLabel(job.experience_level)}</Fact>
        <Fact icon={GraduationCap}>{job.education}</Fact>
        <Fact icon={Users}>{`${job.vacancies || 1} នាក់`}</Fact>
        <Fact icon={CalendarClock}>{job.deadline && `ផុតកំណត់ ${shortDay(job)}`}</Fact>
      </ul>
      {[
        ["អំពីតួនាទីនេះ", job.description],
        ["លក្ខខណ្ឌ និងតម្រូវការ", job.requirements],
        ["ភារកិច្ច", job.responsibilities],
      ].map(
        ([title, text]) =>
          text.trim() && (
            <section key={title}>
              <h3 className="text-lg font-bold text-slate-900">{title}</h3>
              <p className="mt-2 whitespace-pre-line break-words leading-relaxed text-slate-600">{text}</p>
            </section>
          ),
      )}
      {job.skills.length > 0 && (
        <section>
          <h3 className="text-lg font-bold text-slate-900">ជំនាញដែលត្រូវការ</h3>
          <ul className="flex flex-wrap gap-2 mt-3">
            {job.skills.map((skill) => (
              <li key={skill.id} className="px-3 py-1.5 rounded-lg bg-blue-50 text-sm font-semibold text-blue-700">
                {skill.name}
              </li>
            ))}
          </ul>
        </section>
      )}
    </DialogContent>
  </Dialog>
);

export default JobPreview;
