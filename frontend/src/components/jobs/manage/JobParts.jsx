import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { BarChart3, Briefcase, CalendarClock, Copy, Eye, EyeOff, ImageUp, Link2, MoreVertical, Pencil, Star, StarOff, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { daysLeft, jobStatus, shortDay } from "@/lib/jobs";
import { copyJobLink } from "@/lib/share";

// Small pieces shared by the table and the cards. `actions` comes from JobsManager.

/** The job's own picture, or the company logo */
export const JobImage = ({ job, className = "size-11" }) => {
  const src = job.image_url || job.company?.logo_url;
  return (
    <span className={`${className} rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0`}>
      {src ? (
        <img src={src} alt="" className={`w-full h-full ${job.image_url ? "object-cover" : "object-contain"}`} />
      ) : (
        <Briefcase className="size-5 text-slate-400" />
      )}
    </span>
  );
};

/** Opens the panel of the job, where the page has one */
export const JobTitle = ({ job, actions, className = "" }) =>
  actions.view ? (
    <button type="button" onClick={() => actions.view(job)} className={`text-left hover:text-blue-700 hover:underline cursor-pointer ${className}`}>
      {job.title}
    </button>
  ) : (
    <span className={className}>{job.title}</span>
  );

const companyHidden = (job) => Boolean(job.company?.status) && job.company.status !== "approved";

/** Says why nobody can see an open job: its company is turned off */
export const HiddenNote = ({ job }) =>
  companyHidden(job) && (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 whitespace-nowrap">
      <EyeOff className="size-3.5" /> ក្រុមហ៊ុនត្រូវបានលាក់
    </span>
  );

/** On: people can see the job and apply. Turns off on its own after the last day. */
export const JobSwitch = ({ job, actions }) => {
  const open = jobStatus(job) === "published";
  return (
    <label className="inline-flex items-center gap-2 cursor-pointer">
      <Switch
        checked={open}
        disabled={actions.busy.has(job.id)}
        onCheckedChange={(next) => actions.setOpen(job, next)}
        aria-label={`${open ? "បិទ" : "បើក"} ${job.title}`}
        className="data-checked:bg-emerald-600"
      />
      <span className={`text-sm font-semibold whitespace-nowrap ${open ? "text-emerald-700" : "text-slate-500"}`}>
        {open ? "បើក" : "បិទ"}
      </span>
    </label>
  );
};

export const Deadline = ({ job }) => {
  const left = daysLeft(job);
  const status = jobStatus(job);
  let note = `នៅសល់ ${left} ថ្ងៃ`;
  if (left < 0) note = `ហួស ${-left} ថ្ងៃ`;
  if (left === 0) note = "ថ្ងៃចុងក្រោយ";
  const soon = status === "published" && left <= 7;
  return (
    <span className="leading-tight whitespace-nowrap">
      <span className="block text-sm text-slate-700 tabular-nums">{shortDay(job)}</span>
      <span className={`block text-xs mt-0.5 ${left < 0 ? "text-rose-600" : soon ? "font-semibold text-amber-700" : "text-slate-500"}`}>
        {note}
      </span>
    </span>
  );
};

export const JobMenu = ({ job, actions }) => {
  const file = useRef(null);
  const item = "px-3 py-2.5 gap-3 cursor-pointer";
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-lg" aria-label={`ជម្រើសសម្រាប់ ${job.title}`}>
            <MoreVertical />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56 p-2 rounded-2xl">
          {actions.view && (
            <DropdownMenuItem className={item} onSelect={() => actions.view(job)}>
              <BarChart3 /> មើលលទ្ធផល
            </DropdownMenuItem>
          )}
          <DropdownMenuItem className={item} onSelect={() => actions.edit(job)}>
            <Pencil /> កែប្រែ
          </DropdownMenuItem>
          {jobStatus(job) === "published" && !companyHidden(job) && (
            <>
              <DropdownMenuItem asChild className={item}>
                <Link to={`/jobs/${job.id}`}>
                  <Eye /> មើលលើគេហទំព័រ
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem className={item} onSelect={() => copyJobLink(job.id)}>
                <Link2 /> ចម្លងតំណ
              </DropdownMenuItem>
            </>
          )}
          {actions.duplicate && (
            <DropdownMenuItem className={item} onSelect={() => actions.duplicate(job)}>
              <Copy /> ចម្លងជាការងារថ្មី
            </DropdownMenuItem>
          )}
          <DropdownMenuItem className={item} onSelect={() => actions.changeDeadline(job)}>
            <CalendarClock /> ប្តូរថ្ងៃផុតកំណត់
          </DropdownMenuItem>
          {actions.setFeatured && (
            <DropdownMenuItem className={item} onSelect={() => actions.setFeatured(job, !job.is_featured)}>
              {job.is_featured ? <StarOff /> : <Star />}
              {job.is_featured ? "ដកចេញពីការងារពិសេស" : "ដាក់ជាការងារពិសេស"}
            </DropdownMenuItem>
          )}
          {actions.uploadImage && (
            <DropdownMenuItem className={item} onSelect={() => file.current?.click()}>
              <ImageUp /> ប្តូររូបភាព
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" className={item} onSelect={() => actions.remove([job])}>
            <Trash2 /> លុប
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {actions.uploadImage && (
        <input
          ref={file}
          type="file"
          accept="image/*"
          hidden
          onChange={(event) => {
            actions.uploadImage(job, event.target.files[0]);
            event.target.value = "";
          }}
        />
      )}
    </>
  );
};
