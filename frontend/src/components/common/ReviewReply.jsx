import React from "react";
import { CornerDownRight } from "lucide-react";
import { dayLabel } from "@/lib/date";

/** The public answer of the company, under a review */
const ReviewReply = ({ review, companyName }) =>
  review.reply && (
    <div className="mt-4 p-4 rounded-2xl border-l-4 border-[#ffc629] bg-blue-50/60">
      <p className="flex flex-wrap items-center gap-x-2 text-sm">
        <CornerDownRight className="size-4 text-blue-600" />
        <span className="font-semibold text-slate-900">{companyName || "ក្រុមហ៊ុន"} បានឆ្លើយតប</span>
        <span className="text-slate-500">{dayLabel(review.replied_at)}</span>
      </p>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-700 whitespace-pre-line break-words">{review.reply}</p>
    </div>
  );

export default ReviewReply;
