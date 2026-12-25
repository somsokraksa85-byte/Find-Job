import React from "react";
import { Bookmark } from "lucide-react";

/** Saves the job for later. saved: from useSavedJobs */
const SaveButton = ({ job, saved, className = "" }) => {
  if (!saved.can) return null;
  const on = saved.has(job.id);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`រក្សាទុក ${job.title}`}
      title={on ? "បានរក្សាទុក" : "រក្សាទុក"}
      onClick={() => saved.toggle(job)}
      className={`size-11 shrink-0 grid place-items-center rounded-full cursor-pointer transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-400 ${
        on ? "bg-[#ffc629] text-[#1b1340]" : "bg-white text-slate-600 hover:text-blue-700"
      } ${className}`}
    >
      <Bookmark className={`size-5 ${on ? "fill-current" : ""}`} />
    </button>
  );
};

export default SaveButton;
