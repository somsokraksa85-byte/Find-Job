import React from "react";
import { Mail, Phone } from "lucide-react";
import { SKILL_LEVELS, period } from "@/lib/seekerProfile";

const Part = ({ title, color, children }) => (
  <section className="mt-7">
    <h2 className="pb-1.5 mb-3 border-b-2 text-[15px] font-bold" style={{ color, borderColor: color }}>
      {title}
    </h2>
    {children}
  </section>
);

const Item = ({ title, place, when, text }) => (
  <div className="mb-4 break-inside-avoid">
    <div className="flex items-baseline justify-between gap-4">
      <p className="font-bold text-slate-900">{title}</p>
      <p className="shrink-0 text-[12px] text-slate-600">{when}</p>
    </div>
    <p className="text-slate-700">{place}</p>
    {text && <p className="mt-1 leading-relaxed text-slate-600 whitespace-pre-line">{text}</p>}
  </div>
);

/** One CV on white paper, made from the profile. The screen and the printer show the same. */
const CvPaper = ({ profile, color }) => (
  <article className="bg-white text-[13px] text-slate-700 [print-color-adjust:exact] [-webkit-print-color-adjust:exact]">
    <header className="flex items-center gap-6 p-8 text-white" style={{ backgroundColor: color }}>
      {profile.avatar && <img src={profile.avatar} alt="" className="size-24 shrink-0 rounded-full object-cover ring-4 ring-white/30" />}
      <div className="min-w-0">
        <p className="text-[28px] font-bold leading-tight break-words">{profile.name}</p>
        {profile.headline && <p className="mt-1 text-[15px] break-words">{profile.headline}</p>}
        <p className="flex flex-wrap gap-x-5 gap-y-1 mt-3">
          <span className="inline-flex items-center gap-1.5">
            <Mail className="size-3.5" /> {profile.email}
          </span>
          {profile.phone && (
            <span className="inline-flex items-center gap-1.5">
              <Phone className="size-3.5" /> {profile.phone}
            </span>
          )}
        </p>
      </div>
    </header>
    <div className="px-8 pb-8">
      {profile.about && (
        <Part title="អំពីខ្ញុំ" color={color}>
          <p className="leading-relaxed whitespace-pre-line break-words">{profile.about}</p>
        </Part>
      )}
      {profile.experiences.length > 0 && (
        <Part title="បទពិសោធន៍ការងារ" color={color}>
          {profile.experiences.map((item) => (
            <Item key={item.id} title={item.position} place={item.company_name} when={period(item)} text={item.description} />
          ))}
        </Part>
      )}
      {profile.educations.length > 0 && (
        <Part title="ការសិក្សា" color={color}>
          {profile.educations.map((item) => (
            <Item key={item.id} title={[item.degree, item.field_of_study].filter(Boolean).join(" · ")} place={item.school} when={period(item)} text={item.description} />
          ))}
        </Part>
      )}
      {profile.skills.length > 0 && (
        <Part title="ជំនាញ" color={color}>
          <ul className="grid grid-cols-2 gap-x-8 gap-y-1.5">
            {profile.skills.map((skill) => (
              <li key={skill.id} className="flex justify-between gap-3">
                <span className="font-semibold text-slate-900">{skill.name}</span>
                <span className="text-slate-600">{SKILL_LEVELS.find((level) => level.value === skill.pivot?.level)?.label}</span>
              </li>
            ))}
          </ul>
        </Part>
      )}
    </div>
  </article>
);

export default CvPaper;
