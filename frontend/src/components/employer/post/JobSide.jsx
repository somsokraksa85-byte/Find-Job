import React from "react";
import { Check, ChevronRight, CircleCheck, Eye } from "lucide-react";
import CountUp from "@/components/CountUp";
import JobCard from "@/components/jobs/JobCard";
import Panel from "@/components/overview/Panel";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { goToField } from "@/lib/form";
import { JOB_PARTS } from "@/lib/jobForm";

/** How complete the post is, and how it looks in the list of jobs. Both follow the form while typing. */
const JobSide = ({ form, job, onPreview }) => {
  const filled = {
    ...form,
    image: job.image_url,
    skills: form.skills.length,
    salary_min: form.pay === "talk" || form.salary_min || form.salary_max,
  };
  const parts = Object.keys(JOB_PARTS);
  const missing = parts.filter((name) => !String(filled[name] || "").trim());
  const percent = Math.round(((parts.length - missing.length) / parts.length) * 100);

  return (
    <div className="space-y-5 xl:sticky xl:top-24">
      <Panel title="ភាពពេញលេញ">
        <div className="flex items-center gap-4">
          <span className="flex items-baseline text-4xl font-bold text-slate-900 leading-none">
            <CountUp to={percent} duration={0.8} />%
          </span>
          <Progress value={percent} aria-label="ភាពពេញលេញ" className={`h-2.5 ${percent === 100 ? "[&>*]:bg-emerald-600" : ""}`} />
        </div>
        {missing.length === 0 ? (
          <p className="flex items-center gap-2 mt-4 text-sm font-semibold text-emerald-700">
            <CircleCheck className="size-5 shrink-0" /> ល្អណាស់! ការងារនេះពេញលេញហើយ
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-1 mt-4">
            {parts.map((name) =>
              missing.includes(name) ? (
                <li key={name}>
                  <button
                    type="button"
                    onClick={() => goToField(name)}
                    className="w-full min-h-10 px-2.5 flex items-center gap-2 rounded-xl bg-amber-50 text-left text-sm font-semibold text-amber-950 hover:bg-amber-100 transition-colors cursor-pointer"
                  >
                    <span className="flex-1">{JOB_PARTS[name]}</span>
                    <ChevronRight className="size-4 text-amber-700" />
                  </button>
                </li>
              ) : (
                <li key={name} className="min-h-10 px-2.5 flex items-center gap-2 text-sm text-slate-500">
                  <Check className="size-4 shrink-0 text-emerald-600" aria-label="រួចរាល់" /> {JOB_PARTS[name]}
                </li>
              ),
            )}
          </ul>
        )}
      </Panel>

      <Panel title="អ្នកស្វែងរកការងារឃើញបែបនេះ" note="ប្តូរតាមអ្វីដែលអ្នកសរសេរ">
        <div inert>
          <JobCard job={job} />
        </div>
        <Button type="button" variant="outline" size="xl" className="w-full mt-4" onClick={onPreview}>
          <Eye /> មើលទំព័រពេញ
        </Button>
      </Panel>
    </div>
  );
};

export default JobSide;
