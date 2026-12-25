import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight } from "lucide-react";
import { CompanyFacts } from "@/components/companies/CompanyFacts";
import CompanyLogo from "@/components/companies/CompanyLogo";
import FollowButton from "@/components/companies/FollowButton";
import { salaryText } from "@/lib/jobs";

const SHOWN = 3;

/** The company of the job, and its other open jobs */
const JobCompany = ({ company, jobs, followed }) => (
  <section aria-label="ក្រុមហ៊ុន" className="p-5 md:p-8 bg-white border border-slate-200 rounded-3xl">
    <Link to={`/companies/${company.id}`} className="group flex items-center gap-4 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-blue-400">
      <CompanyLogo company={company} className="size-16" />
      <span className="min-w-0">
        <span className="block text-lg font-bold text-slate-900 break-words group-hover:text-blue-700">{company.name}</span>
        {company.industry && <span className="block text-slate-500">{company.industry}</span>}
      </span>
    </Link>
    <CompanyFacts company={company} className="mt-4 empty:hidden" />
    {company.description && <p className="mt-3 leading-relaxed text-slate-700 line-clamp-3">{company.description}</p>}
    <div className="flex flex-wrap gap-2.5 mt-4">
      <FollowButton company={company} followed={followed} className="h-11! text-base!" />
      <Link
        to={`/companies/${company.id}`}
        className="h-11 px-4 inline-flex items-center gap-1.5 rounded-full bg-slate-100 font-bold text-slate-800 hover:bg-slate-200 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-400"
      >
        មើលក្រុមហ៊ុន <ArrowRight className="size-4" />
      </Link>
    </div>
    {jobs.length > 0 && (
      <div className="mt-5 pt-5 border-t border-slate-200">
        <h3 className="font-bold text-slate-900">ការងារផ្សេងនៅទីនេះ</h3>
        <ul className="grid md:grid-cols-2 xl:grid-cols-3 gap-x-4 -mx-3 mt-1.5">
          {jobs.slice(0, SHOWN).map((job) => (
            <li key={job.id}>
              <Link to={`/jobs/${job.id}`} className="group flex items-center gap-2 px-3 py-2.5 rounded-xl hover:bg-slate-50 outline-none focus-visible:ring-3 focus-visible:ring-blue-400">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-slate-900 break-words group-hover:text-blue-700">{job.title}</span>
                  <span className="block text-sm text-slate-600">{salaryText(job)}</span>
                </span>
                <ChevronRight className="size-5 shrink-0 text-slate-400" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    )}
  </section>
);

export default JobCompany;
