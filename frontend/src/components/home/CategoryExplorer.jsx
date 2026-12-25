import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import { Tabs } from "radix-ui";
import { Skeleton } from "@/components/ui/skeleton";
import CategoryJobs from "./CategoryJobs";
import SectionHead from "./SectionHead";

// Phones: three beside each other. Tablets: five. Computers: two columns beside the jobs.
const grid = "grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-2 gap-2 sm:gap-2.5 lg:auto-rows-fr";
const ON_PHONE = 6;

/** Choose a kind of work and see its jobs without leaving the page */
const CategoryExplorer = ({ categories, loading }) => {
  const [chosen, setChosen] = useState(null);
  const [all, setAll] = useState(false); // phones start with the first six
  if (!loading && !categories.length) return null;
  const open = categories.find(({ id }) => String(id) === chosen) || categories[0];

  return (
    <section className="py-8 md:py-20" aria-labelledby="categories-title">
      <div className="page-width">
        <SectionHead id="categories-title" title="អ្នកចង់ធ្វើការងារអ្វី?" text="ជ្រើសរើសប្រភេទ ដើម្បីមើលការងារ និងប្រាក់ខែភ្លាមៗ" to="/jobs" link="មើលការងារទាំងអស់" />

        {!open ? (
          <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-5">
            <Skeleton className="h-52 lg:h-[30rem] rounded-3xl" />
            <Skeleton className="h-96 lg:h-[30rem] rounded-3xl" />
          </div>
        ) : (
          <MotionConfig reducedMotion="user">
            <Tabs.Root value={String(open.id)} onValueChange={setChosen} className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-4 lg:gap-6">
              <Tabs.List aria-labelledby="categories-title" className={grid}>
                {categories.map(({ id, name, english, icon: Icon, color, jobsCount }, index) => {
                  const active = id === open.id;
                  return (
                    <Tabs.Trigger
                      key={id}
                      value={String(id)}
                      className={`group relative min-w-0 flex max-lg:flex-col items-center gap-2 lg:gap-4 px-1.5 py-3 lg:p-4 rounded-2xl border text-center lg:text-left ${
                        index >= ON_PHONE && !all && !active ? "max-sm:hidden" : ""
                      } cursor-pointer transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-400 ${
                        active ? "border-[#1b1340] text-white" : "border-slate-200 bg-white text-slate-900 hover:border-blue-300"
                      }`}
                    >
                      {active && (
                        <motion.span layoutId="category" transition={{ type: "spring", stiffness: 380, damping: 34 }} className="absolute -inset-px rounded-2xl bg-[#1b1340]" />
                      )}
                      <span
                        className={`relative size-11 lg:size-12 shrink-0 grid place-items-center rounded-xl transition-colors ${
                          active ? "bg-[#ffc629] text-[#1b1340]" : color
                        }`}
                      >
                        <Icon className="size-6 transition-transform group-hover:scale-110" />
                      </span>
                      <span className="relative min-w-0 w-full lg:flex-1">
                        <span className="block font-bold truncate max-sm:text-sm">{name}</span>
                        {english && <span className={`max-xl:hidden block text-sm truncate ${active ? "text-white/75" : "text-slate-500"}`}>{english}</span>}
                        <span className={`xl:hidden block text-xs sm:text-sm ${active ? "text-white/80" : "text-slate-500"}`}>{jobsCount} ការងារ</span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={`relative max-xl:hidden min-w-8 h-8 px-2 grid place-items-center rounded-full text-sm font-bold tabular-nums ${
                          active ? "bg-white/15" : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {jobsCount}
                      </span>
                    </Tabs.Trigger>
                  );
                })}
              </Tabs.List>
              {categories.length > ON_PHONE && (
                <button
                  type="button"
                  aria-expanded={all}
                  onClick={() => setAll(!all)}
                  className="sm:hidden -mt-1 h-11 flex items-center justify-center gap-2 rounded-xl text-[15px] font-bold text-blue-700 active:bg-blue-50 cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-blue-400"
                >
                  {all ? "បង្ហាញតិចវិញ" : `មើលប្រភេទទាំង ${categories.length}`}
                  <ChevronDown className={`size-5 transition-transform ${all ? "rotate-180" : ""}`} />
                </button>
              )}
              <Tabs.Content value={String(open.id)} className="min-w-0 lg:min-h-[33rem] rounded-3xl outline-none focus-visible:ring-3 focus-visible:ring-blue-400">
                <CategoryJobs key={open.id} category={open} />
              </Tabs.Content>
            </Tabs.Root>
          </MotionConfig>
        )}
      </div>
    </section>
  );
};

export default CategoryExplorer;
