import React from "react";
import { Link } from "react-router-dom";
import { Check, Search } from "lucide-react";

/** Skills of the job. mine: ids of the skills in the profile of the seeker, null for others. */
const JobSkills = ({ skills, mine }) => {
  if (!skills?.length) return null;
  const known = mine ? skills.filter((skill) => mine.has(skill.id)).length : 0;
  return (
    <section className="p-5 md:p-8 bg-white border border-slate-200 rounded-3xl">
      <h2 className="text-xl font-bold text-slate-900">ជំនាញដែលត្រូវការ</h2>
      {mine && (
        <p className="mt-1 text-slate-600">
          អ្នកមាន <b className={known ? "text-emerald-700" : "text-slate-900"}>{known}</b> ក្នុងចំណោម {skills.length}
          {known < skills.length && (
            <>
              {" · "}
              <Link to="/seeker/profile" className="font-semibold text-blue-700 underline underline-offset-4">
                បន្ថែមជំនាញរបស់ខ្ញុំ
              </Link>
            </>
          )}
        </p>
      )}
      <ul className="flex flex-wrap gap-2.5 mt-4">
        {skills.map((skill) => {
          const on = mine?.has(skill.id);
          return (
            <li key={skill.id}>
              <Link
                to={`/jobs?search=${encodeURIComponent(skill.name)}`}
                title={`រកការងារ ${skill.name}`}
                className={`h-11 px-4 inline-flex items-center gap-2 rounded-full font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-400 ${
                  on ? "bg-emerald-100 text-emerald-900 hover:bg-emerald-200" : "bg-slate-100 text-slate-800 hover:bg-slate-200"
                }`}
              >
                {on ? <Check className="size-4" strokeWidth={3} aria-label="អ្នកមាន" /> : <Search className="size-4 text-slate-500" />} {skill.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default JobSkills;
