import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Copy, ExternalLink, Link2, Lock, Sparkles, Users } from "lucide-react";
import Mascot from "@/components/common/Mascot";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { jobStatus } from "@/lib/jobs";
import { copyJobLink } from "@/lib/share";
import { JOB_STATUS } from "@/lib/status";
import { JOB_TEMPLATES } from "@/lib/jobTemplates";

const light = "h-10 px-4 rounded-full bg-white/10 text-white font-semibold hover:bg-white/20 hover:text-white";

const Hero = ({ title, note, badge, children, mood }) => (
  <section className="relative overflow-hidden rounded-3xl bg-[#1b1340] text-white p-5 md:p-7">
    <div className="relative z-10 md:pr-36">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl md:text-3xl font-bold break-words min-w-0">{title}</h1>
        {badge}
      </div>
      <p className="mt-2 text-white/80">{note}</p>
      <div className="flex flex-wrap items-center gap-2 mt-5">{children}</div>
    </div>
    <Mascot mood={mood} className="hidden md:block absolute right-8 top-1/2 -translate-y-1/2 size-26 p-3 rounded-full bg-white" />
  </section>
);

/** Top of a new post: start from a ready text or from an old job */
export const NewHero = ({ oldJobs, onTemplate, onCopy }) => (
  <Hero title="ប្រកាសការងារថ្មី" note="ចាប់ផ្តើមពីគំរូ រួចកែតាមតម្រូវការរបស់អ្នក ឬសរសេរដោយខ្លួនឯង។">
    {oldJobs.length > 0 && (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button className="h-10 px-4 rounded-full bg-[#ffc629] text-[#1b1340] font-semibold hover:bg-[#ffd45c]">
            <Copy /> ចម្លងពីការងារចាស់
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-72 max-h-72">
          {oldJobs.map((job) => (
            <DropdownMenuItem key={job.id} onSelect={() => onCopy(job)} className="min-h-10">
              <span className="truncate">{job.title}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    )}
    {JOB_TEMPLATES.map((template) => (
      <Button key={template.label} className={light} onClick={() => onTemplate(template)}>
        <Sparkles className="text-[#ffc629]" /> {template.label}
      </Button>
    ))}
  </Hero>
);

/** Top of a job that exists: its status, and what can be done with it */
export const EditHero = ({ job, busy, onClose }) => {
  const status = jobStatus(job);
  const open = status === "published";
  const people = job.applications?.length || 0;
  return (
    <Hero
      title={job.title}
      note={open ? "ការកែប្រែបង្ហាញលើគេហទំព័រភ្លាមៗ បន្ទាប់ពីរក្សាទុក។" : "ការងារនេះមិនបង្ហាញលើគេហទំព័រទេ។"}
      badge={<StatusBadge map={JOB_STATUS} status={status} />}
      mood={open ? "happy" : "sleepy"}
    >
      <Button asChild className={light}>
        <Link to="/employer/jobs">
          <ArrowLeft /> ការងារទាំងអស់
        </Link>
      </Button>
      {people > 0 && (
        <Button asChild className={light}>
          <Link to={`/employer/applications?q=${encodeURIComponent(job.title)}`}>
            <Users /> បេក្ខជន {people}
          </Link>
        </Button>
      )}
      {open && (
        <>
          <Button asChild className={light}>
            <Link to={`/jobs/${job.id}`} target="_blank">
              <ExternalLink /> មើល
            </Link>
          </Button>
          <Button className={light} onClick={() => copyJobLink(job.id)}>
            <Link2 /> ចម្លងតំណ
          </Button>
          <Button className={light} disabled={busy} onClick={onClose}>
            <Lock /> បិទការងារ
          </Button>
        </>
      )}
    </Hero>
  );
};
