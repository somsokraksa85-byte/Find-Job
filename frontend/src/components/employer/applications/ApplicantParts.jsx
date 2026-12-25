import React from "react";
import { Link } from "react-router-dom";
import { FileText, MessageSquare, NotebookPen, ScrollText, Star } from "lucide-react";
import StatusSelect from "@/components/common/StatusSelect";
import { UserAvatar } from "@/components/dashboard/AccountMenu";
import { Button } from "@/components/ui/button";
import { APPLICATION_STATUS } from "@/lib/status";

export const Applicant = ({ app, onOpen, children }) => (
  <div className="flex items-center gap-3 min-w-0">
    <UserAvatar user={app.user} className="size-12 shrink-0" />
    <div className="min-w-0">
      <button
        type="button"
        onClick={() => onOpen(app)}
        className="block max-w-full truncate text-left font-bold text-slate-900 hover:text-blue-700 hover:underline cursor-pointer"
      >
        {app.user?.name}
      </button>
      {children}
    </div>
  </div>
);

export const StarButton = ({ app, actions, className = "" }) => (
  <Button
    type="button"
    variant="ghost"
    className={`size-10 rounded-xl ${className}`}
    aria-pressed={app.starred}
    aria-label={`ដាក់ផ្កាយឱ្យ ${app.user?.name}`}
    title={app.starred ? "ដកផ្កាយ" : "ដាក់ផ្កាយ"}
    onClick={() => actions.star(app)}
  >
    <Star className={`size-5 ${app.starred ? "fill-amber-400 text-amber-400" : "text-slate-400"}`} />
  </Button>
);

const Mark = ({ icon: Icon, label, show }) =>
  show && (
    <span title={label} className="h-7 px-2 inline-flex items-center gap-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-slate-600">
      <Icon className="size-3.5" /> {label}
    </span>
  );

/** What the applicant sent, and whether the company wrote a note */
export const Marks = ({ app }) => (
  <div className="flex flex-wrap gap-1.5 empty:hidden">
    <Mark icon={FileText} label="CV" show={Boolean(app.resume)} />
    <Mark icon={ScrollText} label="លិខិត" show={Boolean(app.cover_letter)} />
    <Mark icon={NotebookPen} label="កំណត់ចំណាំ" show={Boolean(app.employer_note)} />
  </div>
);

export const StageSelect = ({ app, actions, className }) => (
  <StatusSelect
    map={APPLICATION_STATUS}
    label={`ស្ថានភាពរបស់ ${app.user?.name}`}
    value={app.status}
    disabled={actions.busy.has(app.id)}
    onChange={(status) => actions.setStatus([app], status)}
    className={className}
  />
);

export const MessageButton = ({ app, children }) => (
  <Button asChild variant="secondary" className={`h-10 rounded-xl ${children ? "px-4" : "w-10"}`}>
    <Link
      to={`/employer/messages?to=${app.user_id}`}
      state={{ name: app.user?.name, logo: app.user?.avatar }}
      aria-label={children ? undefined : `ផ្ញើសារទៅ ${app.user?.name}`}
      title="ផ្ញើសារ"
    >
      <MessageSquare /> {children}
    </Link>
  </Button>
);
