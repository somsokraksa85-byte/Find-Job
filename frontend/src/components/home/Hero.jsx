import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import CountUp from "@/components/CountUp";
import DotGrid from "@/components/DotGrid";
import { JobImage } from "@/components/jobs/manage/JobParts";
import Hero3D from "@/components/three/Hero3D";
import { useAuth } from "@/context/AuthContext";
import { jobTypes } from "@/services/api";
import { FloatingJobs, JobStrip } from "./HeroJobs";
import HeroSearch from "./HeroSearch";

const TYPE_NAMES = { Remote: "ធ្វើការពីផ្ទះ", "Part-time": "ក្រៅម៉ោង", Internship: "កម្មសិក្សា", Freelance: "Freelance" };

/** One tap to the job list. Kinds of work without a job today are left out. */
const QuickFilters = () => {
  const [types, setTypes] = useState([]);
  useEffect(() => {
    jobTypes
      .getAll()
      .then((res) => setTypes(res.data.data.filter((type) => TYPE_NAMES[type.name] && type.jobs_count > 0)))
      .catch(() => {});
  }, []);
  const links = [
    ["/jobs?experience=entry", "កម្រិតដំបូង"],
    ["/jobs?salary_min=1000", "ចាប់ពី $1,000"],
    ...types.map((type) => [`/jobs?job_type=${type.id}`, TYPE_NAMES[type.name]]),
  ];
  return (
    <nav aria-label="ស្វែងរករហ័ស" className="flex flex-wrap gap-2 mt-4">
      {links.map(([to, label]) => (
        <Link
          key={to}
          to={to}
          className="h-10 px-3.5 sm:px-4 max-sm:grow justify-center inline-flex items-center rounded-full border border-white/20 bg-white/5 text-sm font-semibold hover:border-[#ffc629] hover:text-[#ffc629] transition-colors outline-none focus-visible:ring-3 focus-visible:ring-[#ffc629]/60"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
};

const Total = ({ value, label }) => (
  <p className="flex items-baseline gap-2 max-sm:justify-center max-sm:py-3 max-sm:rounded-2xl max-sm:bg-white/8">
    <span className="text-2xl md:text-3xl font-bold tabular-nums">
      <CountUp to={value} duration={1.2} separator="," />
    </span>
    <span className="text-white/75">{label}</span>
  </p>
);

/** The first screen of the website: search, the newest jobs, and who is hiring */
const Hero = ({ latest, companies, stats, categories, loading }) => {
  const { user } = useAuth();
  const seeker = user?.role === "seeker";
  return (
    <section className="relative isolate z-10 -mt-16 md:-mt-20 pt-16 md:pt-20 bg-[#1b1340] text-white overflow-x-clip">
      <div className="absolute inset-0 -z-10 max-md:hidden" aria-hidden="true">
        <DotGrid dotSize={3} gap={30} baseColor="#2b2158" activeColor="#ffc629" proximity={130} />
      </div>

      <div className="page-width grid grid-cols-[minmax(0,1fr)_clamp(5rem,29vw,10rem)] lg:grid-cols-[1.1fr_1fr] lg:gap-x-8 lg:min-h-[min(40rem,calc(100svh-10.5rem))]">
        <div className="self-center lg:self-end pt-4 sm:pt-6 lg:pt-10">
          {user && <p className="mb-1.5 lg:text-lg text-white/80 truncate">សួស្តី {user.name}</p>}
          <h1 className="text-[clamp(1.2rem,6.7vw,2.75rem)] lg:text-5xl 2xl:text-[3.5rem] font-bold leading-[1.45]! lg:leading-[1.35]!">
            <span className="block">ឱកាសការងារល្អ</span>
            <span className="block">
              ចាប់ផ្តើមនៅ <span className="text-[#ffc629]">Orkas</span>
            </span>
          </h1>
        </div>

        <div className="relative lg:row-span-2 self-center max-lg:mt-3 sm:max-lg:mt-5">
          <Hero3D className="h-28 min-[400px]:h-32 sm:h-44 lg:h-[clamp(24rem,calc(100svh-12rem),36rem)] max-lg:-mr-2" />
          <FloatingJobs jobs={latest} />
        </div>

        <div className="max-lg:col-span-2 min-w-0 pb-5 sm:pb-8 lg:pb-10">
          <p className="mt-2 sm:mt-3 lg:mt-4 mb-4 sm:mb-5 lg:mb-7 sm:text-lg text-white/80 leading-relaxed max-w-xl">
            ស្វែងរកការងារ ដាក់ពាក្យ និងផ្ញើសារទៅនិយោជកដោយផ្ទាល់ នៅកន្លែងតែមួយ។
          </p>
          <HeroSearch categories={categories} />
          <QuickFilters />
          {!seeker && (
            <p className="mt-3 sm:mt-5 text-white/80">
              ចង់ជ្រើសរើសបុគ្គលិក?{" "}
              <Link
                to={user ? (user.role === "admin" ? "/admin/jobs" : "/employer/post-job") : "/register?role=employer"}
                className="inline-flex items-center gap-1.5 min-h-10 font-bold text-[#ffc629] hover:underline underline-offset-4"
              >
                ប្រកាសការងារ <ArrowRight className="size-4" />
              </Link>
            </p>
          )}
          <JobStrip jobs={latest} loading={loading} />
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="page-width min-h-22 py-4 sm:py-5 flex flex-col lg:flex-row lg:items-center gap-x-10 gap-y-4">
          <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-x-8">
            <Total value={Number(stats.total_jobs) || 0} label="ការងារបើក" />
            <Total value={Number(stats.total_companies) || 0} label="ក្រុមហ៊ុន" />
          </div>
          {companies.length > 0 && (
            <ul aria-label="ក្រុមហ៊ុនកំពុងជ្រើសរើស" className="grid grid-cols-5 gap-1 sm:flex sm:flex-wrap lg:ml-auto sm:-mx-1.5 lg:mx-0">
              {companies.slice(0, 5).map((company) => (
                <li key={company.id} className="min-w-0">
                  <Link to={`/companies/${company.id}`} className="sm:h-12 max-sm:py-1.5 sm:pl-1.5 sm:pr-3.5 flex max-sm:flex-col items-center gap-1.5 sm:gap-2.5 rounded-xl hover:bg-white/10 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-[#ffc629]/60">
                    <JobImage job={{ company }} className="size-12 sm:size-9" />
                    <span className="max-w-full font-semibold text-xs leading-snug sm:text-sm max-sm:text-center max-sm:line-clamp-2 sm:whitespace-nowrap">{company.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
};

export default Hero;
