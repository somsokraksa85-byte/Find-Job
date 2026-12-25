import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Banknote, Building2, ChevronRight } from "lucide-react";
import Mascot from "@/components/common/Mascot";
import { JobImage } from "@/components/jobs/manage/JobParts";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { daysLeft, isExpiring, salaryText } from "@/lib/jobs";
import { jobs as jobsApi } from "@/services/api";

const SHOWN = 4;
// Going back to a category shows it at once
const cache = new Map();

/** From the lowest to the highest monthly pay of these jobs */
const payRange = (list) => {
  const pay = list
    .filter((job) => !["hourly", "yearly"].includes(job.salary_type))
    .flatMap((job) => [Number(job.salary_min), Number(job.salary_max)])
    .filter(Boolean);
  return pay.length ? salaryText({ salary_min: Math.min(...pay), salary_max: Math.max(...pay) }) : null;
};

const JobRow = ({ job }) => (
  <Link
    to={`/jobs/${job.id}`}
    className="group flex items-center gap-3 sm:gap-3.5 px-3 max-sm:px-2 py-2.5 sm:py-3 -mx-3 max-sm:-mx-2 rounded-2xl hover:bg-slate-50 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-300"
  >
    <JobImage job={{ company: job.company }} className="size-12" />
    <span className="min-w-0 flex-1">
      <span className="block font-bold text-slate-900 leading-snug max-sm:line-clamp-2 sm:truncate group-hover:text-blue-700">{job.title}</span>
      <span className="block text-sm text-slate-500 truncate">
        {[job.company?.name, job.location].filter(Boolean).join(" · ")}
        {job.job_type && <span className="max-sm:hidden"> · {job.job_type.name}</span>}
      </span>
      <span className="sm:hidden block mt-0.5 text-sm font-bold text-blue-700">{salaryText(job)}</span>
    </span>
    <span className="max-sm:hidden text-right shrink-0">
      <span className="block font-bold text-blue-700">{salaryText(job)}</span>
      <span className={`block text-sm ${isExpiring(job) ? "font-semibold text-amber-700" : "text-slate-500"}`}>
        {daysLeft(job) ? `នៅសល់ ${daysLeft(job)} ថ្ងៃ` : "ថ្ងៃចុងក្រោយ"}
      </span>
    </span>
    <ChevronRight className="size-5 shrink-0 text-slate-400 group-hover:text-blue-700" />
  </Link>
);

/** What one category offers today: pay, companies and the newest jobs */
const CategoryJobs = ({ category }) => {
  const { id, name, english, icon: Icon, color, jobsCount } = category;
  const [list, setList] = useState(() => cache.get(id));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    jobsApi
      .getAll({ category_id: id, per_page: 50 })
      .then((res) => {
        cache.set(id, res.data.data.data);
        if (active) setList(res.data.data.data);
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [id]);

  const range = list && payRange(list);
  const companies = [...new Map((list || []).map((job) => [job.company?.id, job.company])).values()].filter(Boolean);

  return (
    <div className="h-full flex flex-col p-4 md:p-7 bg-white border border-slate-200 rounded-3xl animate-in fade-in-0 slide-in-from-bottom-2 duration-300">
      <div className="flex items-center gap-3 md:gap-4">
        <span className={`size-12 md:size-16 shrink-0 grid place-items-center rounded-2xl ${color}`}>
          <Icon className="size-6 md:size-8" />
        </span>
        <div className="min-w-0">
          <h3 className="text-lg md:text-2xl font-bold text-slate-900">{name}</h3>
          {english && <p className="text-slate-500 truncate">{english}</p>}
        </div>
      </div>

      {list?.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-3 md:mt-4 text-sm text-slate-700">
          {range && (
            <span className="inline-flex items-center gap-2">
              <Banknote className="size-5 text-emerald-600" /> {range} / ខែ
            </span>
          )}
          <span className="inline-flex items-center gap-2">
            <Building2 className="size-5 text-slate-400" /> {companies.length} ក្រុមហ៊ុន
            <span className="flex -space-x-2" aria-hidden="true">
              {companies.slice(0, 4).map((company) => (
                <JobImage key={company.id} job={{ company }} className="size-7 ring-2 ring-white" />
              ))}
            </span>
          </span>
        </div>
      )}

      <div className="flex-1 mt-3 pt-2 md:mt-4 md:pt-3 border-t border-slate-100">
        {!list && !failed && [1, 2].map((key) => <Skeleton key={key} className="h-16 my-2 rounded-2xl" />)}
        {!list && failed && <p className="py-8 text-center text-slate-600">មិនអាចទាញយកការងារបានទេ សូមចុចប៊ូតុងខាងក្រោម</p>}
        {list?.length === 0 && (
          <div className="py-6 text-center text-slate-600">
            <Mascot mood="sleepy" className="size-24 mx-auto mb-3" />
            មិនទាន់មានការងារក្នុងប្រភេទនេះទេ
          </div>
        )}
        {list?.slice(0, SHOWN).map((job) => (
          <JobRow key={job.id} job={job} />
        ))}
      </div>

      <Button asChild size="xl" className="mt-3 md:mt-4 w-full sm:w-auto sm:self-start">
        <Link to={list?.length === 0 ? "/jobs" : `/jobs?category=${id}`}>
          {list?.length === 0 ? "មើលការងារផ្សេងទៀត" : `មើលទាំង ${list?.length || jobsCount} ការងារ`} <ArrowRight />
        </Link>
      </Button>
    </div>
  );
};

export default CategoryJobs;
