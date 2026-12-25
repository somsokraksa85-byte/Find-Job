import React from "react";
import { MapPin, Star, Users } from "lucide-react";

/** City and number of staff */
export const CompanyFacts = ({ company, className = "" }) => {
  const place = company.city || company.province;
  return (
    <div className={`flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-600 ${className}`}>
      {place && (
        <span className="inline-flex items-center gap-2">
          <MapPin className="size-4 text-slate-400" /> {place}
        </span>
      )}
      {company.company_size && (
        <span className="inline-flex items-center gap-2">
          <Users className="size-4 text-slate-400" /> {company.company_size} នាក់
        </span>
      )}
    </div>
  );
};

/** Average of the reviews. Nothing before the first review. */
export const CompanyRating = ({ company }) => {
  const rating = Number(company.average_rating) || 0;
  if (!rating) return null;
  return (
    <span className="inline-flex items-center gap-1.5 font-bold text-slate-900" aria-label={`ពិន្ទុ ${rating.toFixed(1)}`}>
      <Star className="size-5 fill-amber-400 text-amber-400" /> {rating.toFixed(1)}
      {company.reviews_count > 0 && <span className="text-sm font-normal text-slate-500">({company.reviews_count})</span>}
    </span>
  );
};
