import React from "react";
import { Link } from "react-router-dom";
import { Briefcase } from "lucide-react";
import { CompanyFacts, CompanyRating } from "./CompanyFacts";
import CompanyLogo from "./CompanyLogo";
import FollowButton from "./FollowButton";

/** One line of the list view, with the description */
const CompanyRow = ({ company, followed }) => {
  const open = company.open_jobs_count || 0;
  return (
    <article className="group relative flex items-center gap-5 p-5 bg-white border border-slate-200 rounded-2xl hover:border-blue-300 transition-colors">
      <CompanyLogo company={company} className="size-20" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3">
          <h3 className="min-w-0 text-lg font-bold text-slate-900 truncate group-hover:text-blue-700">
            <Link
              to={`/companies/${company.id}`}
              className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-3 focus-visible:after:ring-inset focus-visible:after:ring-blue-400"
            >
              {company.name}
            </Link>
          </h3>
          <CompanyRating company={company} />
        </div>
        {company.industry && <p className="text-slate-500 truncate">{company.industry}</p>}
        {company.description && <p className="mt-1.5 text-slate-700 line-clamp-1">{company.description}</p>}
        <CompanyFacts company={company} className="mt-2" />
      </div>
      <div className="shrink-0 flex flex-col items-end gap-3">
        <FollowButton company={company} followed={followed} className="relative z-10" />
        {open > 0 && (
          <p className="inline-flex items-center gap-2 font-bold text-blue-700">
            <Briefcase className="size-5" /> {open} ការងារបើក
          </p>
        )}
      </div>
    </article>
  );
};

export default CompanyRow;
