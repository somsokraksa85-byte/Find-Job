import React, { useEffect, useState } from "react";
import { khmerDate, khmerTime } from "@/lib/date";

/** Ticking clock with a dot: green while the dashboard is connected */
const LiveClock = ({ online }) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const { time, period } = khmerTime(now);

  return (
    <div className="hidden lg:flex items-center gap-3 h-11 px-4 rounded-full bg-blue-50">
      <span
        role="status"
        aria-label={online ? "កំពុងភ្ជាប់" : "ដាច់ការតភ្ជាប់"}
        title={online ? "ទិន្នន័យថ្មីៗមកដោយស្វ័យប្រវត្តិ" : "ដាច់ការតភ្ជាប់ កំពុងព្យាយាមម្តងទៀត"}
        className="relative flex size-2.5"
      >
        {online && (
          <span className="absolute inset-0 rounded-full bg-emerald-400 motion-safe:animate-ping opacity-70" />
        )}
        <span className={`relative size-2.5 rounded-full ${online ? "bg-emerald-500" : "bg-rose-500"}`} />
      </span>
      <span className="leading-tight">
        <time className="block text-sm font-bold text-slate-900 tabular-nums">
          {time} {period}
        </time>
        <span className="block text-[11px] text-slate-500 whitespace-nowrap">{khmerDate(now)}</span>
      </span>
    </div>
  );
};

export default LiveClock;
