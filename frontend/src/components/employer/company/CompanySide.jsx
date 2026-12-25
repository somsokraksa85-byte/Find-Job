import React from "react";
import { Check, ChevronRight, CircleCheck } from "lucide-react";
import CountUp from "@/components/CountUp";
import CompanyCard from "@/components/companies/CompanyCard";
import Panel from "@/components/overview/Panel";
import { Progress } from "@/components/ui/progress";
import { PROFILE_FIELDS } from "@/lib/companyProfile";

/** How complete the page is, and how job seekers see the company. Both follow the form while typing. */
const CompanySide = ({ values, onOpen }) => {
  const fields = Object.keys(PROFILE_FIELDS);
  const missing = fields.filter((field) => !String(values[field] || "").trim());
  const percent = Math.round(((fields.length - missing.length) / fields.length) * 100);

  return (
    <div className="space-y-5 xl:sticky xl:top-24">
      <Panel title="ព័ត៌មានបានបំពេញ">
        <div className="flex items-center gap-4">
          <span className="flex items-baseline text-4xl font-bold text-slate-900 leading-none">
            <CountUp to={percent} duration={0.8} />%
          </span>
          <Progress
            value={percent}
            aria-label="ព័ត៌មានបានបំពេញ"
            className={`h-2.5 ${percent === 100 ? "[&>*]:bg-emerald-600" : ""}`}
          />
        </div>
        {missing.length === 0 ? (
          <p className="flex items-center gap-2 mt-4 text-sm font-semibold text-emerald-700">
            <CircleCheck className="size-5 shrink-0" /> ល្អណាស់! ទំព័ររបស់អ្នកពេញលេញហើយ
          </p>
        ) : (
          <ul className="grid grid-cols-2 xl:grid-cols-1 gap-1 mt-4">
            {fields.map((field) =>
              missing.includes(field) ? (
                <li key={field}>
                  <button
                    type="button"
                    onClick={() => onOpen(field)}
                    className="w-full min-h-10 px-3 flex items-center gap-2.5 rounded-xl bg-amber-50 text-left text-sm font-semibold text-amber-950 hover:bg-amber-100 transition-colors cursor-pointer"
                  >
                    <span className="size-2 rounded-full bg-[#ffc629]" aria-hidden="true" />
                    <span className="flex-1">{PROFILE_FIELDS[field]}</span>
                    <ChevronRight className="size-4 text-amber-700" />
                  </button>
                </li>
              ) : (
                <li key={field} className="min-h-10 px-3 flex items-center gap-2.5 text-sm text-slate-500">
                  <Check className="size-4 text-emerald-600" aria-label="រួចរាល់" /> {PROFILE_FIELDS[field]}
                </li>
              ),
            )}
          </ul>
        )}
      </Panel>

      <Panel title="អ្នកស្វែងរកការងារឃើញបែបនេះ" note="ប្តូរតាមអ្វីដែលអ្នកសរសេរ">
        <div inert>
          <CompanyCard company={{ ...values, name: values.name || "ឈ្មោះក្រុមហ៊ុន" }} />
        </div>
      </Panel>
    </div>
  );
};

export default CompanySide;
