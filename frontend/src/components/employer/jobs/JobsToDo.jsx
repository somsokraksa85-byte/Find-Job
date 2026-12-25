import React from "react";
import { Link } from "react-router-dom";
import { CalendarClock, CalendarPlus, FilePen, Inbox } from "lucide-react";
import Panel from "@/components/overview/Panel";
import { Button } from "@/components/ui/button";
import { daysLeft, isExpiring, jobStatus } from "@/lib/jobs";

const MAX = 4;

/** Jobs that need the employer now, the most urgent first, each with the one button that solves it */
const JobsToDo = ({ jobs, busy, onExtend }) => {
  const items = [
    ...jobs
      .filter(isExpiring)
      .sort((a, b) => daysLeft(a) - daysLeft(b))
      .map((job) => ({
        job,
        icon: CalendarClock,
        color: "bg-amber-50 text-amber-700",
        text: daysLeft(job) ? `ផុតកំណត់ក្នុង ${daysLeft(job)} ថ្ងៃទៀត` : "ផុតកំណត់នៅចុងថ្ងៃនេះ",
        extend: "បន្ថែម 30 ថ្ងៃ",
      })),
    ...jobs
      .filter((job) => job.steps?.pending)
      .sort((a, b) => b.steps.pending - a.steps.pending)
      .map((job) => ({
        job,
        icon: Inbox,
        color: "bg-sky-50 text-sky-700",
        text: `បេក្ខជន ${job.steps.pending} នាក់រង់ចាំអ្នកពិនិត្យ`,
        link: ["ពិនិត្យ", `/employer/applications?show=pending&q=${encodeURIComponent(job.title)}`],
      })),
    ...jobs
      .filter((job) => jobStatus(job) === "expired" && daysLeft(job) >= -30)
      .map((job) => ({
        job,
        icon: CalendarPlus,
        color: "bg-rose-50 text-rose-700",
        text: "ផុតកំណត់ហើយ។ នៅត្រូវការមនុស្សទេ?",
        extend: "បើក 30 ថ្ងៃ",
      })),
    ...jobs
      .filter((job) => job.status === "draft")
      .map((job) => ({
        job,
        icon: FilePen,
        color: "bg-slate-100 text-slate-700",
        text: "ព្រាងមិនទាន់ផ្សាយ",
        link: ["បន្តសរសេរ", `/employer/jobs/${job.id}/edit`],
      })),
  ];
  if (!items.length) return null;

  return (
    <Panel title="ត្រូវធ្វើ" note={items.length > MAX ? `${MAX} សំខាន់បំផុត ក្នុងចំណោម ${items.length}` : undefined} className="mt-3">
      <ul className="grid lg:grid-cols-2 gap-2">
        {items.slice(0, MAX).map(({ job, icon: Icon, color, text, extend, link }) => (
          <li key={`${job.id}-${text}`} className="min-w-0 flex items-center gap-3 p-3 rounded-xl border border-slate-200">
            <span className={`size-10 shrink-0 grid place-items-center rounded-xl ${color}`}>
              <Icon className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-slate-900 truncate">{job.title}</span>
              <span className="block text-sm text-slate-600">{text}</span>
            </span>
            {extend ? (
              <Button variant="secondary" className="h-10 px-3.5 rounded-xl" disabled={busy.has(job.id)} onClick={() => onExtend(job)}>
                {extend}
              </Button>
            ) : (
              <Button asChild variant="secondary" className="h-10 px-3.5 rounded-xl">
                <Link to={link[1]}>{link[0]}</Link>
              </Button>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  );
};

export default JobsToDo;
