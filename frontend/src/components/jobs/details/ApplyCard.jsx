import React from "react";
import { Link } from "react-router-dom";
import { CalendarClock, CircleCheck, CircleX, Flag, Pencil, Send, Users } from "lucide-react";
import MessageEmployerButton from "@/components/jobs/MessageEmployerButton";
import { Button } from "@/components/ui/button";
import { daysLeft, isOver, salaryText } from "@/lib/jobs";

const big = "w-full h-13 rounded-2xl text-base font-bold";

/** The main button: apply, already applied, or closed. Companies and admins cannot apply. */
export const ApplyButton = ({ job, canApply, applied, onApply, className = "" }) => {
  if (applied)
    return (
      <Button asChild size="xl" variant="outline" className={`${big} border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 ${className}`}>
        <Link to="/seeker/applications">
          <CircleCheck /> បានដាក់ពាក្យហើយ
        </Link>
      </Button>
    );
  if (isOver(job))
    return (
      <Button size="xl" disabled className={`${big} bg-slate-200 text-slate-600 opacity-100! ${className}`}>
        <CircleX /> ផុតកំណត់ហើយ
      </Button>
    );
  if (!canApply) return null;
  return (
    <Button size="xl" className={`${big} ${className}`} onClick={onApply}>
      <Send /> ដាក់ពាក្យឥឡូវនេះ
    </Button>
  );
};

export const messageButton =
  "h-13 px-5 flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white font-bold text-slate-800 hover:border-blue-300 hover:text-blue-700 cursor-pointer transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-400";

/** Pay, time left and what to do. Stays on screen on computers. */
const ApplyCard = ({ job, canApply, applied, isOwner, onApply, onReport }) => {
  const left = daysLeft(job);
  const soon = left >= 0 && left <= 7;
  return (
    <section aria-label="ដាក់ពាក្យ" className="p-5 md:p-6 bg-white border border-slate-200 rounded-3xl">
      {/* On phones the pay is just above and the buttons are at the bottom of the screen */}
      <p className="max-md:hidden text-sm text-slate-500">ប្រាក់ខែ</p>
      <p className="max-md:hidden mb-4 text-2xl font-bold text-slate-900">{salaryText(job)}</p>
      {Number.isFinite(left) && (
        <p
          className={`flex items-center gap-2.5 min-h-12 px-4 py-2 rounded-2xl font-semibold ${
            left < 0 ? "bg-slate-100 text-slate-600" : soon ? "bg-amber-50 text-amber-900" : "bg-blue-50 text-blue-800"
          }`}
        >
          <CalendarClock className="size-5 shrink-0" />
          {left < 0 ? "ផុតកំណត់ហើយ" : left ? `នៅសល់ ${left} ថ្ងៃ ដើម្បីដាក់ពាក្យ` : "ថ្ងៃនេះជាថ្ងៃចុងក្រោយ"}
        </p>
      )}
      <div className="grid gap-2.5 mt-4 empty:hidden">
        <ApplyButton job={job} canApply={canApply} applied={applied} onApply={onApply} className={canApply ? "max-md:hidden" : ""} />
        <MessageEmployerButton job={job} className={`${messageButton} max-md:hidden`} />
        {isOwner && (
          <>
            <Button asChild size="xl" className={big}>
              <Link to="/employer/applications">
                <Users /> មើលបេក្ខជន
              </Link>
            </Button>
            <Link to={`/employer/jobs/${job.id}/edit`} className={messageButton}>
              <Pencil className="size-4" /> កែប្រែការងារ
            </Link>
          </>
        )}
      </div>
      {canApply && !applied && <p className="mt-4 text-sm leading-relaxed text-slate-600">កុំបង់លុយឱ្យអ្នកណាម្នាក់ ដើម្បីបានការងារ។</p>}
      {onReport && (
        <button
          type="button"
          onClick={onReport}
          className="mt-2 -mx-2 h-10 px-2 inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-slate-600 hover:text-rose-700 cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-blue-400"
        >
          <Flag className="size-4" /> រាយការណ៍ការងារនេះ
        </button>
      )}
    </section>
  );
};

export default ApplyCard;
