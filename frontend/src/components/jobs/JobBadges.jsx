import React from "react";
import { CircleCheck, Sparkles, Star } from "lucide-react";

const NEW_HOURS = 48;
const badge = "inline-flex items-center gap-1 h-6 px-2.5 rounded-full text-xs font-bold whitespace-nowrap";

/** Applied, featured or new: only the most useful one */
const JobBadges = ({ job, applied }) => {
  if (applied)
    return (
      <span className={`${badge} bg-emerald-100 text-emerald-800`}>
        <CircleCheck className="size-3.5" /> បានដាក់ពាក្យ
      </span>
    );
  if (job.is_featured)
    return (
      <span className={`${badge} bg-[#ffc629] text-[#1b1340]`}>
        <Star className="size-3.5 fill-current" /> ពិសេស
      </span>
    );
  if (job.created_at && Date.now() - new Date(job.created_at) < NEW_HOURS * 3600000)
    return (
      <span className={`${badge} bg-blue-100 text-blue-800`}>
        <Sparkles className="size-3.5" /> ថ្មី
      </span>
    );
  return null;
};

export default JobBadges;
