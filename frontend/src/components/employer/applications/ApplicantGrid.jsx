import React from "react";
import { CalendarClock, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { timeAgo } from "@/lib/date";
import { interviewTime, isAhead, nextInterview } from "@/lib/interviews";
import { Applicant, Marks, MessageButton, StageSelect, StarButton } from "./ApplicantParts";

const ApplicantGrid = ({ list, actions, selected, onSelect }) => (
  <div className="grid lg:grid-cols-2 2xl:grid-cols-3 gap-4">
    {list.map((app) => {
      const interview = nextInterview(app);
      return (
        <article
          key={app.id}
          className={`min-w-0 flex flex-col bg-white border rounded-2xl p-5 transition-colors ${
            selected.has(app.id) ? "border-blue-500 ring-1 ring-blue-500" : "border-slate-200"
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <Applicant app={app} onOpen={actions.open}>
              <p className="text-sm text-slate-500 truncate">{app.job?.title}</p>
            </Applicant>
            <div className="flex items-center shrink-0">
              <StarButton app={app} actions={actions} />
              <Checkbox checked={selected.has(app.id)} onCheckedChange={() => onSelect(app.id)} aria-label={`ជ្រើស ${app.user?.name}`} />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mt-4 mb-4">
            <span className="text-sm text-slate-500">{timeAgo(app.applied_at)}</span>
            <Marks app={app} />
          </div>
          {isAhead(interview) && (
            <p className="flex items-center gap-2 mb-4 text-sm font-semibold text-violet-800">
              <CalendarClock className="size-4 shrink-0" /> {interviewTime(interview)}
            </p>
          )}
          <div className="flex gap-2 mt-auto">
            <StageSelect app={app} actions={actions} className="flex-1 min-w-0" />
            <MessageButton app={app} />
            <Button className="h-10 px-4 rounded-xl" onClick={() => actions.open(app)}>
              <Eye /> មើល
            </Button>
          </div>
        </article>
      );
    })}
  </div>
);

export default ApplicantGrid;
