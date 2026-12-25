import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { NavigationMenu as NavMenu } from "radix-ui";
import { ArrowRight, Building2 } from "lucide-react";
import { categories, jobs, jobTypes } from "../../services/api";

// Kept after the first open, so the panel shows at once next time
let cache = null;

const PanelLink = ({ to, className = "", children }) => (
  <NavMenu.Link asChild>
    {/* The state tells the job list to read its filters again if it is already open */}
    <Link
      to={to}
      state={{ quickSearch: to }}
      className={`rounded-xl outline-none hover:bg-blue-50 focus-visible:ring-3 focus-visible:ring-ring/50 ${className}`}
    >
      {children}
    </Link>
  </NavMenu.Link>
);

/** Full-width panel under "ការងារ" in the navbar */
const JobsMenuPanel = () => {
  const [data, setData] = useState(cache);

  useEffect(() => {
    let active = true;
    Promise.all([categories.getAll(), jobTypes.getAll(), jobs.getLatest()])
      .then(([categoriesRes, typesRes, latestRes]) => {
        cache = {
          categories: categoriesRes.data?.data || [],
          types: typesRes.data?.data || [],
          latest: (latestRes.data?.data || []).slice(0, 3),
        };
        if (active) setData(cache);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="page-width py-8 grid grid-cols-[2fr_1fr] lg:grid-cols-[2fr_1fr_1.4fr] gap-8 min-h-72 text-slate-900">
      <section>
        <h2 className="px-3 mb-2 text-sm font-semibold text-slate-500">ប្រភេទការងារ</h2>
        <ul className="grid lg:grid-cols-2 gap-x-4">
          {(data?.categories || []).map((category) => (
            <li key={category.id}>
              <PanelLink
                to={`/jobs?category=${category.id}`}
                className="flex items-center justify-between gap-3 px-3 py-2.5 text-[15px] font-semibold"
              >
                <span className="truncate">{category.name}</span>
                <span className="text-sm font-normal text-slate-500">{category.jobs_count || 0}</span>
              </PanelLink>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="px-3 mb-2 text-sm font-semibold text-slate-500">ប្រភេទកិច្ចសន្យា</h2>
        <ul>
          {(data?.types || []).map((type) => (
            <li key={type.id}>
              <PanelLink to={`/jobs?job_type=${type.id}`} className="block px-3 py-2.5 text-[15px] font-semibold">
                {type.name}
              </PanelLink>
            </li>
          ))}
        </ul>
      </section>

      <section className="hidden lg:flex flex-col">
        <h2 className="px-3 mb-2 text-sm font-semibold text-slate-500">ការងារថ្មីៗ</h2>
        <ul>
          {(data?.latest || []).map((job) => (
            <li key={job.id}>
              <PanelLink to={`/jobs/${job.id}`} className="flex items-center gap-3 px-3 py-2.5">
                <span className="w-11 h-11 rounded-lg border border-slate-200 bg-white flex items-center justify-center overflow-hidden shrink-0">
                  {job.company?.logo_url ? (
                    <img src={job.company.logo_url} alt="" className="w-full h-full object-contain" />
                  ) : (
                    <Building2 className="w-5 h-5 text-blue-600" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold truncate">{job.title}</span>
                  <span className="block text-sm text-slate-500 truncate">
                    {job.company?.name} · {job.location}
                  </span>
                </span>
              </PanelLink>
            </li>
          ))}
        </ul>
        {data && data.latest.length === 0 && (
          <p className="px-3 text-sm text-slate-500">មិនទាន់មានការងារថ្មីទេ</p>
        )}
      </section>

      <PanelLink
        to="/jobs"
        className="col-span-full justify-self-start inline-flex items-center gap-2 px-3 py-2 font-bold text-blue-600"
      >
        មើលការងារទាំងអស់ <ArrowRight className="w-4 h-4" />
      </PanelLink>
    </div>
  );
};

export default JobsMenuPanel;
