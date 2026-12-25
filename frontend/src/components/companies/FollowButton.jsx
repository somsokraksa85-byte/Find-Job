import React from "react";
import { Check, Plus } from "lucide-react";

/** Follows the company. followed: from useFollowedCompanies. Nothing is shown to companies and admins. */
const FollowButton = ({ company, followed, className = "" }) => {
  if (!followed?.can) return null;
  const on = followed.has(company.id);
  const Icon = on ? Check : Plus;
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`តាមដាន ${company.name}`}
      onClick={() => followed.toggle(company)}
      className={`h-10 px-4 shrink-0 inline-flex items-center gap-1.5 rounded-full text-sm font-bold cursor-pointer transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-400 ${
        on ? "bg-[#ffc629] text-[#1b1340] hover:bg-[#ffd45c]" : "bg-white text-slate-800 border border-slate-200 hover:border-blue-300 hover:text-blue-700"
      } ${className}`}
    >
      <Icon className="size-4" strokeWidth={2.5} /> {on ? "កំពុងតាមដាន" : "តាមដាន"}
    </button>
  );
};

export default FollowButton;
