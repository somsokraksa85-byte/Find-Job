import React from "react";
import { Link } from "react-router-dom";
import { Building2, Flag, Heart, MapPin, Pencil, Share2, Star, Users } from "lucide-react";
import MessageEmployerButton from "@/components/jobs/MessageEmployerButton";
import CompanyLogo from "../CompanyLogo";
import FollowButton from "../FollowButton";

const action =
  "h-12 px-5 max-sm:px-3 whitespace-nowrap [&_svg]:shrink-0 inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white font-bold text-slate-800 hover:border-blue-300 hover:text-blue-700 cursor-pointer transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-400";

const Fact = ({ icon: Icon, children, iconClass = "text-slate-400" }) => (
  <span className="inline-flex items-center gap-2">
    <Icon className={`size-5 shrink-0 ${iconClass}`} /> {children}
  </span>
);

/** Cover, logo, name and what a visitor can do here */
const CompanyTop = ({ company, followed, followers, isOwner, onShare, onReport }) => {
  const place = company.city || company.province;
  const rating = Number(company.average_rating) || 0;
  return (
    <header className="bg-white border border-slate-200 rounded-3xl overflow-hidden">
      <div className="relative overflow-hidden h-36 sm:h-52 lg:h-64 2xl:h-80 grid place-items-center bg-[#1b1340]">
        {company.cover_image_url ? (
          <img src={company.cover_image_url} alt="" className="absolute inset-0 size-full object-cover" />
        ) : (
          <Building2 className="size-20 text-white/15" aria-hidden="true" />
        )}
      </div>
      <div className="px-5 md:px-8 pb-6 md:pb-8 lg:flex lg:items-end lg:gap-8">
        <div className="flex-1 min-w-0 md:flex md:gap-6">
          <CompanyLogo company={company} className="relative -mt-12 md:-mt-14 size-24 md:size-32 rounded-3xl! ring-4 ring-white" />
          <div className="min-w-0 pt-4">
            <h1 className="text-2xl md:text-4xl font-bold leading-snug! text-slate-900 break-words">{company.name}</h1>
            {company.industry && <p className="md:text-lg text-slate-600">{company.industry}</p>}
            <div className="flex flex-wrap gap-x-6 gap-y-2 mt-3 text-slate-700">
              {rating > 0 && (
                <Fact icon={Star} iconClass="fill-amber-400 text-amber-400">
                  <b className="text-slate-900">{rating.toFixed(1)}</b> ({company.total_reviews} មតិ)
                </Fact>
              )}
              {place && <Fact icon={MapPin}>{place}</Fact>}
              {company.company_size && <Fact icon={Users}>{company.company_size} នាក់</Fact>}
              {followers > 0 && <Fact icon={Heart}>{followers} អ្នកតាមដាន</Fact>}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 mt-5">
          {isOwner && (
            <Link to="/employer/company" className={`${action} max-sm:col-span-2`}>
              <Pencil className="size-4" /> កែប្រែទំព័រ
            </Link>
          )}
          <FollowButton company={company} followed={followed} className="h-12! px-5! text-base! justify-center" />
          <MessageEmployerButton job={{ company }} label="ផ្ញើសារ" className={action} />
          <button type="button" aria-label="ចែករំលែក" title="ចែករំលែក" onClick={onShare} className={`${action} sm:w-12 sm:px-0!`}>
            <Share2 className="size-5" /> <span className="sm:hidden">ចែករំលែក</span>
          </button>
          {onReport && (
            <button type="button" aria-label="រាយការណ៍ក្រុមហ៊ុន" title="រាយការណ៍" onClick={onReport} className={`${action} sm:w-12 sm:px-0!`}>
              <Flag className="size-5" /> <span className="sm:hidden">រាយការណ៍</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default CompanyTop;
