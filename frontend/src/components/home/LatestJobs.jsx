import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";
import EmptyState from "@/components/common/EmptyState";
import { JobImage } from "@/components/jobs/manage/JobParts";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { timeAgo } from "@/lib/date";
import { salaryText } from "@/lib/jobs";
import SaveButton from "@/components/jobs/SaveButton";
import SectionHead from "./SectionHead";
import { jobsPath } from "./useJobSearch";

const SHOWN = 8;
const ON_PHONE = 5;
const PLACES = 6;

const LatestRow = ({ job, saved, className = "" }) => (
  <li className={`group relative min-w-0 flex items-center gap-3 sm:gap-3.5 p-3 sm:p-3.5 md:p-4 bg-white border border-slate-200 rounded-2xl hover:border-blue-300 transition-colors ${className}`}>
    <JobImage job={{ company: job.company }} className="size-13" />
    <div className="min-w-0 flex-1">
      <h3 className="font-bold text-slate-900 leading-snug max-sm:line-clamp-2 sm:truncate group-hover:text-blue-700">
        <Link to={`/jobs/${job.id}`} className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-3 focus-visible:after:ring-blue-400">
          {job.title}
        </Link>
      </h3>
      <p className="text-sm text-slate-500 truncate">
        {[job.company?.name, job.location].filter(Boolean).join(" · ")}
        {job.job_type && <span className="max-sm:hidden"> · {job.job_type.name}</span>}
      </p>
      <p className="sm:hidden mt-0.5 text-sm font-bold text-blue-700">{salaryText(job)}</p>
    </div>
    <div className="max-sm:hidden shrink-0 text-right">
      <p className="font-bold text-blue-700">{salaryText(job)}</p>
      <p className="text-sm text-slate-500">{timeAgo(job.created_at)}</p>
    </div>
    <SaveButton job={job} saved={saved} className="relative z-10 -mr-1.5 hover:bg-slate-100" />
  </li>
);

/** The newest jobs, all of them or in one place */
const LatestJobs = ({ jobs, saved, loading }) => {
  const [place, setPlace] = useState("");
  const counts = {};
  jobs.forEach(({ location }) => {
    if (location) counts[location] = (counts[location] || 0) + 1;
  });
  const places = Object.keys(counts)
    .sort((a, b) => counts[b] - counts[a])
    .slice(0, PLACES);
  const shown = jobs.filter((job) => !place || job.location === place).slice(0, SHOWN);

  return (
    <section className="py-8 md:py-20" aria-labelledby="latest-title">
      <div className="page-width">
        <SectionHead id="latest-title" title="ការងារថ្មីៗ" text="ទើបប្រកាស ដាក់ពាក្យមុនគេ" to={jobsPath({ location: place })} link={place ? `ការងារទាំងអស់នៅ${place}` : "មើលការងារទាំងអស់"} />
        {places.length > 1 && (
          <div role="group" aria-label="ទីតាំង" className="flex flex-wrap gap-2 mb-4 sm:mb-5">
            {["", ...places].map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={place === name}
                onClick={() => setPlace(name)}
                className={`h-10 sm:h-11 px-3.5 sm:px-5 inline-flex items-center gap-1.5 sm:gap-2 rounded-full border font-semibold max-sm:text-sm cursor-pointer transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-400 ${
                  place === name ? "border-[#1b1340] bg-[#1b1340] text-white" : "border-slate-200 bg-white text-slate-700 hover:border-blue-300"
                }`}
              >
                {name && <MapPin className={`size-4 ${place === name ? "text-[#ffc629]" : "text-slate-400"}`} />}
                {name || "គ្រប់ទីតាំង"}
              </button>
            ))}
          </div>
        )}
        {loading ? (
          <div className="grid lg:grid-cols-2 gap-3 md:gap-4">
            {Array.from({ length: SHOWN }, (_, key) => (
              <Skeleton key={key} className="h-22 rounded-2xl" />
            ))}
          </div>
        ) : shown.length ? (
          <ul key={place} className="grid lg:grid-cols-2 gap-2.5 md:gap-4 animate-in fade-in-0 slide-in-from-bottom-2 duration-300">
            {shown.map((job, index) => (
              <LatestRow key={job.id} job={job} saved={saved} className={index >= ON_PHONE ? "max-sm:hidden" : ""} />
            ))}
          </ul>
        ) : (
          <EmptyState title="មិនទាន់មានការងារថ្មីទេ" description="សូមត្រឡប់មកមើលម្តងទៀតឆាប់ៗនេះ" />
        )}
        <Button asChild size="xl" className="sm:hidden mt-4 w-full">
          <Link to={jobsPath({ location: place })}>
            មើលការងារទាំងអស់ <ArrowRight />
          </Link>
        </Button>
      </div>
    </section>
  );
};

export default LatestJobs;
