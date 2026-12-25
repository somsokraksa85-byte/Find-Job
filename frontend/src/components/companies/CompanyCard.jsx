import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Briefcase, Building2 } from "lucide-react";
import { CompanyFacts, CompanyRating } from "./CompanyFacts";
import CompanyLogo from "./CompanyLogo";
import FollowButton from "./FollowButton";

/** The whole card opens the company. followed: from useFollowedCompanies, leave it out for no button. */
const CompanyCard = ({ company, followed }) => {
  const open = company.open_jobs_count || 0;
  return (
    <article className="group relative h-full flex flex-col bg-white border border-slate-200 rounded-3xl overflow-hidden hover:border-blue-300 transition-colors focus-within:border-blue-300">
      <div className="relative h-28 md:h-32 grid place-items-center bg-[#1b1340] overflow-hidden">
        {company.cover_image_url ? (
          <img src={company.cover_image_url} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <Building2 className="size-14 text-white/15" aria-hidden="true" />
        )}
      </div>
      <div className="flex-1 flex flex-col px-5 pb-5">
        <div className="flex items-end justify-between gap-3 mb-3">
          <CompanyLogo company={company} className="relative -mt-5 size-18 ring-4 ring-white" />
          <FollowButton company={company} followed={followed} className="relative z-10" />
        </div>
        <div className="flex items-center justify-between gap-3">
          <h3 className="min-w-0 text-lg font-bold text-slate-900 truncate group-hover:text-blue-700">
            <Link
              to={`/companies/${company.id}`}
              className="outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:ring-3 focus-visible:after:ring-inset focus-visible:after:ring-blue-400"
            >
              {company.name}
            </Link>
          </h3>
          <CompanyRating company={company} />
        </div>
        {company.industry && <p className="text-slate-500 truncate">{company.industry}</p>}
        <CompanyFacts company={company} className="mt-3 mb-5" />
        <p className={`flex items-center justify-between gap-2 mt-auto h-12 px-4 rounded-xl font-bold ${open ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-600"}`}>
          <span className="inline-flex items-center gap-2">
            <Briefcase className="size-5" /> {open ? `${open} ការងារបើក` : "មើលក្រុមហ៊ុន"}
          </span>
          <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
        </p>
      </div>
    </article>
  );
};

export default CompanyCard;
