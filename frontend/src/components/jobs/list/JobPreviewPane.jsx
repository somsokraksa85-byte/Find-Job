import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Banknote, Briefcase, CalendarClock, CircleCheck, GraduationCap, MapPin, Share2, TrendingUp, Users } from "lucide-react";
import JobBadges from "@/components/jobs/JobBadges";
import { JobImage } from "@/components/jobs/manage/JobParts";
import SaveButton from "@/components/jobs/SaveButton";
import { Button } from "@/components/ui/button";
import { daysLeft, levelLabel, salaryText } from "@/lib/jobs";
import { copyJobLink } from "@/lib/share";

const Fact = ({ icon: Icon, label, children }) => (
  <div className="flex items-center gap-3 min-w-0">
    <span className="size-10 shrink-0 grid place-items-center rounded-xl bg-blue-50 text-blue-700">
      <Icon className="size-5" />
    </span>
    <div className="min-w-0">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="font-semibold text-slate-900 break-words">{children}</dd>
    </div>
  </div>
);

const Text = ({ title, children }) =>
  children ? (
    <section className="mt-7">
      <h3 className="mb-2 font-bold text-slate-900">{title}</h3>
      <p className="leading-relaxed text-slate-700 whitespace-pre-line break-words">{children}</p>
    </section>
  ) : null;

/** The chosen job beside the list. It uses what the list already has, so it shows at once. */
const JobPreviewPane = ({ job, saved, applied }) => {
  const box = useRef(null);
  useEffect(() => {
    box.current?.scrollTo(0, 0);
  }, [job.id]);
  const { company } = job;
  const left = daysLeft(job);
  const cover = job.image_url || company?.cover_image_url;

  return (
    <article className="h-full flex flex-col bg-white border border-slate-200 rounded-3xl overflow-hidden" aria-label={job.title}>
      <div ref={box} tabIndex={0} className="flex-1 min-h-0 overflow-y-auto outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-blue-300">
        <div key={job.id} className="animate-in fade-in-0 duration-300">
          <div className="h-32 xl:h-40 bg-[#1b1340]">{cover && <img src={cover} alt="" className="size-full object-cover" />}</div>
          <div className="px-6 xl:px-8 pb-8">
            <div className="flex items-end justify-between gap-3 -mt-9">
              <JobImage job={{ company }} className="size-18 ring-4 ring-white" />
              <div className="flex gap-1 translate-y-2.5">
                <SaveButton job={job} saved={saved} className="hover:bg-slate-100" />
                <button type="button" onClick={() => copyJobLink(job.id)} aria-label="ចម្លងតំណ" title="ចម្លងតំណ" className="size-11 grid place-items-center rounded-full text-slate-600 hover:bg-slate-100 cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-blue-400">
                  <Share2 className="size-5" />
                </button>
              </div>
            </div>
            <h2 className="mt-3 text-2xl font-bold leading-snug text-slate-900 break-words">{job.title}</h2>
            <div className="flex flex-wrap items-center gap-3 mt-1">
              <Link to={`/companies/${company?.id}`} className="font-semibold text-blue-700 hover:underline underline-offset-4">
                {company?.name}
              </Link>
              <JobBadges job={job} applied={applied} />
            </div>

            <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-4 mt-6">
              <Fact icon={Banknote} label="ប្រាក់ខែ">{salaryText(job)}</Fact>
              <Fact icon={MapPin} label="ទីតាំង">{job.location || "—"}</Fact>
              <Fact icon={Briefcase} label="ទម្រង់ការងារ">{job.job_type?.name || "—"}</Fact>
              <Fact icon={CalendarClock} label="ថ្ងៃផុតកំណត់">
                <span className={left <= 7 ? "text-amber-700" : ""}>{left ? `នៅសល់ ${left} ថ្ងៃ` : "ថ្ងៃចុងក្រោយ"}</span>
              </Fact>
              {job.experience_level && <Fact icon={TrendingUp} label="បទពិសោធន៍">{levelLabel(job.experience_level)}</Fact>}
              {job.education && <Fact icon={GraduationCap} label="ការសិក្សា">{job.education}</Fact>}
              {job.vacancies > 0 && <Fact icon={Users} label="ចំនួនត្រូវការ">{job.vacancies} នាក់</Fact>}
            </dl>

            {job.skills?.length > 0 && (
              <section className="mt-7">
                <h3 className="mb-2.5 font-bold text-slate-900">ជំនាញ</h3>
                <ul className="flex flex-wrap gap-2">
                  {job.skills.map((skill) => (
                    <li key={skill.id} className="h-9 px-3.5 inline-flex items-center rounded-full bg-slate-100 text-sm font-semibold text-slate-700">
                      {skill.name}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <Text title="អំពីការងារ">{job.description}</Text>
            <Text title="ការទទួលខុសត្រូវ">{job.responsibilities}</Text>
            <Text title="លក្ខខណ្ឌ">{job.requirements}</Text>
          </div>
        </div>
      </div>

      <div className="flex gap-3 p-4 xl:px-8 border-t border-slate-200">
        {applied ? (
          <Button asChild size="xl" variant="outline" className="flex-1 text-emerald-700">
            <Link to="/seeker/applications">
              <CircleCheck /> បានដាក់ពាក្យហើយ
            </Link>
          </Button>
        ) : (
          // Companies and admins cannot apply
          saved.can && (
            <Button asChild size="xl" className="flex-1">
              <Link to={`/jobs/${job.id}?apply=1`}>ដាក់ពាក្យឥឡូវនេះ</Link>
            </Button>
          )
        )}
        <Button asChild size="xl" variant="outline" className={saved.can ? "" : "flex-1"}>
          <Link to={`/jobs/${job.id}`}>
            មើលពេញ <ArrowUpRight />
          </Link>
        </Button>
      </div>
    </article>
  );
};

export default JobPreviewPane;
