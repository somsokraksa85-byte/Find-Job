import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { JobImage } from "@/components/jobs/manage/JobParts";
import { salaryText } from "@/lib/jobs";
import SwipeRow from "./SwipeRow";

const IN_STRIP = 6;

const HeroJobCard = ({ job, className = "" }) => (
  <Link
    to={`/jobs/${job.id}`}
    className={`block p-3.5 rounded-2xl bg-white text-slate-900 outline-none focus-visible:ring-4 focus-visible:ring-[#ffc629] ${className}`}
  >
    <span className="flex items-center gap-3">
      <JobImage job={{ company: job.company }} className="size-10" />
      <span className="min-w-0">
        <span className="block font-bold text-[15px] leading-snug truncate">{job.title}</span>
        <span className="block text-sm text-slate-500 truncate">{job.company?.name}</span>
      </span>
    </span>
    <span className="flex items-center justify-between gap-2 mt-2.5 text-sm">
      <span className="font-bold text-blue-700 whitespace-nowrap">{salaryText(job)}</span>
      <span className="text-slate-500 truncate">{job.location}</span>
    </span>
  </Link>
);

const PLACES = ["top-6 left-0 2xl:left-6", "top-20 right-0 2xl:right-4", "bottom-10 left-0 2xl:left-2"];

/** Three of the newest jobs around the 3D logo. One of them changes every few seconds, but not under the mouse. */
export const FloatingJobs = ({ jobs }) => {
  const still = useReducedMotion();
  const [shown, setShown] = useState([0, 1, 2]);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (still || paused || jobs.length <= PLACES.length) return undefined;
    const timer = setInterval(() => {
      if (document.hidden) return;
      // The card that was there longest makes room for the next job
      setShown((prev) => {
        const oldest = prev.indexOf(Math.min(...prev));
        return prev.map((number, place) => (place === oldest ? Math.max(...prev) + 1 : number));
      });
    }, 4000);
    return () => clearInterval(timer);
  }, [jobs.length, still, paused]);

  return (
    <ul className="hidden xl:block" aria-label="ការងារថ្មីៗ" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      {PLACES.map((place, index) => {
        const job = jobs.length > index && jobs[shown[index] % jobs.length];
        return (
          job && (
            <li key={place} className={`absolute w-60 ${place}`}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, y: 24, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -16, scale: 0.96, transition: { duration: 0.2 } }}
                  transition={{ type: "spring", stiffness: 220, damping: 22 }}
                  whileHover={{ y: -4 }}
                >
                  <HeroJobCard job={job} className="shadow-[0_18px_40px_-12px_rgba(0,0,0,0.55)]" />
                </motion.div>
              </AnimatePresence>
            </li>
          )
        );
      })}
    </ul>
  );
};

/** The same jobs under the search: one at a time on phones, beside each other on tablets */
export const JobStrip = ({ jobs, loading }) => (
  <div className="xl:hidden mt-5 sm:mt-7">
    <div className="flex items-center justify-between mb-3">
      <h2 className="font-bold">ការងារថ្មីៗ</h2>
      <Link to="/jobs" className="min-h-10 -my-2 inline-flex items-center text-sm font-semibold text-[#ffc629]">
        មើលទាំងអស់
      </Link>
    </div>
    <SwipeRow dark label="ការងារថ្មីៗ" className="gap-3! sm:grid-cols-2 sm:max-lg:[&>:nth-child(n+5)]:hidden lg:[&>:nth-child(n+3)]:hidden">
      {loading
        ? [1, 2, 3].map((key) => <li key={key} className="h-[104px] rounded-2xl bg-white/10 animate-pulse" />)
        : jobs.slice(0, IN_STRIP).map((job) => (
            <li key={job.id} className="min-w-0">
              <HeroJobCard job={job} />
            </li>
          ))}
    </SwipeRow>
  </div>
);
