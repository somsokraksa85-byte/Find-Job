import React from "react";
import { Link } from "react-router-dom";
import { Banknote, Briefcase, CalendarDays, GraduationCap, LayoutGrid, MapPin, TrendingUp, Users } from "lucide-react";
import CompanyLogo from "@/components/companies/CompanyLogo";
import JobBadges from "@/components/jobs/JobBadges";
import { categoryView } from "@/lib/categories";
import { timeAgo } from "@/lib/date";
import { levelLabel, salaryText } from "@/lib/jobs";

const Fact = ({ icon: Icon, label, children }) => (
  <div className="flex items-center gap-3.5 min-w-0">
    <span className="max-sm:hidden size-12 shrink-0 grid place-items-center rounded-2xl bg-blue-50 text-blue-700">
      <Icon className="size-5" />
    </span>
    <div className="min-w-0">
      <dt className="flex items-center gap-1.5 text-sm text-slate-500">
        <Icon className="sm:hidden size-4 shrink-0 text-blue-700" /> {label}
      </dt>
      <dd className="font-semibold text-slate-900 break-words">{children}</dd>
    </div>
  </div>
);

/** Cover, title, company and the facts. `actions` are the round buttons beside the logo. */
const JobTop = ({ job, applied, actions }) => {
  const { company } = job;
  return (
    <header className="bg-white border border-slate-200 rounded-3xl overflow-hidden">
      <div className="relative overflow-hidden h-28 sm:h-40 xl:h-48 bg-[#1b1340]">
        {company?.cover_image_url && <img src={company.cover_image_url} alt="" className="absolute inset-0 size-full object-cover" />}
      </div>
      <div className="px-5 md:px-8 pb-6 md:pb-8">
        <div className="flex items-end justify-between gap-3">
          <CompanyLogo company={company || {}} className="relative -mt-8 md:-mt-10 size-20 md:size-24 rounded-2xl! ring-4 ring-white" />
          <div className="flex gap-1 -mr-2">{actions}</div>
        </div>
        <h1 className="mt-4 text-2xl md:text-4xl font-bold leading-snug! text-slate-900 break-words">{job.title}</h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mt-1.5">
          {company && (
            <Link to={`/companies/${company.id}`} className="md:text-lg font-semibold text-blue-700 hover:underline underline-offset-4">
              {company.name}
            </Link>
          )}
          <span className="text-slate-500">{timeAgo(job.created_at)}</span>
          <JobBadges job={job} applied={applied} />
        </div>
        <dl className="grid grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-4 md:gap-y-5 mt-6">
          <Fact icon={Banknote} label="ប្រាក់ខែ">
            {salaryText(job)}
          </Fact>
          <Fact icon={MapPin} label="ទីតាំង">
            {job.location ? (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.location)}`}
                target="_blank"
                rel="noopener noreferrer"
                title="មើលលើ Google Maps"
                className="underline decoration-slate-300 underline-offset-4 hover:text-blue-700"
              >
                {job.location}
              </a>
            ) : (
              "—"
            )}
          </Fact>
          <Fact icon={Briefcase} label="ទម្រង់ការងារ">
            {job.job_type?.name || "ពេញម៉ោង"}
          </Fact>
          {job.experience_level && (
            <Fact icon={TrendingUp} label="បទពិសោធន៍">
              {levelLabel(job.experience_level)}
            </Fact>
          )}
          {job.education && (
            <Fact icon={GraduationCap} label="ការសិក្សា">
              {job.education}
            </Fact>
          )}
          <Fact icon={Users} label="ចំនួនត្រូវការ">
            {job.vacancies || 1} នាក់
          </Fact>
          {job.category && (
            <Fact icon={LayoutGrid} label="ប្រភេទ">
              <Link to={`/jobs?category=${job.category.id}`} className="underline decoration-slate-300 underline-offset-4 hover:text-blue-700">
                {categoryView(job.category).name}
              </Link>
            </Fact>
          )}
          {job.deadline && (
            <Fact icon={CalendarDays} label="ថ្ងៃចុងក្រោយ">
              {String(job.deadline).slice(0, 10).split("-").map(Number).reverse().join("/")}
            </Fact>
          )}
        </dl>
      </div>
    </header>
  );
};

export default JobTop;
