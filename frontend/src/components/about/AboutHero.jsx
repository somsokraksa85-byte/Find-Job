import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck, FileCheck2, MessageSquare } from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import CountUp from "@/components/CountUp";
import DotGrid from "@/components/DotGrid";
import Mascot from "@/components/common/Mascot";
import { jobs } from "@/services/api";

// What happens on the way to a new job, floating around the mascot
const MOMENTS = [
  { icon: FileCheck2, text: "ផ្ញើ CV រួចហើយ", place: "left-0 top-[14%]" },
  { icon: MessageSquare, text: "មានសារថ្មី", place: "right-0 top-[40%]" },
  { icon: CalendarCheck, text: "ណាត់សម្ភាសន៍", place: "left-[6%] bottom-[10%]" },
];

const AboutHero = () => {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    jobs
      .getStats()
      .then((res) => setStats(res.data?.data))
      .catch(() => {});
  }, []);

  // A zero says nothing good about the website, so it is left out
  const totals = [
    ["ការងារបើក", stats?.total_jobs],
    ["ក្រុមហ៊ុន", stats?.total_companies],
    ["ប្រភេទការងារ", stats?.total_categories],
    ["ពាក្យសុំបានផ្ញើ", stats?.total_applications],
  ].filter(([, value]) => Number(value) > 0);

  return (
    <section className="relative isolate -mt-16 md:-mt-20 pt-16 md:pt-20 bg-[#1b1340] text-white overflow-hidden">
      <div className="absolute inset-0 -z-10 max-md:hidden" aria-hidden="true">
        <DotGrid dotSize={3} gap={30} baseColor="#2b2158" activeColor="#ffc629" proximity={130} />
      </div>

      <div className="page-width grid lg:grid-cols-[1.15fr_1fr] items-center gap-x-10 pt-8 pb-8 md:py-14 lg:py-16">
        <div>
          <h1 className="text-[clamp(1.75rem,8vw,2.75rem)] lg:text-5xl 2xl:text-6xl font-bold leading-[1.45]!">
            <span className="block">Orkas មានន័យថា</span>
            <span className="block text-[#ffc629]">ឱកាស</span>
          </h1>
          <p className="mt-3 md:mt-5 text-white/80 md:text-lg leading-relaxed max-w-xl">
            យើងភ្ជាប់អ្នកស្វែងរកការងារ ជាមួយក្រុមហ៊ុននៅកម្ពុជា ដោយផ្ទាល់ និងងាយស្រួល។ មិនថាអ្នកទើបចាប់ផ្តើមអាជីព
            ឬកំពុងស្វែងរកជំហានបន្ទាប់។
          </p>
          <div className="flex flex-wrap gap-3 mt-6 md:mt-8">
            <Link
              to="/jobs"
              className="h-12 px-6 max-sm:grow inline-flex items-center justify-center gap-2 rounded-full bg-[#ffc629] font-bold text-[#1b1340] hover:bg-[#ffd35c] transition-colors outline-none focus-visible:ring-3 focus-visible:ring-white"
            >
              ស្វែងរកការងារ <ArrowRight className="size-5" />
            </Link>
            <Link
              to="/contact"
              className="h-12 px-6 max-sm:grow inline-flex items-center justify-center rounded-full border border-white/25 font-bold hover:border-[#ffc629] hover:text-[#ffc629] transition-colors outline-none focus-visible:ring-3 focus-visible:ring-[#ffc629]/60"
            >
              ទាក់ទងមកយើង
            </Link>
          </div>
        </div>

        <MotionConfig reducedMotion="user">
          <div className="relative mx-auto w-full max-w-[26rem] h-60 sm:h-80 lg:h-[26rem] max-lg:mt-8 grid place-items-center" aria-hidden="true">
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 120, damping: 14 }}
              className="size-48 sm:size-64 lg:size-80 rounded-full bg-[#ffc629] grid place-items-center"
            >
              <Mascot className="w-[62%] translate-x-[4%] translate-y-[4%]" />
            </motion.div>
            {MOMENTS.map(({ icon: Icon, text, place }, index) => (
              <motion.span
                key={text}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 + index * 0.18, type: "spring", stiffness: 160, damping: 16 }}
                className={`absolute ${place} h-11 sm:h-13 pl-1.5 sm:pl-2 pr-4 sm:pr-5 inline-flex items-center gap-2.5 rounded-full bg-white font-bold text-[#1b1340] max-sm:text-sm shadow-xl shadow-black/25`}
              >
                <span className="size-8 sm:size-9 grid place-items-center rounded-full bg-blue-100 text-blue-700">
                  <Icon className="size-4 sm:size-5" />
                </span>
                {text}
              </motion.span>
            ))}
          </div>
        </MotionConfig>
      </div>

      {/* Keeps its height while the numbers are on the way */}
      <div className="border-t border-white/10">
        <dl className="page-width min-h-24 py-5 flex flex-wrap max-sm:justify-between gap-x-5 sm:gap-x-14 gap-y-4 items-center">
          {totals.map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse sm:flex-row-reverse sm:justify-end sm:items-baseline sm:gap-2">
              <dt className="text-white/75 max-sm:text-sm">{label}</dt>
              <dd className="text-2xl md:text-3xl font-bold tabular-nums">
                <CountUp to={Number(value)} duration={1.2} separator="," />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default AboutHero;
