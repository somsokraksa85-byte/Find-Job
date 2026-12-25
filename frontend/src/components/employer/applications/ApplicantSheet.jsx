import React, { useCallback, useEffect, useState } from "react";
import {
  Briefcase,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  FileText,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
  Pencil,
  Phone,
  Trash2,
} from "lucide-react";
import InterviewNote from "@/components/common/InterviewNote";
import { UserAvatar } from "@/components/dashboard/AccountMenu";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { dayLabel } from "@/lib/date";
import { nextInterview } from "@/lib/interviews";
import { APPLICATION_STATUS } from "@/lib/status";
import { applications } from "@/services/api";
import { MessageButton, StarButton } from "./ApplicantParts";
import InterviewForm from "./InterviewForm";

const Section = ({ title, note, children }) => (
  <section className="px-5 md:px-6 py-5 border-t border-slate-200">
    <h3 className="flex flex-wrap items-center gap-x-2 text-base font-bold text-slate-900">
      {title}
      {note && <span className="flex items-center gap-1 text-xs font-medium text-slate-500">{note}</span>}
    </h3>
    <div className="mt-3">{children}</div>
  </section>
);

const month = (date) => (date ? `${Number(date.slice(5, 7))}/${date.slice(0, 4)}` : "");
const History = ({ icon: Icon, items }) => (
  <ul className="space-y-4">
    {items.map(({ id, title, place, from, to, text }) => (
      <li key={id} className="flex gap-3">
        <span className="size-9 shrink-0 grid place-items-center rounded-xl bg-slate-100 text-slate-600">
          <Icon className="size-[18px]" />
        </span>
        <div className="min-w-0">
          <p className="font-semibold text-slate-900 break-words">{title}</p>
          <p className="text-sm text-slate-600 break-words">{place}</p>
          <p className="text-sm text-slate-500">{[from, to].filter(Boolean).join(" – ")}</p>
          {text && <p className="mt-1 text-sm leading-relaxed text-slate-600 whitespace-pre-line break-words">{text}</p>}
        </div>
      </li>
    ))}
  </ul>
);

/** Work, school and skills from the applicant's profile */
const Profile = ({ id }) => {
  const [profile, setProfile] = useState(null);
  const [failed, setFailed] = useState(false);
  const load = useCallback(async () => {
    setFailed(false);
    try {
      setProfile((await applications.getProfile(id)).data.data);
    } catch {
      setFailed(true);
    }
  }, [id]);
  useEffect(() => {
    load();
  }, [load]);

  if (failed)
    return (
      <Section title="ប្រវត្តិរូប">
        <Button variant="outline" className="h-10 rounded-xl" onClick={load}>
          មិនអាចទាញយកបានទេ សាកម្តងទៀត
        </Button>
      </Section>
    );
  if (!profile)
    return (
      <Section title="ប្រវត្តិរូប">
        <Skeleton className="h-20 rounded-xl" />
      </Section>
    );

  const { headline, about, experiences, educations, skills } = profile;
  if (!headline && !about && !experiences.length && !educations.length && !skills.length)
    return (
      <Section title="ប្រវត្តិរូប">
        <p className="text-sm text-slate-500">បេក្ខជនមិនទាន់បានបំពេញបទពិសោធន៍ ការសិក្សា ឬជំនាញទេ</p>
      </Section>
    );
  return (
    <>
      {(headline || about) && (
        <Section title="អំពីបេក្ខជន">
          {headline && <p className="font-semibold text-slate-900 break-words">{headline}</p>}
          {about && <p className="mt-1 text-sm leading-relaxed text-slate-600 whitespace-pre-line break-words">{about}</p>}
        </Section>
      )}
      {skills.length > 0 && (
        <Section title="ជំនាញ">
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <span key={skill.id} className="h-8 px-3 inline-flex items-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700">
                {skill.name}
              </span>
            ))}
          </div>
        </Section>
      )}
      {experiences.length > 0 && (
        <Section title="បទពិសោធន៍ការងារ">
          <History
            icon={Briefcase}
            items={experiences.map((item) => ({
              id: item.id,
              title: item.position,
              place: item.company_name,
              from: month(item.start_date),
              to: item.is_current ? "បច្ចុប្បន្ន" : month(item.end_date),
              text: item.description,
            }))}
          />
        </Section>
      )}
      {educations.length > 0 && (
        <Section title="ការសិក្សា">
          <History
            icon={GraduationCap}
            items={educations.map((item) => ({
              id: item.id,
              title: [item.degree, item.field_of_study].filter(Boolean).join(" · ") || item.institution,
              place: item.institution,
              from: month(item.start_date),
              to: month(item.end_date),
              text: item.description,
            }))}
          />
        </Section>
      )}
    </>
  );
};

const Interview = ({ app, actions }) => {
  const [editing, setEditing] = useState(false);
  const interview = nextInterview(app);
  const save = async (values) => {
    const saved = await actions.saveInterview(app, interview, values);
    if (saved) setEditing(false);
    return saved;
  };

  return (
    <Section title="ការសម្ភាសន៍">
      {editing ? (
        <InterviewForm interview={interview} onSave={save} onCancel={() => setEditing(false)} />
      ) : interview ? (
        <div className="-mt-4">
          <InterviewNote interview={interview}>
            <div className="flex flex-wrap gap-2 mt-4">
              <Button variant="outline" className="h-9 rounded-xl bg-white" onClick={() => setEditing(true)}>
                <Pencil /> ប្តូរ
              </Button>
              <Button variant="destructive" className="h-9 rounded-xl" disabled={actions.busy.has(app.id)} onClick={() => actions.cancelInterview(app, interview)}>
                <Trash2 /> លុបការណាត់
              </Button>
            </div>
          </InterviewNote>
        </div>
      ) : (
        <Button variant="outline" className="w-full h-11 rounded-xl" onClick={() => setEditing(true)}>
          <CalendarPlus /> ណាត់សម្ភាសន៍
        </Button>
      )}
    </Section>
  );
};

const Note = ({ app, actions }) => {
  const [text, setText] = useState(app.employer_note || "");
  const [busy, setBusy] = useState(false);
  const changed = text.trim() !== (app.employer_note || "");
  const save = async () => {
    setBusy(true);
    await actions.saveNote(app, text.trim());
    setBusy(false);
  };
  return (
    <Section
      title="កំណត់ចំណាំ"
      note={
        <>
          <Lock className="size-3" /> មានតែក្រុមហ៊ុនអ្នកទេដែលឃើញ
        </>
      }
    >
      <Textarea
        aria-label="កំណត់ចំណាំ"
        placeholder="ឧ. និយាយភាសាអង់គ្លេសបានល្អ អាចចាប់ផ្តើមនៅខែក្រោយ"
        maxLength={2000}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="min-h-24 max-h-60 px-4 py-3 rounded-xl"
      />
      {changed && (
        <Button className="mt-2 h-10 px-4 rounded-xl" disabled={busy} onClick={save}>
          {busy && <Loader2 className="animate-spin" />} រក្សាទុកកំណត់ចំណាំ
        </Button>
      )}
    </Section>
  );
};

/** Everything about one applicant, next to the list. `list` is what the arrows step through. */
const ApplicantSheet = ({ app: opened, list, actions, onClose }) => {
  // The last one stays visible while the panel slides away
  const [app, setApp] = useState(opened);
  if (opened && opened !== app) setApp(opened);
  const index = app ? list.findIndex((item) => item.id === app.id) : -1;
  const step = (offset) => list[index + offset] && actions.open(list[index + offset]);

  return (
    <Sheet open={Boolean(opened)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="gap-0 [&>[data-slot=sheet-close]]:z-20 data-[side=right]:w-full data-[side=right]:sm:max-w-xl">
        {app && (
          <div key={app.id} className="h-full overflow-y-auto overscroll-contain">
            <div className="sticky top-0 z-10 flex items-center gap-1 h-14 pl-4 pr-14 bg-white border-b border-slate-200">
              <Button variant="ghost" className="size-10 rounded-xl" aria-label="បេក្ខជនមុន" disabled={index <= 0} onClick={() => step(-1)}>
                <ChevronLeft />
              </Button>
              <Button variant="ghost" className="size-10 rounded-xl" aria-label="បេក្ខជនបន្ទាប់" disabled={index < 0 || index === list.length - 1} onClick={() => step(1)}>
                <ChevronRight />
              </Button>
              {index >= 0 && (
                <span className="ml-1 text-sm text-slate-500">
                  {index + 1} ក្នុងចំណោម {list.length}
                </span>
              )}
              <StarButton app={app} actions={actions} className="ml-auto" />
            </div>

            <div className="px-5 md:px-6 py-5">
              <div className="flex items-center gap-4">
                <UserAvatar user={app.user} className="size-18 shrink-0 text-2xl" />
                <div className="min-w-0">
                  <SheetTitle className="text-xl font-bold text-slate-900 break-words">{app.user?.name}</SheetTitle>
                  <SheetDescription className="text-sm text-slate-600">
                    {app.job?.title} · ដាក់ពាក្យ {dayLabel(app.applied_at)}
                  </SheetDescription>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mt-5">
                <MessageButton app={app}>ផ្ញើសារ</MessageButton>
                {app.user?.phone && (
                  <Button asChild variant="outline" className="h-10 px-4 rounded-xl">
                    <a href={`tel:${app.user.phone}`}>
                      <Phone /> {app.user.phone}
                    </a>
                  </Button>
                )}
                <Button asChild variant="outline" className="h-10 px-4 rounded-xl max-w-full">
                  <a href={`mailto:${app.user?.email}`}>
                    <Mail /> <span className="truncate">{app.user?.email}</span>
                  </a>
                </Button>
              </div>
            </div>

            <Section title="ស្ថានភាព" note="បេក្ខជនទទួលដំណឹងភ្លាមៗ">
              <div role="group" aria-label="ស្ថានភាព" className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {Object.entries(APPLICATION_STATUS).map(([status, { label, className }]) => {
                  const current = app.status === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      aria-pressed={current}
                      disabled={actions.busy.has(app.id)}
                      onClick={() => !current && actions.setStatus([app], status)}
                      className={`h-11 px-2 rounded-xl border text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                        current ? `${className} border-current` : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </Section>

            <Interview app={app} actions={actions} />

            {app.resume && (
              <Section title="ប្រវត្តិរូបសង្ខេប (CV)">
                <div className="p-4 rounded-2xl bg-slate-50">
                  <div className="flex items-center gap-3">
                    <span className="size-11 shrink-0 grid place-items-center rounded-xl bg-rose-100 text-rose-700">
                      <FileText className="size-5" />
                    </span>
                    <p className="flex-1 min-w-0 font-semibold text-slate-900 truncate">{app.resume.title}</p>
                    {app.resume.file_url && (
                      <Button asChild className="h-10 px-4 rounded-xl">
                        <a href={app.resume.file_url} target="_blank" rel="noopener noreferrer">
                          បើក CV
                        </a>
                      </Button>
                    )}
                  </div>
                  {app.resume.summary && <p className="mt-3 text-sm leading-relaxed text-slate-700 whitespace-pre-line break-words">{app.resume.summary}</p>}
                </div>
              </Section>
            )}
            {app.cover_letter && (
              <Section title="លិខិតអម">
                <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-line break-words">{app.cover_letter}</p>
              </Section>
            )}
            <Profile id={app.id} />
            <Note app={app} actions={actions} />
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default ApplicantSheet;
