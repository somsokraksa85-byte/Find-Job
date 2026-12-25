import React, { useState } from "react";
import { MapPin, Video } from "lucide-react";
import Panel from "@/components/overview/Panel";
import { UserAvatar } from "@/components/dashboard/AccountMenu";
import { Button } from "@/components/ui/button";
import { interviewTime, isAhead, nextInterview } from "@/lib/interviews";

const SHORT = 3;

/** The next interviews, soonest first. Hidden when there are none. */
const UpcomingInterviews = ({ list, onOpen }) => {
  const [all, setAll] = useState(false);
  const items = list
    .filter((app) => isAhead(nextInterview(app)))
    .sort((a, b) => new Date(nextInterview(a).scheduled_at) - new Date(nextInterview(b).scheduled_at));
  if (!items.length) return null;

  return (
    <Panel
      className="mt-4"
      title="សម្ភាសន៍ខាងមុខ"
      action={
        items.length > SHORT && (
          <Button variant="ghost" className="h-8" onClick={() => setAll(!all)}>
            {all ? "បង្ហាញតិច" : `បង្ហាញទាំងអស់ (${items.length})`}
          </Button>
        )
      }
    >
      <ul className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
        {(all ? items : items.slice(0, SHORT)).map((app) => {
          const interview = nextInterview(app);
          const Icon = interview.meeting_link ? Video : MapPin;
          return (
            <li key={app.id} className="min-w-0">
              <button
                type="button"
                onClick={() => onOpen(app)}
                className="w-full p-3.5 flex items-center gap-3 rounded-2xl bg-violet-50 text-left hover:bg-violet-100 transition-colors cursor-pointer"
              >
                <UserAvatar user={app.user} className="size-11 shrink-0" />
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-violet-900">{interviewTime(interview)}</span>
                  <span className="block text-sm text-slate-700 truncate">
                    {app.user?.name} · {app.job?.title}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs text-slate-600">
                    <Icon className="size-3.5 shrink-0" /> <span className="truncate">{interview.location || "អនឡាញ"}</span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
};

export default UpcomingInterviews;
