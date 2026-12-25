import React from "react";
import { CalendarClock, MapPin, Video } from "lucide-react";
import { interviewTime, isAhead } from "@/lib/interviews";

/** When and where the interview is. The company and the applicant see the same. `children` are buttons. */
const InterviewNote = ({ interview, children }) =>
  interview && (
    <div className="mt-4 p-4 rounded-2xl bg-violet-50 text-sm text-slate-700">
      <p className="flex items-start gap-2.5 font-bold text-violet-900">
        <CalendarClock className="size-5 shrink-0" />
        <span>
          {interviewTime(interview)}
          {!isAhead(interview) && <span className="font-medium text-violet-700"> (កន្លងផុតហើយ)</span>}
        </span>
      </p>
      {interview.location && (
        <p className="flex items-start gap-2.5 mt-2 break-words min-w-0">
          <MapPin className="size-5 shrink-0 text-violet-500" /> <span className="min-w-0">{interview.location}</span>
        </p>
      )}
      {/^https?:\/\//i.test(interview.meeting_link || "") && (
        <a
          href={interview.meeting_link}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 mt-2 font-semibold text-blue-700 hover:underline"
        >
          <Video className="size-5 shrink-0 text-violet-500" /> <span className="truncate">{interview.meeting_link}</span>
        </a>
      )}
      {interview.notes && <p className="mt-2 leading-relaxed whitespace-pre-line break-words">{interview.notes}</p>}
      {children}
    </div>
  );

export default InterviewNote;
